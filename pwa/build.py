"""Build the public, root-scoped web app from the self-contained kart edition."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import json
import shutil
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'tools'))
import package as game

DEST = HERE / 'dist'
ASSETS = ('index.html', 'style.css', 'app.js', 'manifest.webmanifest',
          'cover.webp', 'portrait.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png')


def play_page():
    html = game.content('drive.html').decode('utf-8')

    def replace_between(start, end, replacement):
        nonlocal html
        a = html.index(start)
        b = html.index(end, a)
        html = html[:a] + replacement + html[b:]

    replace_between('</head>', '<body>', """<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#09182e">
<style>
[data-phone]{display:none!important}
#garageLinks .home{display:grid;place-items:center;width:46px;background:#081e49e8;border-radius:14px;color:white}
.home svg{width:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}
@media(max-aspect-ratio:11/10) and (min-height:501px){
  #garageLinks{left:11px;justify-content:space-between;pointer-events:none}
  #garageLinks>*{pointer-events:auto}
  #lobby #padStatus{left:64px}
}
</style>
<script>if(matchMedia('(any-pointer: coarse)').matches)document.documentElement.dataset.mobile='1'</script>
</head>
""")
    # The public server doesn't host local controller rooms. Keep those in the desktop edition.
    replace_between('<button id="garagePhone"', '<button id="library"', """<a class="home" href="/" aria-label="返回游戏首页"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 2l9 8v11h-6v-7H9v7H3Z"/></svg></a>
""")
    replace_between('<h2 id="bootHeading">', '</section>', """<h2 id="bootHeading">正在启动飞驰巢湖</h2>
<p id="bootMessage">请在浏览器中启用 JavaScript，并保持网络连接直到游戏准备完成。</p>
<a href="/">返回首页重试</a>
""")
    replace_between("document.getElementById('bootMessage').textContent=", '\n',
                    "document.getElementById('bootMessage').textContent='请检查网络，或用新版 Safari、Chrome 打开。'")
    return html.replace('更多方法见解压目录的 HELP.txt。', '').encode('utf-8')


def build():
    files = {name: (HERE / name).read_bytes() for name in ASSETS}
    files['play.html'] = play_page()
    files['logo.svg'] = game.content('brand/beiyoo-ai.svg')
    files['qr.js'] = game.content('game/phone-qr.mjs')
    for name in game.CREDITS:
        files[game.DESTINATIONS.get(name, name)] = game.content(name)

    # Content hashes pin an entire release even if a deployment changes mid-download.
    assets = {'/' if name == 'index.html' else '/' + name:
              'sha256-' + b64encode(sha256(data).digest()).decode('ascii')
              for name, data in files.items()}
    worker = 'const ASSETS = ' + json.dumps(assets, indent=2) + ';\n' + (HERE / 'sw.js').read_text()
    version = sha256(worker.encode()).hexdigest()[:16]
    files['sw.js'] = (f"const CACHE = 'kart-{version}';\n" + worker).encode()
    if DEST.exists():
        shutil.rmtree(DEST)
    for name, data in files.items():
        output = DEST / name
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(data)
    print(f'Built {DEST} ({version}, {len(files)} files, {sum(map(len, files.values())):,} bytes)')


if __name__ == '__main__':
    build()
