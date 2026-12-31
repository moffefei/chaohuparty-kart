"""Stage a standalone DevEco project outside the tracked signing templates."""
from pathlib import Path
import argparse
import shutil
import sys

SOURCE = Path(__file__).resolve().parent
MOBILE = SOURCE.parent
sys.path.insert(0, str(MOBILE.parent / 'tools'))
import package as game

# Keep local IDE configuration, signing materials and previous outputs out.
FILES = (
    'AppScope/app.json5',
    'AppScope/resources/base/element/string.json',
    'hvigor/hvigor-config.json5',
    'hvigorfile.ts',
    'oh-package.json5',
    'entry/build-profile.json5',
    'entry/hvigorfile.ts',
    'entry/oh-package.json5',
    'entry/src/main/module.json5',
    'entry/src/main/resources/base/element/color.json',
    'entry/src/main/resources/base/profile/main_pages.json',
    'entry/src/main/ets/entryability/EntryAbility.ets',
    'entry/src/main/ets/pages/Index.ets',
    'README.md',
)


def stage(out):
    root = out.resolve()
    raw = Path('entry/src/main/resources/rawfile')
    if root.exists():
        raise SystemExit('请选择全新目录，避免覆盖已有工程及本地签名。')
    if not (MOBILE / 'content/index.html').is_file():
        raise SystemExit('请先在仓库根目录运行 npm run build:mobile。')
    pending = {Path(filename): SOURCE / filename for filename in FILES}
    pending[Path('build-profile.json5')] = SOURCE / 'build-profile.template'
    pending[Path('AppScope/resources/base/media/kart.png')] = MOBILE / 'icon.png'
    for key in ('index.html', *game.CREDITS):
        name = game.DESTINATIONS.get(key, key)
        pending[raw / name] = MOBILE / 'content' / name
    for path in pending.values():
        if not path.is_file() or path.resolve() != path:
            raise SystemExit(f'缺少文件或不支持符号链接：{path}')
    root.mkdir(parents=True)
    for name, path in pending.items():
        target = root / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
    print('DevEco Studio → Open →', root)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    stage(parser.parse_args().destination)
