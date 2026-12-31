"""Package the standalone desktop game and a touch-first single-page edition."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'release'
DESKTOP = (
    'drive.html', 'pelican.html', 'HELP.txt', 'Start-Windows.bat', 'Start-macOS.command', 'play.py',
    'phone.py', 'pad.html', 'Phone-Windows.bat', 'Phone-macOS.command',
)
CREDITS = (
    'THIRD_PARTY.md', 'licenses/THREE.txt', 'licenses/LOBE-ICONS.txt', 'licenses/QR.txt',
    'game/geo/credits.txt', 'game/cards99/PHOTO-CREDITS.md',
)
DESTINATIONS = {
    'game/geo/credits.txt': 'licenses/MAPS.txt',
    'game/cards99/PHOTO-CREDITS.md': 'licenses/PHOTOS.md',
}


def content(name):
    path = ROOT / name
    if not path.is_file() or path.resolve() != path:
        raise ValueError(name)
    body = path.read_bytes()
    if name == 'THIRD_PARTY.md':
        text = body.decode('utf-8')
        for src, dst in DESTINATIONS.items():
            text = text.replace('(' + src + ')', '(' + dst + ')')
        body = text.replace('(game/geo/)', '(https://gitee.com/moffe/chaohuparty/tree/kart/game/geo)').encode('utf-8')
    if name.endswith('PHOTO-CREDITS.md'):
        # The standalone game embeds all 15 photos, no adjacent images directory.
        body = re.sub(r'\[([^\]]+)\]\(photos/\d+\.jpg\)', r'\1', body.decode('utf-8')).encode('utf-8')
    return body


def package(stem, files, folder=''):
    archive = OUTPUT / (stem + '.zip')
    with ZipFile(archive, 'w') as z:
        for name, body in files.items():
            info = ZipInfo(folder + name, date_time=(2026, 12, 29, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (0o100755 if name.endswith('.command') else 0o100644) << 16
            z.writestr(info, body, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(archive) as z:
        if z.namelist() != [folder + name for name in files]:
            raise ValueError('Unexpected archive contents')
        for name, body in files.items():
            if z.read(folder + name) != body:
                raise ValueError('Archive mismatch: ' + name)
    checksum = sha256(archive.read_bytes()).hexdigest()
    (OUTPUT / (archive.name + '.sha256')).write_text(checksum + '  ' + archive.name + '\n', encoding='ascii')
    print(archive.name, archive.stat().st_size, checksum)


def mobile_page(html):
    # Keep the mode when the single file is renamed or hosted as index.html.
    root = b'<html lang="zh-CN">'
    if html.count(root) != 1:
        raise ValueError('Unexpected drive.html root element')
    return html.replace(root, b'<html lang="zh-CN" data-mobile="1">', 1)


def main():
    version = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        raise ValueError(version)
    desktop = {name: content(name) for name in DESKTOP}
    credits = {DESTINATIONS.get(name, name): content(name) for name in CREDITS}
    mobile = mobile_page(desktop['drive.html'])

    OUTPUT.mkdir(exist_ok=True)
    stem = 'ChaohuParty-' + version
    package(stem, {**desktop, **credits}, folder=stem + '/')
    (OUTPUT / 'mobile.html').write_bytes(mobile)
    adventure = desktop['pelican.html'].replace(b'href="drive.html"', b'href="index.html"')
    package('ChaohuParty-Mobile-' + version, {'index.html': mobile, 'pelican.html': adventure, **credits})


if __name__ == '__main__':
    main()
