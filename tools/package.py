"""Create a predictable, player-only archive from explicitly listed files."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re

ROOT = Path(__file__).resolve().parents[1]
version = json.loads((ROOT/'package.json').read_text())['version']
assert re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version)
output = ROOT / 'release'
output.mkdir(exist_ok=True)
stem = 'ChaohuParty-' + version
archive = output / (stem + '.zip')
files = [
    'drive.html', 'HELP.txt', 'Start-Windows.bat', 'Start-macOS.command', 'play.py',
    'THIRD_PARTY.md', 'licenses/THREE.txt', 'licenses/LOBE-ICONS.txt',
    'game/geo/credits.txt',
    'game/cards99/PHOTO-CREDITS.md',
]
destinations = {
    'game/geo/credits.txt': 'licenses/MAPS.txt',
    'game/cards99/PHOTO-CREDITS.md': 'licenses/PHOTOS.md',
}
with ZipFile(archive, 'w') as z:
    for name in files:
        path = ROOT/name
        if not path.is_file() or path.resolve() != path:
            raise ValueError(name)
        info = ZipInfo(stem + '/' + destinations.get(name, name), date_time=(2026,12,29,0,0,0))
        info.create_system = 3
        info.external_attr = (0o100755 if name.endswith('.command') else 0o100644) << 16
        body = path.read_bytes()
        if name == 'THIRD_PARTY.md':
            text = body.decode('utf-8')
            for src, dst in destinations.items():
                text = text.replace('(' + src + ')', '(' + dst + ')')
            body = text.replace('(game/geo/)', '(https://gitee.com/moffe/chaohuparty/tree/master/game/geo)').encode('utf-8')
        if name.endswith('PHOTO-CREDITS.md'):
            # The standalone game embeds all 15 photos, no adjacent images directory.
            body = re.sub(r'\[([^\]]+)\]\(photos/\d+\.jpg\)',r'\1',body.decode('utf-8')).encode('utf-8')
        z.writestr(info, body, compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(archive) as z:
    assert z.testzip() is None
    assert z.read(stem+'/drive.html')==(ROOT/'drive.html').read_bytes()
checksum = sha256(archive.read_bytes()).hexdigest()
(output/(archive.name+'.sha256')).write_text(checksum+'  '+archive.name+'\n',encoding='ascii')
print(archive.name,archive.stat().st_size,checksum)
