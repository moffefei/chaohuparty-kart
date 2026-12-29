"""Check pairing in a booted iPhone simulator, without logging the one-time URL.

Run with python3 -B tools/check-pad-safari.py <test-device-UDID> on macOS.
Uses a fresh, local-only Python room. Does not change simulator settings.
"""
from pathlib import Path
import json
import subprocess
import sys
import threading

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import phone


def check(device):
    data = subprocess.check_output(['xcrun', 'simctl', 'list', 'devices', 'booted', '--json'])
    if not any(d['udid'] == device and 'iPhone' in d.get('deviceTypeIdentifier', '')
               for group in json.loads(data)['devices'].values() for d in group):
        raise SystemExit('Supply a booted test iPhone simulator UDID')

    received = []
    done = threading.Event()

    class Observe(phone.Handler):
        def headers_for(self, status, mime, size):
            if self.path in ('/api/join', '/api/input'):
                origin = self.headers.get('Origin')
                same = origin == self.server.origin
                leaked = self.server.room.code in self.headers.get('Referer', '')
                received.append((self.path, status, same, leaked))
                if status != 200 or len(received) >= 31:
                    done.set()
            return super().headers_for(status, mime, size)

    host, _ = phone.listen('127.0.0.1', 0)
    with host:
        host.RequestHandlerClass = Observe
        threading.Thread(target=host.serve_forever, daemon=True).start()
        try:
            target = host.origin + '/pad.html#' + host.room.code
            result = subprocess.run(['xcrun', 'simctl', 'openurl', device, target], capture_output=True)
            assert result.returncode == 0, 'Could not open simulator Safari'
            assert done.wait(15), 'Timed out waiting for Safari controller input'
            batch = list(received)
            assert all(status == 200 and same and not leaked
                       for _, status, same, leaked in batch), batch[:2]
            assert [p for p, *_ in batch[:31]] == ['/api/join'] + ['/api/input'] * 30
            pads = host.room.api('/api/state', {})[1]['pads']
            assert len(pads) == 1 and pads[0]['seq'] >= 30
            print('PASS Safari pairing, 30 input frames, exact Origin and no code in Referer')
        finally:
            host.shutdown()


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Pass the UDID of a booted test iPhone simulator')
    check(sys.argv[1])
