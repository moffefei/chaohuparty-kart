"""Optional offline game server. Python 3.8+, no external packages."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ROOT = Path(__file__).resolve().parent
PAGES = {"/": "drive.html", "/drive.html": "drive.html", "/pelican.html": "pelican.html", "/HELP.txt": "HELP.txt"}


class GameHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get("Host") != "127.0.0.1:%s" % self.server.server_port:
            self.send_error(403)
            return
        name = PAGES.get(self.path.partition("?")[0])
        if not name or not (ROOT / name).is_file():
            self.send_error(404)
            return
        payload = (ROOT / name).read_bytes()
        mime = "text/html" if name.endswith(".html") else "text/plain"
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command == "GET":
            try:
                self.wfile.write(payload)
            except (ConnectionResetError, BrokenPipeError):
                pass

    do_HEAD = do_GET

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if not (ROOT / "drive.html").is_file():
        raise SystemExit("drive.html missing. Extract the complete zip first.")
    for port in range(8765, 8785):
        try:
            httpd = ThreadingHTTPServer(("127.0.0.1", port), GameHandler)
            break
        except OSError:
            continue
    else:
        raise SystemExit("Local server unavailable. Open drive.html in a desktop browser.")
    with httpd:
        url = "http://127.0.0.1:%d/drive.html" % httpd.server_port
        print("Chaohu Party   " + url, flush=True)
        print("Keep this window open. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            try:
                webbrowser.open(url)
            except webbrowser.Error:
                print("Open the URL above in Chrome or Edge.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
