package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

// Exercise both listeners without exposing a test room on the LAN.
func testRoom(t *testing.T) (*phoneRoom, string) {
	t.Helper()
	root := t.TempDir()
	for _, name := range []string{"drive.html", "pad.html", "HELP.txt", "private"} {
		if err := os.WriteFile(filepath.Join(root, name), []byte(name), 0600); err != nil {
			t.Fatal(err)
		}
	}
	r, err := startRoom(root, "127.0.0.1", 0)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(r.Close)
	l, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	r.serve(l, false)
	return r, "http://" + l.Addr().String()
}

func roomRequest(t *testing.T, origin, path, body string, want int, headers ...string) string {
	t.Helper()
	method := "GET"
	if body != "" {
		method = "POST"
	}
	req, err := http.NewRequest(method, origin+path, strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	if method == "POST" {
		req.Header.Set("Origin", origin)
		req.Header.Set("Content-Type", "application/json")
	}
	for i := 0; i < len(headers); i += 2 {
		k, v := headers[i], headers[i+1]
		switch k {
		case "method":
			req.Method = v
		case "host":
			req.Host = v
		default:
			req.Header.Set(k, v)
		}
	}
	resp, err := (&http.Client{Timeout: 3 * time.Second}).Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(resp.Body)
	if err != nil || resp.StatusCode != want || resp.Header.Get("Cache-Control") != "no-store" || resp.Header.Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("%s: expected %d, got %d (%v)", path, want, resp.StatusCode, err)
	}
	return string(data)
}

func TestRoomPages(t *testing.T) {
	r, lan := testRoom(t)
	if r.URL() != r.hostURL+"/drive.html#phone-host" {
		t.Fatal("host URL")
	}
	for path, want := range map[string]string{"/drive.html": "drive.html", "/pad.html": "pad.html", "/mobile.html": "drive.html"} {
		if roomRequest(t, lan, path, "", 200) != want || roomRequest(t, lan, path, "", 200, "method", "HEAD") != "" {
			t.Error(path)
		}
	}
	roomRequest(t, r.hostURL, "/HELP.txt", "", 200)
	for _, path := range []string{"/", "/private", "/../drive.html", "/%2E%2E/private", "/pad.html/../private", "/api/join"} {
		roomRequest(t, lan, path, "", 404)
	}
	for _, path := range []string{"/HELP.txt", "/api/host", "/api/state", "/api/reset"} {
		roomRequest(t, lan, path, "", 403)
	}
	roomRequest(t, r.hostURL, "/api/state", "", 403, "host", "other.invalid")
	roomRequest(t, r.hostURL, "/api/state", "", 403, "Sec-Fetch-Site", "cross-site")
	roomRequest(t, r.hostURL, "/api/reset", "", 403, "method", "POST")
	roomRequest(t, r.hostURL, "/api/reset", "{}", 403, "Origin", lan)
	roomRequest(t, lan, "/api/join", "", 403, "method", "OPTIONS")
	roomRequest(t, lan, "/api/join", "{}", 403, "Origin", "null")
	roomRequest(t, lan, "/api/join", "{}", 400, "Content-Type", "text/plain")
	for _, body := range []string{"{", "\xff", "0", "{}{}", `{"code":"1","code":"2"}`, strings.Repeat("x", 2049)} {
		roomRequest(t, lan, "/api/join", body, 400)
	}
	for _, ip := range []string{"0.0.0.0", "8.8.8.8", "localhost", "::1", "127.0.0.2"} {
		if other, err := startRoom(t.TempDir(), ip, 0); err == nil || !strings.Contains(err.Error(), "IPv4") {
			if other != nil {
				other.Close()
			}
			t.Error(ip)
		}
	}
}

type seatResult struct {
	Seat  int
	Token string
}

func roomJoin(t *testing.T, origin, code, client, token string, want int) seatResult {
	t.Helper()
	s := roomRequest(t, origin, "/api/join", fmt.Sprintf(`{"client":%q,"token":%q,"code":%q}`, client, token, code), want)
	var p seatResult
	if json.Unmarshal([]byte(s), &p) != nil {
		t.Fatal("invalid join response")
	}
	return p
}

func TestRoomSeats(t *testing.T) {
	r, lan := testRoom(t)
	var info struct{ Code, MobileURL, PadURL string }
	raw := roomRequest(t, r.hostURL, "/api/host", "", 200)
	if json.Unmarshal([]byte(raw), &info) != nil || info.PadURL != r.lanURL+"/pad.html#"+info.Code || info.MobileURL != r.lanURL+"/mobile.html" {
		t.Fatal("incorrect QR addresses")
	}
	pads := [4]seatResult{}
	var wg sync.WaitGroup
	for i := range pads {
		wg.Add(1)
		go func(n int) { defer wg.Done(); pads[n] = roomJoin(t, lan, info.Code, fmt.Sprint(n), "", 200) }(i)
	}
	wg.Wait()
	seats := map[int]bool{}
	for _, pad := range pads {
		if seats[pad.Seat] || pad.Seat < 1 || pad.Seat > 4 || pad.Token == "" {
			t.Fatal("seating")
		}
		seats[pad.Seat] = true
		input := fmt.Sprintf(`{"token":%q,"seq":1,"x":-0.4,"throttle":0.8,"brake":0,"buttons":[%d]}`, pad.Token, pad.Seat)
		roomRequest(t, lan, "/api/input", input, 200)
	}
	state := roomRequest(t, r.hostURL, "/api/state", "", 200)
	var s struct {
		Pads []struct {
			Seat     int
			Buttons  []int
			Throttle float64
		}
	}
	if strings.Contains(state, "token") || strings.Contains(state, "client") || json.Unmarshal([]byte(state), &s) != nil || len(s.Pads) != 4 {
		t.Fatal("host state")
	}
	for i, p := range s.Pads {
		if p.Seat != i+1 || len(p.Buttons) != 1 || p.Buttons[0] != p.Seat || p.Throttle != 0.8 {
			t.Error("independent input")
		}
	}
	roomJoin(t, lan, info.Code, "5", "", 409)
	roomJoin(t, lan, info.Code, "0", pads[1].Token, 401)
	next := roomJoin(t, lan, info.Code, "0", pads[0].Token, 200)
	if next.Seat != pads[0].Seat || next.Token == pads[0].Token {
		t.Fatal("rejoin")
	}
	leave := func(token string, want int) {
		roomRequest(t, lan, "/api/leave", fmt.Sprintf(`{"token":%q}`, token), want)
	}
	leave(pads[0].Token, 401)
	leave(next.Token, 200)
	if roomJoin(t, lan, info.Code, "5", "", 200).Seat != next.Seat {
		t.Error("reclaim")
	}
	roomRequest(t, r.hostURL, "/api/reset", "", 200, "method", "POST", "Origin", r.hostURL)
	roomJoin(t, lan, info.Code, "0", "", 403)
	leave(pads[1].Token, 401)
	if strings.TrimSpace(roomRequest(t, r.hostURL, "/api/state", "", 200)) != `{"pads":[]}` {
		t.Error("empty state")
	}
}

func TestRoomInvalidInput(t *testing.T) {
	r, lan := testRoom(t)
	pad := roomJoin(t, lan, r.code, "one", "", 200)
	raw := fmt.Sprintf(`{"token":%q,"seq":1,"x":0,"throttle":0,"brake":0,"buttons":[]}`, pad.Token)
	for _, bad := range [][2]string{{"seq\":1", "seq\":true"}, {"seq\":1", "seq\":-1"}, {"x\":0", "x\":1.1"}, {"throttle\":0", "throttle\":2"}, {"brake\":0", "brake\":-1"}, {"[]", "null"}, {"[]", "[null]"}, {"[]", "[1,1]"}, {"[]", "[17]"}, {"[]", "[true]"}, {"[]", `[],"seat":1`}} {
		roomRequest(t, lan, "/api/input", strings.Replace(raw, bad[0], bad[1], 1), 400)
	}
	if !strings.Contains(roomRequest(t, r.hostURL, "/api/state", "", 200), `"seq":-1`) {
		t.Error("invalid packet applied")
	}
}

func TestRoomTapAndExpiry(t *testing.T) {
	now := time.Now()
	p := &phonePad{seq: -1, seen: now}
	event := packet{"token": "", "seq": json.Number("1"), "x": json.Number("1"), "throttle": json.Number("0.6"), "brake": json.Number("0"), "buttons": []any{json.Number("9")}}
	if !p.update(event, now) {
		t.Fatal("valid input rejected")
	}
	event["seq"], event["buttons"] = json.Number("3"), []any{}
	p.update(event, now.Add(8*time.Millisecond))
	event["seq"], event["brake"] = json.Number("2"), json.Number("1")
	p.update(event, now.Add(10*time.Millisecond))
	if p.seq != 3 || p.brake != 0 || len(p.snapshot(1, now.Add(20*time.Millisecond))["buttons"].([]int)) != 1 {
		t.Fatal("rapid tap or late input")
	}
	if len(p.snapshot(1, now.Add(100*time.Millisecond))["buttons"].([]int)) != 0 {
		t.Fatal("stuck tap")
	}
	v := p.snapshot(1, now.Add(time.Second))
	if v["x"] != 0.0 || v["throttle"] != 0.0 {
		t.Error("stuck steering or throttle")
	}
	r := &phoneRoom{code: "test"}
	for i := range r.seats {
		r.seats[i] = &phonePad{seen: now}
	}
	r.seats[0].seen = now.Add(-3 * time.Second)
	_, snapshot := r.api("/api/state", nil)
	if len(snapshot["pads"].([]packet)) != 3 {
		t.Error("offline seat visible")
	}
	_, reply := r.api("/api/join", packet{"client": "new", "code": "test"})
	if reply["seat"] != 1 {
		t.Error("offline seat not reused")
	}
	r.seats[0].seen = now.Add(-16 * time.Second)
	r.api("/api/state", nil)
	if r.seats[0] != nil {
		t.Error("expired token retained")
	}
}
