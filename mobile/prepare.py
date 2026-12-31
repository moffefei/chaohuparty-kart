"""Stage the same standalone, touch-first game for all three native targets."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
import package as game


def native_page():
    html = game.mobile_page(game.content('drive.html')).decode('utf-8')
    # These single-page native shells only serve index.html.
    html = html.replace('<a id="islandLink" href="pelican.html#garage">鹈鹕闯关</a>', '')
    # Keep the normal browser troubleshooting instructions out of the app.
    start = html.index('<h2 id="bootHeading">')
    end = html.index('</section>', start)
    html = html[:start] + """<h2 id="bootHeading">正在启动飞驰巢湖</h2>
<p id="bootMessage">正在读取本机游戏资源。</p>
<p>若仍然无法启动，请关闭其他应用，检查系统更新后重试。</p>
<a href="" onclick="location.reload();return false">重新加载</a>
""" + html[end:]
    start = html.index('<p class="mobileHelp">', html.index('<dialog id="webglHelp"'))
    end = html.index('<button', start)
    html = html[:start] + """<p>设备暂时无法使用 WebGL 2。请关闭其他应用或更新系统后重试。你仍然可以阅读年鉴和已解锁的卡牌。</p>
""" + html[end:]
    start = html.index("document.getElementById('bootMessage').textContent=")
    end = html.index('\n', start)
    html = html[:start] + "document.getElementById('bootMessage').textContent='本机资源加载较慢，可以稍后重试。'" + html[end:]
    head, closing, tail = html.rpartition('</script>')
    if not closing or 'function freeze()' not in head:
        raise ValueError('Game entry point changed. Recheck the native lifecycle hooks.')
    bridge = (HERE / 'lifecycle.mjs').read_text(encoding='utf-8')
    return (head + '\n' + bridge + '\n' + closing + tail).encode('utf-8')


def prepare():
    dest = HERE / 'content'
    data = {game.DESTINATIONS.get(key, key): game.content(key) for key in game.CREDITS}
    data['index.html'] = native_page()
    for key, body in data.items():
        output = dest / key
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(body)
    print('Prepared', dest, len(data['index.html']), 'bytes')


if __name__ == '__main__':
    prepare()
