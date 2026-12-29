"""Optional offline QR round-trip test with Node, Playwright, Chrome and OpenCV."""
import json
from pathlib import Path
from subprocess import check_output

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URLS = [
    'http://192.168.1.57:8765/mobile.html',
    'http://192.168.1.57:8765/pad.html#KoM52d_-1TFnS2EkeGtIsA',
    'http://192.168.111.100:18765/phone.html#room=U5d5q_9L2i17utjlC_O5tj57wxOcpn2hgPpp52R4QfU&token=Ab73xTtbi3_-1-fE0NpXlxk_P',
]
WIDTHS = (160, 180, 200, 220, 320, 440)


def main():
    uris = json.loads(check_output([
        'node', '--input-type=module', '-e',
        "import {phoneQr} from './game/phone-qr.mjs';"
        "console.log(JSON.stringify(JSON.parse(process.argv[1]).map(phoneQr)))",
        json.dumps(URLS),
    ], cwd=ROOT))
    cv2.setNumThreads(1)
    detector = cv2.QRCodeDetector()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page(viewport={'width': 600, 'height': 680})
        page.context.set_offline(True)
        module = (ROOT / 'game/phone-qr.mjs').read_text(encoding='utf-8')
        page.set_content('<img alt="QR"><script type="module">' + module + '\nwindow.makeQR=phoneQr</script>')
        page.wait_for_function('typeof window.makeQR === "function"')
        img = page.locator('img')
        for url, uri in zip(URLS, uris):
            assert uri.startswith('data:image/svg+xml')
            assert img.evaluate('async (el,url)=>{el.src=window.makeQR(url);await el.decode();return el.src}', url) == uri
            for width in WIDTHS:
                img.evaluate('(el,w)=>el.width=w', width)
                pixels = cv2.imdecode(np.frombuffer(img.screenshot(), dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
                if detector.detectAndDecode(pixels)[0] != url:
                    raise ValueError(f'Cannot read {len(url)} byte URL at {width}px')
            print(f'OK: {len(url)} byte URL at {WIDTHS}px')
        browser.close()


if __name__ == '__main__':
    main()
