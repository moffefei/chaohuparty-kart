"""Drive with two real Chrome touch contacts. Pass a local game HTML path if needed."""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


def check(browser, url, w, h):
    page = browser.new_page(offline=True, viewport=dict(width=w, height=h),
                            is_mobile=True, has_touch=True, device_scale_factor=3)
    page.set_default_timeout(20000)
    cdp = page.context.new_cdp_session(page)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)[:160]))

    def touch(action, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch' + action, touchPoints=[
            dict(id=i, x=x, y=y) for i, (x, y) in enumerate(points)]))

    def webkit_gestures(selector, blocked):
        # Chromium has no native WebKit gesture events. Exercise the fallback
        # separately from the real touch sequences below.
        cancelled = page.locator(selector).evaluate("""el =>
            ['gesturestart', 'gesturechange'].map(type => !el.dispatchEvent(
                new Event(type, {bubbles:true, cancelable:true})))""")
        assert cancelled == [blocked, blocked], (selector, cancelled)

    def check_view():
        scale, x, y = page.evaluate('[visualViewport.scale,visualViewport.pageLeft,visualViewport.pageTop]')
        assert (scale, x, y) == (1, 0, 0), (w, h, scale, x, y)

    def center(selector):
        box = page.locator(selector).bounding_box()
        assert box and min(box['width'], box['height']) >= 44, (selector, box)
        x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
        assert 0 <= box['x'] <= w-box['width']+1 and 0 <= box['y'] <= h-box['height']+1, (selector, box)
        assert page.locator(selector).evaluate('(el,[x,y]) => el.contains(document.elementFromPoint(x,y))',
                                               [x, y]), f'Obscured key: {selector}'
        return x, y

    # Seed one landscape card in this test context only.
    page.add_init_script("localStorage.setItem('beiyoo.chaohu.2026.album.v3', '[85]')")
    page.goto(url)
    page.wait_for_selector('#start:visible')
    page.tap('#dash')
    page.select_option('#fieldSize', '1')
    page.tap('#garageDifficulty [data-difficulty=standard]')
    page.tap('#start')
    page.wait_for_selector('#pedal:visible')
    if (w, h) == (430, 932):
        def check_canvas():
            page.wait_for_function("""() => {
                const el = document.querySelector('#view')
                const r = el.getBoundingClientRect()
                return el.width > 2 * r.width && el.height > 2 * r.height &&
                    Math.abs(el.width / el.height / (r.width / r.height) - 1) < .002 &&
                    el.getContext('webgl2').getContextAttributes().antialias
            }""")
        for w, h in [(932, 430), (932, 366), (932, 320), (430, 932)]:
            page.set_viewport_size(dict(width=w, height=h))
            check_canvas()
            check_view()
            for key in ['#pedal', '[data-go="1"]', '[data-go="-1"]', '#fire', '#cam', '#pause']:
                center(key)
            if h == 430:
                # Change only the display box, with no window resize.
                style = page.add_style_tag(content='#game{height:366px}')
                check_canvas()
                style.evaluate('el => el.remove()')
                check_canvas()
            page.tap('#cam')
        print('Rotation, toolbar heights, HD drawing buffer and cockpit passed', flush=True)
    webkit_gestures('#view', True)
    webkit_gestures('#pedal', True)
    steer, pedal = center('[data-go="1"]'), center('#pedal')
    page.evaluate("""() => {
        window.pressed = new Set()
        for (const key of document.querySelectorAll('[data-go]')) {
            key.addEventListener('gotpointercapture', () => pressed.add(key.dataset.go))
            key.addEventListener('lostpointercapture', () => pressed.delete(key.dataset.go))
        }
    }""")
    touch('Start', steer, pedal)
    for d in range(3, 28, 4):
        touch('Move', (steer[0]-d, steer[1]-d), (pedal[0]+d, pedal[1]-d))
    page.wait_for_function("""pressed.has('1') && pressed.has('pedal') &&
        document.querySelector('#pedal.pressed') && Number(document.querySelector('#velocity').textContent) > 25""")
    check_view()
    touch('Cancel')
    page.wait_for_function("pressed.size === 0 && !document.querySelector('#pedal.pressed')")

    for _ in range(2):
        touch('Start', steer)
        touch('End')
    # A separate pinch across the road exercises touches that miss both controls.
    y = h * .6
    touch('Start', (w/2-24, y), (w/2+24, y))
    for dx in range(36, 129, 12):
        touch('Move', (w/2-dx, y), (w/2+dx, y))
    touch('End')
    check_view()
    page.touchscreen.tap(*center('#pause'))
    page.wait_for_selector('#pitOptions[open]')
    page.tap('#pitResume')
    page.tap('#pause')
    page.tap('#pitExit')
    page.tap('#library')
    page.wait_for_selector('#shelf[open]')
    assert page.locator('#types > *').evaluate_all(
        'els => els.every(el => parseFloat(getComputedStyle(el).fontSize) >= 16)')
    touch('Start', (w/2, h*.78))
    for i in range(1, 9):
        touch('Move', (w/2, h*.78 - i*12))
    touch('End')
    page.wait_for_function("['#shelf', '#collection'].some(s => document.querySelector(s).scrollTop > 10)")
    webkit_gestures('#collection', False)
    page.select_option('#cardState', 'got')
    page.tap('[data-card="85"]')
    webkit_gestures('#turnCard', False)
    page.tap('#artZoom')
    page.wait_for_selector('#photo99 img:visible')
    webkit_gestures('#photo99 img', False)
    page.tap('#closeZoom')
    page.tap('#resume')
    page.tap('#closeShelf')
    page.wait_for_selector('#start:visible')
    check_view()
    # A reading zoom can persist on returning to the garage. The controls
    # must still fit the visual viewport even when browser scale is 2x.
    cdp.send('Emulation.setPageScaleFactor', dict(pageScaleFactor=2))
    page.wait_for_function("""() => {
        const v = visualViewport, r = document.querySelector('#game').getBoundingClientRect()
        return v.scale > 1.8 && Math.abs(r.x - v.offsetLeft) < 1 && Math.abs(r.y - v.offsetTop) < 1 &&
            Math.abs(r.width - v.width) < 1 && Math.abs(r.height - v.height) < 1
    }""")
    page.locator('#start').evaluate('el => el.click()')
    page.locator('#pause').evaluate('el => el.click()')
    page.wait_for_selector('#pitOptions[open]')
    webkit_gestures('#pitResume', True)
    assert page.locator('#pitOptions').evaluate("""el => {
        const v = visualViewport, r = el.getBoundingClientRect()
        return v.scale > 1.8 && r.x >= v.offsetLeft - 1 && r.y >= v.offsetTop - 1 &&
            r.right <= v.offsetLeft + v.width + 1 && r.bottom <= v.offsetTop + v.height + 1
    }""")
    cdp.send('Emulation.setPageScaleFactor', dict(pageScaleFactor=1))
    page.tap('#pitResume')
    check_view()
    page.close()
    assert not errors, errors
    print(f'{w}x{h} two thumbs, release, pinch, pause, album and zoom recovery passed', flush=True)


if __name__ == '__main__':
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('pwa/dist/play.html')
    with sync_playwright() as p:
        flags = ['--mute-audio', '--disable-background-networking']
        if sys.platform == 'darwin':
            flags.append('--use-angle=metal')
        with p.chromium.launch(channel='chrome', args=flags) as browser:
            for size in [(430, 932), (390, 844), (568, 320)]:
                check(browser, path.resolve().as_uri(), *size)
