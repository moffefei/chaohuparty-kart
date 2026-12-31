"""Serve Chaohu Party and up to four phone controllers on a trusted LAN (Python 3.8+)."""
import argparse
import contextlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import ipaddress
import json
from pathlib import Path
import re
import secrets
import shutil
import socket
import ssl
import threading
import time
import webbrowser

ROOT = Path(__file__).resolve().parent
PAGES = ("/drive.html", "/mobile.html", "/pad.html", "/pelican.html")
HOST_API = ("/api/state", "/api/host", "/api/reset")
# Release controls promptly on packet loss. Give returning tabs a little longer
# to resume their seat, unless all the other seats have already been claimed.
NEUTRAL, OFFLINE, EXPIRE = 0.30, 2.0, 15.0
TAP = 0.070


class Pad:
    def __init__(self, seat, client, now):
        self.seat, self.client, self.seen = seat, client, now
        self.token = secrets.token_urlsafe(24)
        self.seq = -1
        self.x = self.throttle = self.brake = 0
        self.buttons = set()
        self.taps = {}

    def update(self, data, now):
        if set(data) != {"seq", "token", "x", "throttle", "brake", "buttons"}:
            raise ValueError
        seq, buttons = data["seq"], data["buttons"]
        if type(seq) is not int or not 0 <= seq < 2**53:
            raise ValueError
        for key in ("x", "brake", "throttle"):
            v = data[key]
            if type(v) not in (float, int) or not (-1 if key == "x" else 0) <= v <= 1:
                raise ValueError
        if (not isinstance(buttons, list) or len(buttons) > 17
                or any(type(i) is not int or not 0 <= i <= 16 for i in buttons)
                or len(set(buttons)) != len(buttons)):
            raise ValueError
        if seq <= self.seq:
            return  # A late packet must not roll back input or keep a dead pad alive.
        if now - self.seen >= NEUTRAL:
            self.buttons.clear()
        pressed = set(buttons)
        for i in pressed - self.buttons:
            self.taps[i] = now + TAP
        self.x, self.throttle, self.brake = data["x"], data["throttle"], data["brake"]
        self.seq, self.buttons, self.seen = seq, pressed, now

    def snapshot(self, now):
        age = now - self.seen
        active = age < NEUTRAL
        buttons = self.buttons.union(i for i, until in self.taps.items() if until > now)
        return dict(seat=self.seat, age=int(age * 1000), seq=self.seq,
                    x=self.x if active else 0, throttle=self.throttle if active else 0,
                    brake=self.brake if active else 0, buttons=sorted(buttons) if active else [])


class Room:
    def __init__(self, address):
        self.address = address
        self.lock = threading.Lock()
        self.reset()

    def reset(self):
        self.code = secrets.token_urlsafe(16)
        self.seats = {}

    def join(self, data, now):
        if data.get("code") != self.code:
            return 403, {"error": "code"}
        client = data.get("client")
        if (not isinstance(client, str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,128}", client)
                or not isinstance(data.get("token", ""), str)
                or set(data) - {"code", "client", "token"}):
            raise ValueError
        # A client ID names a tab, but does not authorize taking over a controller.
        old = next((p for p in self.seats.values() if p.client == client), None)
        if old:
            if data.get("token") != old.token:
                return 401, {"error": "token"}
            seat = old.seat
        else:
            seat = next((i for i in range(1, 5) if i not in self.seats), None)
            if seat is None:
                stale = min(self.seats.values(), key=lambda p: p.seen)
                if now - stale.seen < OFFLINE:
                    return 409, {"error": "full"}
                seat = stale.seat
        pad = self.seats[seat] = Pad(seat, client, now)
        return 200, {"seat": seat, "token": pad.token}

    def api(self, path, data):
        with self.lock:
            now = time.monotonic()
            self.seats = {i: p for i, p in self.seats.items() if now - p.seen < EXPIRE}
            if path == "/api/state":
                pads = [self.seats[i].snapshot(now) for i in sorted(self.seats)
                        if now - self.seats[i].seen < OFFLINE]
                return 200, {"pads": pads}
            if path in ("/api/host", "/api/reset"):
                if path == "/api/reset":
                    if data:
                        raise ValueError
                    self.reset()
                return 200, dict(code=self.code, padUrl=self.address + "/pad.html#" + self.code,
                                 mobileUrl=self.address + "/mobile.html")
            if path == "/api/join":
                return self.join(data, now)
            pad = next((p for p in self.seats.values() if p.token == data.get("token")), None)
            if pad is None:
                return 401, {"error": "token"}
            if path == "/api/leave" and set(data) == {"token"}:
                del self.seats[pad.seat]
            elif path == "/api/input":
                pad.update(data, now)
            else:
                raise ValueError
            return 200, {"ok": True}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    # Avoid waiting for a delayed ACK between the tiny JSON headers and body.
    disable_nagle_algorithm = True

    def log_message(self, *args):
        pass  # Never log URLs, request bodies, codes or tokens.

    def headers_for(self, status, mime, size):
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(size))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "same-origin")
        if status >= 400:
            self.close_connection = True
            self.send_header("Connection", "close")
        self.end_headers()

    def reply(self, status, obj):
        body = json.dumps(obj, separators=(",", ":")).encode()
        self.headers_for(status, "application/json", len(body))
        if self.command != "HEAD":
            self.wfile.write(body)

    def handle_game(self):
        h, server = self.headers, self.server
        path = self.path.partition("?")[0]
        post = self.command == "POST"
        # Keep the local control plane on its own socket. Reject rebinding,
        # cross-origin browser submissions and ambiguous request framing.
        origins = h.get_all("Origin", [])
        if (h.get_all("Host") != [server.authority]
                or ((post or origins) and origins != [server.origin])
                or (path in HOST_API and not (server.host_api and self.client_address[0] == "127.0.0.1"))
                or (path.startswith("/api/") and h.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none"))):
            return self.reply(403, {"error": "origin"})
        lengths = h.get_all("Content-Length", [])
        if "Transfer-Encoding" in h or len(lengths) > 1 or (not post and lengths and lengths != ["0"]):
            return self.reply(400, {"error": "invalid"})
        if not post and path in PAGES:
            file = ROOT / path[1:]
            if path == "/mobile.html" and not file.exists():
                file = ROOT / "drive.html"
            if file.is_file() and not file.is_symlink():
                with file.open("rb") as stream:
                    self.headers_for(200, "text/html", file.stat().st_size)
                    if self.command != "HEAD":
                        shutil.copyfileobj(stream, self.wfile)
                return
        if path not in (("/api/join", "/api/input", "/api/leave", "/api/reset") if post
                        else ("/api/host", "/api/state")):
            return self.reply(404, {"error": "missing"})
        try:
            data = {}
            if post:
                if lengths and not re.fullmatch("[0-9]{1,4}", lengths[0]):
                    raise ValueError
                size = int(lengths[0]) if lengths else 0
                if size > 2048 or (size and h.get_content_type() != "application/json"):
                    raise ValueError
                if size:
                    data = json.loads(self.rfile.read(size).decode("utf-8"))
                    if not isinstance(data, dict):
                        raise ValueError
            status, obj = server.room.api(path, data)
        except (ValueError, RecursionError):
            return self.reply(400, {"error": "invalid"})
        self.reply(status, obj)

    do_GET = do_HEAD = do_POST = handle_game

    def do_OPTIONS(self):
        self.reply(403, {"error": "origin"})


class Server(ThreadingHTTPServer):
    def __init__(self, ip, port, host_api, tls=None):
        super().__init__((ip, port), Handler)
        self.host_api, self.tls = host_api, tls
        self.authority = ip if self.server_port == (443 if tls else 80) else "%s:%s" % (ip, self.server_port)
        self.origin = ("https://" if tls else "http://") + self.authority

    def finish_request(self, request, client_address):
        request.settimeout(8)
        try:
            if self.tls:
                # Handshake on this connection's worker, never on the accept loop.
                with self.tls.wrap_socket(request, server_side=True) as stream:
                    super().finish_request(stream, client_address)
            else:
                super().finish_request(request, client_address)
        except (ConnectionError, socket.timeout, ssl.SSLError):
            pass


def lan_ip(value):
    ip = ipaddress.IPv4Address(value)
    if str(ip) == "127.0.0.1" or any(ip in ipaddress.ip_network(net) for net in (
            "192.168.0.0/16", "10.0.0.0/8", "172.16.0.0/12", "169.254.0.0/16")):
        return str(ip)
    raise ValueError("Use a private LAN IPv4 address.")


def detect_ip():
    # UDP connect asks the operating system for a route. No packets are sent.
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("192.0.2.1", 9))
            return lan_ip(sock.getsockname()[0])
    except (OSError, ValueError):
        pass
    for address in socket.gethostbyname_ex(socket.gethostname())[2]:
        if not address.startswith("127."):
            try:
                return lan_ip(address)
            except ValueError:
                pass
    raise OSError("LAN unavailable")


def listen(ip, port=None, tls=None):
    local = ip == "127.0.0.1"
    for candidate in ([port] if port is not None else range(8766, 8786)):
        try:
            host = Server("127.0.0.1", candidate, True, tls if local else None)
            try:
                lan = host if local else Server(ip, host.server_port, False, tls)
            except OSError:
                host.server_close()
                raise
        except OSError:
            continue
        host.room = lan.room = Room(lan.origin)
        return host, lan
    raise OSError("Cannot bind both listeners")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ip", type=lan_ip, help="computer's LAN IPv4 address")
    parser.add_argument("--port", type=int, help="TCP port (default: first free port from 8766)")
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--cert", help="trusted TLS certificate chain for the phone-facing IP (PEM)")
    parser.add_argument("--key", help="TLS private key (PEM)")
    args = parser.parse_args()
    if bool(args.cert) != bool(args.key):
        parser.error("Provide --cert and --key together.")
    if args.port is not None and not 0 <= args.port <= 65535:
        parser.error("Invalid port.")
    if not (ROOT / "drive.html").is_file():
        parser.error("drive.html missing. Extract the complete zip first.")
    tls = None
    if args.cert:
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        try:
            tls.load_cert_chain(args.cert, args.key)
        except OSError:
            parser.error("Cannot load the certificate and key.")
    try:
        host, lan = listen(args.ip or detect_ip(), args.port, tls)
    except OSError:
        parser.error("Connect to Wi-Fi, check --ip and --port, and try again. See HELP.txt.")
    with contextlib.ExitStack() as stack:
        for server in {host, lan}:
            stack.enter_context(server)
            threading.Thread(target=server.serve_forever, daemon=True).start()
            stack.callback(server.shutdown)
        url = host.origin + "/drive.html#phone-host"
        print("Computer   " + url, flush=True)
        print("Phone game " + lan.origin + "/mobile.html", flush=True)
        print("Use trusted Wi-Fi only. Keep this window open. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            try:
                webbrowser.open(url)
            except webbrowser.Error:
                pass
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
