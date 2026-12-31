"""Build the public, root-scoped web app from the self-contained kart edition."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import json
import re
import shutil
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'tools'))
import package as game

DEST = HERE / 'dist'
COUNTER = (HERE / 'count.js').read_text(encoding='utf-8')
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
#garageLinks #islandLink{order:1}
#garageLinks #library{order:2}
#garageLinks .home{display:grid;place-items:center;width:46px;background:#081e49e8;border-radius:14px;color:white}
.home svg{width:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}
@media(max-aspect-ratio:11/10) and (min-height:501px){
  #garageLinks{left:11px;justify-content:space-between;pointer-events:none}
  #garageLinks>*{pointer-events:auto}
  #garageLinks #islandLink{margin-right:auto}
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
    # Hook the simulation in the hosted build only. Refuse a stale insertion
    # point rather than shipping a new game with silently broken counters.
    for anchor, hook in [
        ('\n requestAnimationFrame(tick)\n', 'sampleKartStats()'),
        ('\n ridePassage(before,journey.s);rideAmbience()', 'sampleKartStats(before)'),
    ]:
        if html.count(anchor) != 1:
            raise RuntimeError('Missing or ambiguous gameplay hook: ' + hook)
        html = html.replace(anchor, '\n ' + hook + anchor)
    end = html.rindex('</script>')
    stats = (HERE / 'game-stats.js').read_text(encoding='utf-8')
    html = html[:end] + '\n' + COUNTER + '\n' + stats + '\n' + html[end:]
    return html.replace('更多方法见解压目录的 HELP.txt。', '').encode('utf-8')


def dashboard():
    # All admin and server assets stay outside the offline manifest.
    settings = Path.home() / '.config' / 'chaohuparty-kart' / 'database.json'
    config = None
    if settings.is_file():
        raw = json.loads(settings.read_text(encoding='utf-8'))
        if not (re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]+', raw['key']) and
                re.fullmatch(r'https://[a-z0-9]+\.supabase\.co', raw['url'])):
            raise ValueError('Only a Supabase URL and a publishable key may be packaged')
        config = {'url': raw['url'], 'key': raw['key']}
    for file in ('admin.html', 'vercel.json', 'api/count.mjs', 'api/summary.mjs', 'api/_store.mjs'):
        source = (HERE / file).read_text(encoding='utf-8')
        if file == 'api/_store.mjs':
            source = source.replace('null /* public-config */', json.dumps(config))
        path = DEST / file
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(source, encoding='utf-8')


def build():
    files = {name: (HERE / name).read_bytes() for name in ASSETS}
    files['app.js'] = COUNTER.encode('utf-8') + files['app.js']
    files['play.html'] = play_page()
    files['pelican.html'] = game.content('pelican.html').replace(b'href="drive.html"', b'href="/"')
    files['logo.svg'] = game.content('brand/beiyoo-ai.svg')
    files['qr.js'] = game.content('game/phone-qr.mjs')
    for name in game.CREDITS:
        files[game.DESTINATIONS.get(name, name)] = game.content(name)

    # Content hashes pin an entire release even if a deployment changes mid-download.
    assets = {'/' if name == 'index.html' else '/' + name:
              'sha256-' + b64encode(sha256(data).digest()).decode('ascii')
              for name, data in files.items()}
    worker = 'const ASSETS = ' + json.dumps(assets, indent=2) + ';\n' + (HERE / 'sw.js').read_text()
    worker = COUNTER + worker
    version = sha256(worker.encode()).hexdigest()[:16]
    files['sw.js'] = (f"const CACHE = 'kart-{version}';\n" + worker).encode()
    if DEST.exists():
        shutil.rmtree(DEST)
    for name, data in files.items():
        output = DEST / name
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(data)
    dashboard()
    print(f'Built {DEST} ({version}, {len(files)} player files plus dashboard and API)')


if __name__ == '__main__':
    build()
