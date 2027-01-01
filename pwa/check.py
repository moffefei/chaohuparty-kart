"""After npm run build:pwa, verify offline launch and atomic updates in local Chrome."""
import re
import sys
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


class LocalFiles(SimpleHTTPRequestHandler):
    def copyfile(self, source, output):
        try:
            super().copyfile(source, output)
        except (BrokenPipeError, ConnectionResetError):
            pass  # Chrome aborts parallel requests after the intentional integrity failure.

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def check(chrome, folder, url):
    context = chrome.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page = context.new_page()
    page.set_default_timeout(20000)
    page.goto(url)
    ready = "document.querySelector('#status')?.textContent.includes('可离线')"
    page.wait_for_function(ready)
    page.wait_for_function('!!navigator.serviceWorker.controller')

    def caches():
        return page.evaluate("async () => (await window.caches.keys()).filter(k => k.startsWith('kart-'))")

    def deploy(label):
        # Simulate a new build without editing the working tree or the precache digests.
        name = 'kart-' + label * 16
        script.write_text(worker.replace(old, name), encoding='utf-8')
        page.evaluate("""async () => {
            const reg = await navigator.serviceWorker.getRegistration()
            window.nextWorker = null
            reg.addEventListener('updatefound', () => { window.nextWorker = reg.installing }, {once:true})
            await reg.update()
        }""")
        page.wait_for_function("['redundant', 'installed', 'activated'].includes(window.nextWorker?.state)")
        return name

    def offline_game():
        context.set_offline(True)
        game = context.new_page()
        try:
            response = game.goto(url + 'play.html', wait_until='domcontentloaded')
            assert response.ok and response.from_service_worker, 'Game must use Cache Storage'
            digest = game.evaluate("""async () => {
                const body = await (await fetch('play.html')).arrayBuffer()
                return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', body)))
            }""")
            assert bytes(digest) == sha256(original).digest(), 'Incomplete offline game'
            game.wait_for_selector('#start:visible')
        finally:
            game.close()
            context.set_offline(False)

    script, game_file = folder / 'sw.js', folder / 'play.html'
    worker = script.read_text(encoding='utf-8')
    old = re.search(r'kart-[0-9a-f]{16}', worker).group()
    original = game_file.read_bytes()
    assert caches() == [old], caches()
    page.evaluate("""async () => {
        const [key] = await caches.keys()
        await (await caches.open(key)).delete('/play.html')
    }""")
    context.set_offline(True)
    page.reload()
    page.wait_for_selector('#retry:visible')
    assert page.get_attribute('#play', 'aria-disabled') == 'true'
    context.set_offline(False)
    page.wait_for_function(ready)
    assert page.get_attribute('#play', 'aria-disabled') is None
    print('Missing game detected offline and repaired on reconnect', flush=True)

    extra = folder / 'unlisted.txt'
    extra.write_text('uncached', encoding='utf-8')
    assert page.evaluate("fetch('/unlisted.txt').then(r => r.text())") == 'uncached'
    extra.unlink()
    assert page.evaluate("caches.match('/unlisted.txt').then(r => !r)"), 'Cached a non-game URL'

    game_file.write_bytes(b'<!doctype html><title>Incomplete deployment</title>')
    deploy('a')
    assert page.evaluate("nextWorker.state === 'redundant'"), 'Corrupt HTTP 200 was accepted'
    assert caches() == [old], caches()
    assert not page.is_visible('#update')
    offline_game()
    print('Corrupt update rejected, previous game still playable offline', flush=True)

    game_file.write_bytes(original)
    new = deploy('b')
    page.wait_for_selector('#update:visible')
    assert page.evaluate("nextWorker.state === 'installed'"), 'Update must wait for user action'
    assert set(caches()) == {old, new}, caches()
    with page.expect_navigation(wait_until='domcontentloaded'):
        page.tap('#update')
    page.wait_for_function(ready)
    assert caches() == [new], caches()
    assert page.evaluate("caches.match('/unlisted.txt').then(r => !r)")
    context.set_offline(True)
    response = page.reload()
    assert response.ok and response.from_service_worker
    page.wait_for_function(ready)
    assert page.locator('#play').get_attribute('href').endswith('play.html')
    assert page.locator('#adventure').get_attribute('href') == '/pelican.html'
    page.tap('#adventure')
    page.wait_for_selector('#cover #start:visible')
    page.tap('#start')
    page.wait_for_selector('#playing:visible')
    assert page.locator('#name').text_content() == '溪谷越野'
    page.tap('#pause')
    page.get_by_text('选关', exact=True).last.tap()
    page.locator('#levels button').first.tap()
    page.get_by_text('直达箱庭', exact=True).tap()
    assert page.locator('#name').text_content() == '银屏山'
    assert page.locator('#door').get_attribute('href') == '/'
    offline_game()
    context.close()
    print('Update applied on request, offline home and game passed')


if __name__ == '__main__':
    dist = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent / 'dist'
    with TemporaryDirectory(prefix='chaohu-pwa-') as temp, sync_playwright() as playwright:
        folder = copytree(dist, Path(temp) / 'site')
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(LocalFiles, directory=str(folder))) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            flags = ['--mute-audio', '--disable-background-networking']
            if sys.platform == 'darwin':
                flags.append('--use-angle=metal')
            chrome = playwright.chromium.launch(channel='chrome', args=flags)
            try:
                check(chrome, folder, f'http://127.0.0.1:{server.server_port}/')
            finally:
                chrome.close()
                server.shutdown()
