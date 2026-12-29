package main

// Native equivalent of phone.py. Only the loopback listener controls the room.
// Everything lives in memory, including the small, fixed list of game pages.
import (
	"bytes"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"mime"
	"net"
	"net/http"
	"net/netip"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

const (
	neutralAfter = 300 * time.Millisecond
	tapLength    = 70 * time.Millisecond
	offlineAfter = 2 * time.Second
	expireAfter  = 15 * time.Second
)

var clientID = regexp.MustCompile("^[A-Za-z0-9_.-]{1,128}$")

type packet = map[string]any

type phonePad struct {
	client, token      string
	seen               time.Time
	seq                int64
	x, throttle, brake float64
	held               [17]bool
	taps               [17]time.Time
}

type phoneRoom struct {
	hostURL, lanURL string
	servers         []*http.Server
	pages           map[string][]byte
	mu              sync.Mutex
	code            string
	seats           [4]*phonePad
}

func (r *phoneRoom) URL() string { return r.hostURL + "/drive.html#phone-host" }

func (r *phoneRoom) Close() {
	for _, s := range r.servers {
		s.Close()
	}
}

func privateV4(a netip.Addr) bool {
	return a.Is4() && (a.IsPrivate() || a.IsLinkLocalUnicast())
}

// Ask the OS for its preferred outbound interface without sending traffic.
func roomIP() string {
	if c, err := net.Dial("udp4", "192.0.2.1:9"); err == nil {
		a := c.LocalAddr().(*net.UDPAddr).AddrPort().Addr().Unmap()
		c.Close()
		if privateV4(a) {
			return a.String()
		}
	}
	addrs, _ := net.InterfaceAddrs()
	for _, addr := range addrs {
		if p, err := netip.ParsePrefix(addr.String()); err == nil && privateV4(p.Addr()) {
			return p.Addr().String()
		}
	}
	return ""
}

func roomSecret(size int) string {
	b := make([]byte, size)
	if _, err := rand.Read(b); err != nil {
		panic("secure randomness unavailable")
	}
	return base64.RawURLEncoding.EncodeToString(b)
}

func roomPages(root string) (map[string][]byte, error) {
	pages := map[string][]byte{}
	for _, name := range []string{"drive.html", "pad.html", "mobile.html", "HELP.txt"} {
		path := filepath.Join(root, name)
		stat, err := os.Lstat(path)
		if os.IsNotExist(err) && (name == "mobile.html" || name == "HELP.txt") {
			continue
		}
		if err != nil {
			return nil, err
		}
		if !stat.Mode().IsRegular() {
			return nil, fmt.Errorf("invalid game file %s", name)
		}
		b, err := os.ReadFile(path)
		if err != nil {
			return nil, err
		}
		pages["/"+name] = b
	}
	if pages["/mobile.html"] == nil {
		pages["/mobile.html"] = pages["/drive.html"]
	}
	return pages, nil
}

// Negative one selects the first free host and LAN pair, zero is for test
// servers. Explicit loopback runs without a LAN interface.
func startRoom(root, ip string, port int) (*phoneRoom, error) {
	if ip == "" {
		ip = roomIP()
	}
	addr, err := netip.ParseAddr(ip)
	if err != nil || (!privateV4(addr) && ip != "127.0.0.1") {
		return nil, errors.New("private IPv4 address required")
	}
	pages, err := roomPages(root)
	if err != nil {
		return nil, err
	}
	end := port
	if port == -1 {
		port, end = 8766, 8785
	}
	if port < 0 || port > 65535 {
		return nil, errors.New("invalid port")
	}
	for ; port <= end; port++ {
		host, err := net.Listen("tcp4", fmt.Sprintf("127.0.0.1:%d", port))
		if err != nil {
			continue
		}
		lan := host
		if ip != "127.0.0.1" {
			lan, err = net.Listen("tcp4", fmt.Sprintf("%s:%d", ip, host.Addr().(*net.TCPAddr).Port))
			if err != nil {
				host.Close()
				continue
			}
		}
		room := &phoneRoom{
			hostURL: "http://" + host.Addr().String(),
			lanURL:  "http://" + lan.Addr().String(),
			pages:   pages, code: roomSecret(16),
		}
		room.serve(host, true)
		if lan != host {
			room.serve(lan, false)
		}
		return room, nil
	}
	return nil, errors.New("no available phone room port")
}

func (r *phoneRoom) serve(l net.Listener, local bool) {
	s := &http.Server{
		Handler:        r.handler(l.Addr().String(), local),
		ReadTimeout:    8 * time.Second,
		WriteTimeout:   35 * time.Second,
		IdleTimeout:    10 * time.Second,
		MaxHeaderBytes: 16 << 10,
		ErrorLog:       log.New(io.Discard, "", 0),
	}
	r.servers = append(r.servers, s)
	go s.Serve(l)
}

func replyRoom(w http.ResponseWriter, status int, data packet) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func (r *phoneRoom) handler(authority string, local bool) http.HandlerFunc {
	authority = strings.TrimSuffix(authority, ":80")
	return func(w http.ResponseWriter, q *http.Request) {
		h := w.Header()
		h.Set("Cache-Control", "no-store")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "same-origin")

		path := q.URL.EscapedPath()
		post := q.Method == "POST"
		get := q.Method == "GET" || q.Method == "HEAD"
		origins := q.Header.Values("Origin")
		sites := q.Header.Values("Sec-Fetch-Site")
		remote, err := netip.ParseAddrPort(q.RemoteAddr)
		isLoopback := remote.Addr().String() == "127.0.0.1"
		hostOnly := path == "/api/host" || path == "/api/state" || path == "/api/reset" || path == "/HELP.txt"
		if err != nil || (!isLoopback && !privateV4(remote.Addr())) || q.Host != authority || q.URL.IsAbs() ||
			(hostOnly && (!local || !isLoopback)) || q.Method == "OPTIONS" ||
			((post || len(origins) > 0) && (len(origins) != 1 || origins[0] != "http://"+authority)) ||
			(strings.HasPrefix(path, "/api/") && len(sites) > 0 && (len(sites) != 1 || (sites[0] != "same-origin" && sites[0] != "none"))) {
			replyRoom(w, 403, packet{"error": "origin"})
			return
		}
		if len(q.TransferEncoding) > 0 || q.ContentLength < 0 || q.ContentLength > 2048 || (!post && q.ContentLength != 0) {
			replyRoom(w, 400, packet{"error": "invalid"})
			return
		}
		if b, ok := r.pages[path]; ok && get {
			typ := "text/html"
			if path == "/HELP.txt" {
				typ = "text/plain"
			}
			h.Set("Content-Type", typ+"; charset=utf-8")
			h.Set("Content-Length", fmt.Sprint(len(b)))
			if q.Method == "GET" {
				w.Write(b)
			}
			return
		}
		readAPI := get && (path == "/api/host" || path == "/api/state")
		writeAPI := post && (path == "/api/reset" || path == "/api/join" || path == "/api/input" || path == "/api/leave")
		if !readAPI && !writeAPI {
			replyRoom(w, 404, packet{"error": "missing"})
			return
		}
		var body packet
		if q.ContentLength > 0 {
			body = parseRoomBody(q)
			if body == nil {
				replyRoom(w, 400, packet{"error": "invalid"})
				return
			}
		}
		status, result := r.api(path, body)
		replyRoom(w, status, result)
	}
}

// Decode one JSON object. Reject duplicate fields and retain the distinction
// between integer indices, decimal axes and booleans from untrusted phones.
func parseRoomBody(q *http.Request) packet {
	typ, _, err := mime.ParseMediaType(q.Header.Get("Content-Type"))
	if err != nil || typ != "application/json" || len(q.Header.Values("Content-Type")) != 1 {
		return nil
	}
	body, err := io.ReadAll(io.LimitReader(q.Body, 2049))
	if err != nil || int64(len(body)) != q.ContentLength || !utf8.Valid(body) {
		return nil
	}
	d := json.NewDecoder(bytes.NewReader(body))
	d.UseNumber()
	if t, err := d.Token(); err != nil || t != json.Delim('{') {
		return nil
	}
	data := packet{}
	for d.More() {
		key, err := d.Token()
		k, ok := key.(string)
		if !ok || err != nil {
			return nil
		}
		if _, exists := data[k]; exists {
			return nil
		}
		var v any
		if d.Decode(&v) != nil {
			return nil
		}
		data[k] = v
	}
	if t, err := d.Token(); err != nil || t != json.Delim('}') {
		return nil
	}
	if _, err := d.Token(); err != io.EOF {
		return nil
	}
	return data
}

func (r *phoneRoom) api(path string, data packet) (int, packet) {
	r.mu.Lock()
	defer r.mu.Unlock()
	now := time.Now()
	for n, p := range r.seats {
		if p != nil && now.Sub(p.seen) >= expireAfter {
			r.seats[n] = nil
		}
	}
	switch path {
	case "/api/host", "/api/reset":
		if path == "/api/reset" {
			if len(data) != 0 {
				return 400, packet{"error": "invalid"}
			}
			r.code = roomSecret(16)
			r.seats = [4]*phonePad{}
		}
		return 200, packet{"code": r.code, "padUrl": r.lanURL + "/pad.html#" + r.code, "mobileUrl": r.lanURL + "/mobile.html"}
	case "/api/state":
		pads := []packet{}
		for n, p := range r.seats {
			if p != nil && now.Sub(p.seen) < offlineAfter {
				pads = append(pads, p.snapshot(n+1, now))
			}
		}
		return 200, packet{"pads": pads}
	case "/api/join":
		return r.join(data, now)
	case "/api/input", "/api/leave":
		for n, p := range r.seats {
			if p == nil || data["token"] != p.token {
				continue
			}
			if path == "/api/leave" && len(data) == 1 {
				r.seats[n] = nil
			} else if path != "/api/input" || !p.update(data, now) {
				return 400, packet{"error": "invalid"}
			}
			return 200, packet{"ok": true}
		}
		return 401, packet{"error": "token"}
	}
	return 404, packet{"error": "missing"}
}

func (r *phoneRoom) join(data packet, now time.Time) (int, packet) {
	if data["code"] != r.code {
		return 403, packet{"error": "code"}
	}
	client, _ := data["client"].(string)
	token, valid := data["token"].(string)
	_, hasToken := data["token"]
	if !clientID.MatchString(client) || (hasToken && !valid) ||
		(!hasToken && len(data) != 2) || (hasToken && len(data) != 3) {
		return 400, packet{"error": "invalid"}
	}
	free, oldest := -1, -1
	for i, p := range r.seats {
		if p == nil {
			if free < 0 {
				free = i
			}
			continue
		}
		if p.client == client {
			if token != p.token {
				return 401, packet{"error": "token"}
			}
			free = i
			break
		}
		if now.Sub(p.seen) >= offlineAfter && (oldest < 0 || p.seen.Before(r.seats[oldest].seen)) {
			oldest = i
		}
	}
	if free < 0 {
		free = oldest
	}
	if free < 0 {
		return 409, packet{"error": "full"}
	}
	pad := &phonePad{seen: now, token: roomSecret(24), client: client, seq: -1}
	r.seats[free] = pad
	return 200, packet{"seat": free + 1, "token": pad.token}
}

func (p *phonePad) update(data packet, now time.Time) bool {
	seqRaw, _ := data["seq"].(json.Number)
	seq, err := seqRaw.Int64()
	list, ok := data["buttons"].([]any)
	if len(data) != 6 || err != nil || seq < 0 || seq >= 1<<53 || !ok || len(list) > 17 {
		return false
	}
	var held [17]bool
	for _, v := range list {
		j, _ := v.(json.Number)
		i, err := j.Int64()
		if err != nil || i < 0 || i >= 17 || held[i] {
			return false
		}
		held[i] = true
	}
	var axes [3]float64
	for i, k := range []string{"x", "throttle", "brake"} {
		v, _ := data[k].(json.Number)
		axes[i], err = v.Float64()
		if err != nil || axes[i] > 1 || axes[i] < -1 || (i > 0 && axes[i] < 0) {
			return false
		}
	}
	if seq <= p.seq {
		return true
	}
	for i, b := range held {
		if b && (!p.held[i] || now.Sub(p.seen) >= neutralAfter) {
			p.taps[i] = now.Add(tapLength)
		}
	}
	p.x, p.throttle, p.brake = axes[0], axes[1], axes[2]
	p.seq, p.held, p.seen = seq, held, now
	return true
}

func (p *phonePad) snapshot(seat int, now time.Time) packet {
	age := now.Sub(p.seen)
	buttons := []int{}
	x, t, b := 0., 0., 0.
	if age < neutralAfter {
		x, t, b = p.x, p.throttle, p.brake
		for i, pressed := range p.held {
			if pressed || now.Before(p.taps[i]) {
				buttons = append(buttons, i)
			}
		}
	}
	return packet{"seat": seat, "age": age.Milliseconds(), "seq": p.seq, "x": x, "throttle": t, "brake": b, "buttons": buttons}
}
