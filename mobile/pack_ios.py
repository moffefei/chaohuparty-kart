"""Produce the self-contained Xcode kit, excluding developer settings and keys."""
from prepare import HERE, game

FILES = (
    'install-iphone.command', 'install_iphone.py', 'icon.png',
    'ios/README.md', 'ios/App.swift', 'ios/Info.plist',
    'ios/ChaohuKart.xcodeproj/project.pbxproj',
    'ios/ChaohuKart.xcodeproj/xcshareddata/xcschemes/ChaohuKart.xcscheme',
    'ios/Assets.xcassets/Contents.json',
    'ios/Assets.xcassets/LaunchColor.colorset/Contents.json',
    'ios/Assets.xcassets/AppIcon.appiconset/Contents.json',
    'ios/Assets.xcassets/AppIcon.appiconset/icon.png',
)


def main():
    files = {name: (HERE / name).read_bytes() for name in FILES}
    if b'DEVELOPMENT_TEAM =' in files['ios/ChaohuKart.xcodeproj/project.pbxproj']:
        raise SystemExit('Package the clean Xcode template without local signing identities.')
    for key in ['index.html'] + [game.DESTINATIONS.get(name, name) for name in game.CREDITS]:
        files['content/' + key] = (HERE / 'content' / key).read_bytes()
    game.OUTPUT = HERE / 'dist'
    game.OUTPUT.mkdir(exist_ok=True)
    game.package('ChaohuKart-iPhone-Xcode', files, folder='ChaohuKart-iPhone/')


if __name__ == '__main__':
    main()
