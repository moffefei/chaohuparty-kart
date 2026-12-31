"""Test the bundled game with no network connection in a local Chrome instance."""
import argparse
import sys
from pathlib import Path
from tempfile import mkdtemp
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

CONTENT = Path(__file__).resolve().parent / 'content'


def check_bundle(package):
    # Check both the offline game and its attribution files, not just the filename.
    with ZipFile(package) as bundle:
        matches = [p for p in bundle.namelist() if p.endswith('/index.html')]
        assert len(matches) == 1, matches
        root = matches[0][:-len('index.html')]
        for item in CONTENT.rglob('*'):
            if item.is_file():
                name = root + item.relative_to(CONTENT).as_posix()
                assert bundle.read(name) == item.read_bytes(), name
    print('Verified content', package.name)


def check_app(browser, dest):
    page = browser.new_page(offline=True, viewport={'width': 390, 'height': 844},
                            is_mobile=True, has_touch=True)
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)[:180]))
    page.on('request', lambda r: errors.append(r.url[:180]) if r.url.startswith(('http:', 'https:')) else None)
    url = (CONTENT / 'index.html').as_uri()

    def snap(name):
        page.screenshot(path=dest / (name + '.jpg'), type='jpeg', quality=92)

    def back():
        assert page.evaluate('window.kartBack()') is True

    page.goto(url)
    page.wait_for_selector('#start:visible')
    assert not page.evaluate('window.kartBack()')
    assert not page.is_visible('#garagePhone')
    snap('garage')
    page.tap('#dash')
    page.tap('#pickSprint')
    page.wait_for_selector('#sprintDialog[open]')
    back()
    page.wait_for_selector('#sprintDialog', state='hidden')
    page.select_option('#fieldSize', '1')
    page.tap('#garageDifficulty [data-difficulty=easy]')
    page.tap('#start')
    page.wait_for_function("Number(document.querySelector('#velocity').textContent) > 30")
    snap('race')
    page.set_viewport_size({'width': 844, 'height': 390})
    page.wait_for_function("document.querySelector('#view').clientWidth > 800")
    snap('landscape')
    page.tap('#tune')
    back()
    assert not page.is_visible('#radioPanel')
    back()
    page.wait_for_selector('#pitOptions[open]')
    page.tap('#pitHelp')
    back()
    assert page.is_visible('#pitOptions') and not page.is_visible('#manual')
    back()
    page.wait_for_selector('#pitOptions', state='hidden')
    page.evaluate('window.kartSuspend(); window.kartSuspend()')
    page.wait_for_selector('#pitOptions[open]')
    snap('suspended')
    page.tap('#pitExit')
    page.tap('#travelLink')
    page.tap('#depart')
    page.wait_for_selector('#ring:enabled')
    back()
    assert page.inner_text('#rest') == '继续'
    back()
    page.wait_for_selector('#depart:visible')
    back()
    page.wait_for_selector('#start:visible')
    page.reload()
    page.wait_for_selector('#start:visible')
    assert page.get_attribute('#garageDifficulty [data-difficulty=easy]', 'aria-pressed') == 'true'
    # Leave the game and its reader reachable even when graphics are unavailable.
    page.add_init_script("""const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      return kind.startsWith('webgl') ? null : original.call(this,kind,...args)
    }""")
    page.set_viewport_size({'width': 320, 'height': 568})
    page.reload()
    page.wait_for_selector('#webglHelp[open]')
    snap('reading-fallback')
    page.tap('#webglHelp button')
    page.tap('#fallbackShelf')
    page.wait_for_selector('#shelf[open]')
    back()
    assert not page.is_visible('#shelf')
    page.close()
    assert not errors, errors


def check_tablet(browser, dest):
    # A hardware mouse changes pointer:coarse but must not hide the speedometer.
    page = browser.new_page(offline=True, viewport={'width': 1366, 'height': 1024})
    page.goto((CONTENT / 'index.html').as_uri())
    page.click('#dash')
    page.click('#start')
    page.wait_for_selector('#steer:visible')
    page.wait_for_selector('#tune:visible')
    page.screenshot(path=dest / 'tablet.jpg', type='jpeg', quality=92)
    radio, hud, controls = [page.locator(s).bounding_box() for s in ('#tune', '#hud', '#steer')]
    assert radio['y'] + radio['height'] < hud['y'], (radio, hud)
    assert hud['y'] + hud['height'] < controls['y'], (hud, controls)
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('packages', type=Path, nargs='*', help='Optional signed APK or HAP files')
    params = parser.parse_args()
    for package in params.packages:
        check_bundle(package)
    dest = Path(mkdtemp(prefix='chaohu-mobile-'))
    print('Screenshots', dest, flush=True)
    with sync_playwright() as playwright:
        flags = ['--mute-audio', '--disable-background-networking']
        if sys.platform == 'darwin':
            flags.append('--use-angle=metal')
        chrome = playwright.chromium.launch(channel='chrome', args=flags)
        check_app(chrome, dest)
        check_tablet(chrome, dest)
        chrome.close()
    print('Offline controls, lifecycle, persistence and reading fallback passed')
