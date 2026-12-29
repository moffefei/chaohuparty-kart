"""Run with python3 -B tools/check-pad-orientation.py (Playwright and Chrome)."""
from contextlib import ExitStack
from pathlib import Path
import sys
import tempfile
import threading
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import phone


def check(page, room, out):
    session = page.context.new_cdp_session(page)
    seat = room.seats[1]
    hint = page.locator('#rotateHint')
    proceed = page.locator('#portraitContinue')

    def expect_input(x=0, throttle=0, brake=0, buttons=()):
        # Require a fresh packet. A disconnected pad also looks neutral after 300 ms.
        start = seat.seq
        wanted = x, throttle, brake, list(buttons)
        deadline = time.monotonic() + 2
        while time.monotonic() < deadline:
            pads = room.api('/api/state', {})[1]['pads']
            assert len(pads) == 1 and room.seats.get(1) is seat, 'Seat changed during rotation'
            pad = pads[0]
            values = tuple(pad[k] for k in ('x', 'throttle', 'brake', 'buttons'))
            if pad['seq'] > start and values == wanted:
                return
            page.wait_for_timeout(15)
        raise AssertionError((wanted, pad))

    def touch(*names, action=None):
        points = []
        for i, name in enumerate(names):
            r = page.locator('#' + name).bounding_box()
            points.append(dict(id=i, x=r['x'] + r['width']/2, y=r['y'] + r['height']/2))
        session.send('Input.dispatchTouchEvent', dict(
            type=action or ('touchStart' if names else 'touchEnd'), touchPoints=points))

    def rotate(w, h):
        size = dict(width=w, height=h)
        if page.viewport_size != size:
            page.set_viewport_size(size)
        hint.wait_for(state='visible' if w < h else 'hidden')
        page.locator('#portraitContinue' if w < h else '#throttle').wait_for()
        expect_input()
        # Let Chrome repaint the mobile viewport before capturing it.
        page.wait_for_timeout(250)
        page.screenshot(path=out / f'{w}x{h}.png')
        assert page.locator('#phoneSeat').inner_text() == '手柄 1'
        if w > h:
            for key in ('left', 'right', 'throttle', 'brake', 'boost', 'fire', 'pause'):
                r = page.locator('#' + key).bounding_box()
                assert r and min(r['width'], r['height']) >= 44, (key, r)
                assert 0 <= r['y'] <= h - r['height'] + 1, (key, r)
                left, right = 0, w
                if key in ('left', 'right'):
                    right = w/2
                elif key != 'pause':
                    left = w/2
                assert left <= r['x'] <= right - r['width'] + 1, (key, r)

    rotate(390, 844)
    rotate(844, 390)
    touch('left', 'throttle', 'fire')
    expect_input(-1, throttle=1, buttons=(2, 14))
    page.screenshot(path=out / 'multitouch.png')
    rotate(320, 568)  # Rotation must release every input before touchEnd.
    touch()
    proceed.tap()
    hint.wait_for(state='hidden')
    page.locator('#right').focus()
    page.keyboard.down('Space')
    expect_input(1, buttons=(15,))
    page.keyboard.up('Space')
    expect_input()
    page.screenshot(path=out / 'portrait-play.png')
    rotate(568, 320)
    touch('right', 'brake', 'boost')
    expect_input(1, brake=1, buttons=(0, 15))
    touch()
    expect_input()
    touch('pause')
    expect_input(buttons=(9,))
    touch()
    expect_input()
    rotate(667, 375)
    touch('left', 'throttle')
    expect_input(-1, throttle=1, buttons=(14,))
    touch('right', 'throttle', action='touchMove')
    expect_input(1, throttle=1, buttons=(15,))
    page.screenshot(path=out / 'swipe.png')
    touch(action='touchCancel')
    expect_input()
    rotate(768, 1024)
    rotate(1440, 900)


def main():
    out = Path(tempfile.mkdtemp(prefix='chaohu-pad-orientation-'))
    print('Screenshots', out, flush=True)
    host, _ = phone.listen('127.0.0.1', 0)
    with host, sync_playwright() as pw, ExitStack() as cleanup:
        threading.Thread(target=host.serve_forever, daemon=True).start()
        cleanup.callback(host.shutdown)
        browser = pw.chromium.launch(channel='chrome')
        cleanup.callback(browser.close)
        page = browser.new_page(viewport=dict(width=390, height=844), is_mobile=True,
                                has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(host.origin + '/pad.html#' + host.room.code)
        try:
            page.locator('#phoneSeat').wait_for()
            check(page, host.room, out)
            assert not errors, errors
        except Exception:
            page.screenshot(path=out / 'failure.png')
            raise
    print('PASS orientation, layout, same seat, multitouch, swipe, cancel, keyboard and pause')


if __name__ == '__main__':
    main()
