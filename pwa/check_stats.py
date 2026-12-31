"""Use a local sink, never the public statistics store, to test the shipped PWA."""
from base64 import b64encode
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import re
from shutil import copytree
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from check import LocalFiles


class Sink(LocalFiles):
    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        self.server.hits.append((self.path, data, self.headers))
        # A failed request must never stall or repeat a race.
        self.send_response(503 if data.get('kind') == 'race' else 204)
        self.end_headers()


def localize(folder, url):
    worker = folder / 'sw.js'
    sw = worker.read_bytes()
    for name in ('app.js', 'play.html'):
        file = folder / name
        source = file.read_bytes()
        target = source.replace(b'https://kart.beiyoo.cn', url.encode())
        sw = sw.replace(b64encode(sha256(source).digest()), b64encode(sha256(target).digest()))
        file.write_bytes(target)
    worker.write_bytes(sw.replace(b'https://kart.beiyoo.cn', url.encode()))


def verify(browser, folder, server):
    origin = f'http://127.0.0.1:{server.server_port}'
    localize(folder, origin)
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    ctx.add_cookies([dict(name='ignored', value='test', url=origin)])
    page = ctx.new_page()
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)[:140]))

    def count(name):
        return sum(data['kind'] == name for _, data, _ in server.hits)

    def expect(name):
        for _ in range(100):
            if count(name):
                return
            page.wait_for_timeout(50)
        raise AssertionError(name)

    page.goto(origin + '/#qr')
    page.wait_for_selector('#status.ready')
    assert page.url == origin + '/'
    expect('qr')
    expect('download')
    page.reload()
    page.wait_for_selector('#status.ready')
    expect('open')
    page.evaluate("for(let i=0;i<2;i++)window.dispatchEvent(new Event('appinstalled'))")
    expect('install')
    assert count('qr') == count('download') == count('open') == count('install') == 1
    assert not page.evaluate("caches.match('/admin.html').then(Boolean)")
    assert not page.evaluate("caches.match('/api/summary').then(Boolean)")
    page.tap('#play')
    page.wait_for_selector('#start:visible')
    assert count('race') == 0
    page.tap('#garageDifficulty [data-difficulty=easy]')
    page.tap('#start')
    expect('race')
    page.wait_for_function("Number(document.querySelector('#velocity').textContent)>32")
    page.tap('#pause')
    page.tap('#pitResume')
    page.tap('#pause')
    page.tap('#pitExit')
    page.tap('#travelLink')
    page.tap('#depart')
    expect('ride')
    assert count('race') == count('ride') == 1
    ctx.set_offline(True)
    assert page.url.endswith('#travel')
    assert page.reload().from_service_worker
    page.wait_for_selector('#depart:visible')
    n = len(server.hits)
    page.tap('#depart')
    page.wait_for_timeout(750)
    assert len(server.hits) == n
    ctx.set_offline(False)
    # New movement after reconnection counts. No offline departure is replayed.
    page.wait_for_timeout(750)
    assert count('ride') == 1
    assert all(d['kind'] == 'pulse' and d['counted'] for _,d,_ in server.hits[n:])
    assert len(server.hits) > n
    ctx.close()

    # An installed update is separate from the original successful download.
    ctx = browser.new_context()
    page = ctx.new_page()
    page.goto(origin + '/')
    page.wait_for_selector('#status.ready')
    sw = folder / 'sw.js'
    sw.write_text(re.sub(r'kart-[a-f0-9]{16}', 'kart-'+'a'*16, sw.read_text(), count=1))
    page.evaluate('navigator.serviceWorker.getRegistration().then(reg=>reg.update())')
    page.wait_for_selector('#update:visible')
    expect('update')
    assert count('download') == 2 and count('update') == 1
    page.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    page.reload()
    expect('launch')
    n = len(server.hits)
    page.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{value:true})")
    page.goto(origin + '/index.html#qr')
    page.wait_for_selector('#status.ready')
    assert page.evaluate('navigator.globalPrivacyControl') and page.url == origin + '/'
    page.evaluate("window.dispatchEvent(new Event('appinstalled'))")
    page.wait_for_timeout(300)
    assert len(server.hits) == n
    ctx.close()
    for path, data, headers in server.hits:
        assert path == '/api/count' and set(data) == {'kind','distance','counted'}
        assert not headers.get('Cookie') and not headers.get('Referer')
        assert headers.get('Origin') in (origin, None), (headers.get('Origin'), headers.get('Sec-Fetch-Site'))
    assert not errors, errors
    print('QR, link, download, install, update, actual play, pause and offline checks passed')


if __name__ == '__main__':
    with TemporaryDirectory(prefix='kart-count-') as tmp, sync_playwright() as p:
        folder = copytree(Path(__file__).resolve().parent/'dist', Path(tmp)/'public')
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(Sink, directory=str(folder))) as server:
            server.hits = []
            Thread(target=server.serve_forever, daemon=True).start()
            flags = ['--mute-audio','--disable-background-networking']
            if sys.platform == 'darwin':
                flags.append('--use-angle=metal')
            with p.chromium.launch(channel='chrome', args=flags) as chrome:
                try:
                    verify(chrome, folder, server)
                finally:
                    server.shutdown()
