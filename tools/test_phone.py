"""Run from the project root with python3 -B tools/test_phone.py."""
from concurrent.futures import ThreadPoolExecutor
import http.client
import json
from pathlib import Path
import sys
import tempfile
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import phone


class PhoneTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Exercise both listeners without opening a LAN port in the test suite.
        cls.host = phone.Server("127.0.0.1", 0, True)
        cls.lan = phone.Server("127.0.0.1", 0, False)
        for server in (cls.host, cls.lan):
            threading.Thread(target=server.serve_forever, args=(0.02,), daemon=True).start()
            cls.addClassCleanup(server.server_close)
            cls.addClassCleanup(server.shutdown)

    def setUp(self):
        self.now = 0.0
        clock = patch.object(phone, "time", SimpleNamespace(monotonic=lambda: self.now))
        clock.start()
        self.addCleanup(clock.stop)
        self.host.room = self.lan.room = phone.Room(self.lan.origin)
        self.info = self.request(self.host, "/api/host")

    def request(self, server, path, obj=None, status=200, method=None, **headers):
        method = method or ("GET" if obj is None else "POST")
        if method == "POST":
            headers.setdefault("Content-Type", "application/json")
            headers.setdefault("Origin", server.origin)
            if headers["Origin"] is None:
                del headers["Origin"]
        body = obj if isinstance(obj, bytes) or obj is None else json.dumps(obj).encode()
        conn = http.client.HTTPConnection(*server.server_address, timeout=3)
        try:
            conn.request(method, path, body, headers)
            reply = conn.getresponse()
            data = reply.read()
            self.assertEqual(reply.status, status, path)
            self.assertFalse(reply.getheader("Access-Control-Allow-Origin"))
            self.assertEqual(reply.getheader("Cache-Control"), "no-store")
            if data and reply.getheader("Content-Type").startswith("application/json"):
                return json.loads(data)
            return data
        finally:
            conn.close()

    def join(self, client, status=200, **extra):
        body = dict(code=self.info["code"], client=str(client))
        return self.request(self.lan, "/api/join", {**body, **extra}, status)

    def send(self, pad, seq=0, status=200, **extra):
        data = dict(token=pad["token"], seq=seq, x=0, throttle=0, brake=0, buttons=[])
        return self.request(self.lan, "/api/input", {**data, **extra}, status)

    def state(self):
        return self.request(self.host, "/api/state")["pads"]

    def test_routes(self):
        self.assertEqual(self.info["padUrl"], self.lan.origin + "/pad.html#" + self.info["code"])
        self.assertEqual(self.info["mobileUrl"], self.lan.origin + "/mobile.html")
        with tempfile.TemporaryDirectory() as d, patch.object(phone, "ROOT", Path(d)):
            root = Path(d)
            (root / "drive.html").write_bytes(b"drive")
            (root / "pelican.html").write_bytes(b"adventure")
            (root / "pad.html").write_bytes(b"pad")
            (root / "private").write_bytes(b"private")
            self.assertEqual(self.request(self.lan, "/pad.html"), b"pad")
            self.assertEqual(self.request(self.host, "/drive.html"), b"drive")
            self.assertEqual(self.request(self.lan, "/pelican.html"), b"adventure")
            self.assertEqual(self.request(self.lan, "/mobile.html"), b"drive")
            (root / "mobile.html").write_bytes(b"mobile")
            self.assertEqual(self.request(self.lan, "/mobile.html"), b"mobile")
            self.assertEqual(self.request(self.lan, "/pad.html", method="HEAD"), b"")
            for path in ("/", "/private", "/../drive.html", "/%2E%2E/private", "/pad.html/../private"):
                self.request(self.lan, path, status=404)

    def test_origin_and_host_controls(self):
        for path in ("/api/state", "/api/host"):
            self.request(self.lan, path, status=403)
            self.request(self.lan, path, status=403, Host=self.host.authority)
            self.request(self.host, path, status=403, Host="other.invalid")
            self.request(self.host, path, status=403, **{"Sec-Fetch-Site": "cross-site"})
        self.request(self.lan, "/api/reset", {}, 403)
        self.request(self.host, "/api/reset", {}, 403, Origin=None)
        self.request(self.host, "/api/reset", {}, 403, Origin="null")
        self.request(self.host, "/api/reset", {}, 403, Origin=self.lan.origin)
        self.request(self.lan, "/api/join", {}, 403, Origin="https://other.invalid")
        self.request(self.lan, "/api/join", status=403, method="OPTIONS")
        self.assertEqual(self.request(self.host, "/api/host"), self.info)

    def test_four_independent_pads_and_reset(self):
        with ThreadPoolExecutor(4) as pool:
            pads = list(pool.map(self.join, range(4)))
        self.assertEqual({p["seat"] for p in pads}, {1, 2, 3, 4})
        self.assertEqual(len({p["token"] for p in pads}), 4)
        self.assertEqual(self.join(4, 409)["error"], "full")
        self.assertEqual(self.join(0, 401, token=pads[1]["token"])["error"], "token")
        for pad in pads:
            self.send(pad, buttons=[pad["seat"]])
        for i, state in enumerate(self.state(), 1):
            self.assertEqual((state["seat"], state["buttons"]), (i, [i]))
            self.assertNotIn("token", state)
            self.assertNotIn("client", state)
        self.request(self.lan, "/api/leave", {"token": pads[1]["token"]})
        self.assertEqual(self.join("next")["seat"], pads[1]["seat"])
        self.send(pads[1], status=401)
        new = self.request(self.host, "/api/reset", method="POST")
        self.assertNotEqual(self.info["code"], new["code"])
        self.assertEqual(self.state(), [])
        self.assertEqual(self.join("old", 403)["error"], "code")
        self.send(pads[0], status=401)

    def test_rapid_tap_reordering_and_disconnect(self):
        pad = self.join("one")
        self.send(pad, 1, buttons=[2, 9])
        self.now = .008
        self.send(pad, 3, x=-.3, throttle=.8)
        self.send(pad, 2, x=1, brake=1)
        data = self.state()[0]
        self.assertEqual((data["x"], data["throttle"], data["brake"]), (-.3, .8, 0))
        self.assertEqual(data["buttons"], [2, 9])
        self.now = .1
        self.assertEqual(self.state()[0]["buttons"], [])
        self.send(pad, 4, x=.7, brake=1, buttons=[4])
        self.now = .5
        stale = self.state()[0]
        self.assertEqual((stale["x"], stale["throttle"], stale["brake"], stale["buttons"]), (0, 0, 0, []))
        self.now = 2.5
        self.assertEqual(self.state(), [])
        self.assertEqual(self.join("two")["seat"], 2)
        replacement = self.join("one", token=pad["token"])
        self.assertEqual(replacement["seat"], pad["seat"])
        self.send(pad, 5, 401)
        self.send(replacement, 0, x=-1)
        self.assertEqual(self.state()[0]["x"], -1)
        self.now = 18
        self.send(replacement, 1, 401)
        self.assertEqual(self.state(), [])

    def test_displaced_seat_cannot_be_taken_back(self):
        pads = [self.join(i) for i in range(4)]
        self.now = 1.5
        for p in pads[1:]:
            self.send(p)
        self.now = 2.2
        self.assertEqual(self.join("new")["seat"], 1)
        self.send(pads[0], 1, 401)
        self.join(0, 409, token=pads[0]["token"])

    def test_invalid_data(self):
        self.join("bad", 403, code="guess")
        self.join("", 400)
        self.join("bad", 400, token=[])
        pad = self.join("one")
        for data in (dict(seq=-1), dict(seq=True), dict(x=1.1), dict(x=float("nan")),
                     dict(brake=-.1), dict(throttle=2), dict(buttons=[-1]), dict(buttons=[17]),
                     dict(buttons=[True]), dict(buttons=[1, 1]), dict(buttons="9"), dict(seat=1)):
            self.send(pad, status=400, **data)
        self.assertEqual(self.state()[0]["seq"], -1)
        for body in (b"{", b"\xff", b"0", b"x" * 2049):
            self.request(self.lan, "/api/input", body, 400)
        self.request(self.lan, "/api/input", {}, 400, **{"Content-Type": "text/plain"})
        for ip in ("0.0.0.0", "8.8.8.8", "localhost"):
            self.assertRaises(ValueError, phone.lan_ip, ip)


if __name__ == "__main__":
    unittest.main()
