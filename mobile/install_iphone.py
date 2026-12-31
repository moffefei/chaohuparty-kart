"""Sign the packaged game with the owner's Xcode account and install on one iPhone."""
import argparse
import json
from pathlib import Path
import plistlib
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT / 'ios/ChaohuKart.xcodeproj'


def connected():
    # Only physical phones already paired with this Mac are candidates.
    data = subprocess.check_output(['xcrun', 'devicectl', 'list', 'devices', '--quiet', '--json-output', '-'])
    for dev in json.loads(data)['result']['devices']:
        props = dev.get('properties', {})
        hw = props.get('hardware') or dev.get('hardwareProperties', {})
        link = props.get('connection') or dev.get('connectionProperties', {})
        if (hw.get('reality') == 'simulated' or link.get('transportType') == 'sameMachine'
                or dev.get('hardwareProperties', {}).get('reality') == 'simulated'):
            continue
        if hw.get('deviceType') == 'iPhone' and link.get('pairingState') == 'paired' and hw.get('udid'):
            yield hw['udid']


def signing_teams():
    selected = set(re.findall(r'\bDEVELOPMENT_TEAM = "?([A-Z0-9]{10})"?;',
                              (PROJECT / 'project.pbxproj').read_text(encoding='utf-8')))
    if selected:
        return sorted(selected)
    data = subprocess.run(['defaults', 'export', 'com.apple.dt.Xcode', '-'], capture_output=True)
    if data.returncode:
        return []
    known = plistlib.loads(data.stdout).get('IDEProvisioningTeamByIdentifier', {})
    return [key for key in known if re.fullmatch(r'[A-Z0-9]{10}', key)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--team', help='Xcode Team ID')
    parser.add_argument('--device', help='Paired physical iPhone UDID')
    parser.add_argument('--check', action='store_true', help='Check prerequisites without signing or installing')
    args = parser.parse_args()
    if not (ROOT / 'content/index.html').is_file() or not PROJECT.is_dir():
        raise SystemExit('缺少离线资源或工程。请完整解压，源码版请在项目根目录运行 npm run build:mobile。')
    phones = list(connected())
    teams = signing_teams()
    print(f'已配对 iPhone {len(phones)} 部，找到签名团队 {len(teams)} 个。', flush=True)
    if args.check:
        return
    device = args.device or (phones[0] if len(phones) == 1 else None)
    if device not in phones:
        raise SystemExit('请连接、解锁并信任这台 Mac。多部 iPhone 请用 --device 指定目标设备的 UDID。')
    team = args.team or (teams[0] if len(teams) == 1 else None)
    if not team or not re.fullmatch(r'[A-Z0-9]{10}', team):
        raise SystemExit('请先登录 Xcode → Settings → Accounts，再到工程 Signing & Capabilities 选择自己的 Team。也可以用 --team 指定团队 ID。')
    with tempfile.TemporaryDirectory(prefix='chaohu-iphone-') as dest:
        subprocess.run(['xcodebuild', '-quiet', '-project', PROJECT, '-scheme', 'ChaohuKart',
                        '-configuration', 'Release', '-destination', 'id=' + device,
                        '-derivedDataPath', dest, '-allowProvisioningUpdates',
                        '-allowProvisioningDeviceRegistration', 'DEVELOPMENT_TEAM=' + team,
                        'CODE_SIGN_STYLE=Automatic', 'build'], check=True)
        app = Path(dest) / 'Build/Products/Release-iphoneos/ChaohuKart.app'
        if not (app / 'embedded.mobileprovision').is_file():
            raise SystemExit('未找到真机签名描述文件，已停止安装。')
        subprocess.run(['codesign', '--verify', '--strict', app], check=True)
        subprocess.run(['xcrun', 'devicectl', 'device', 'install', 'app', '--device', device, app], check=True)
        print('已安装「飞驰巢湖」。请在 iPhone 桌面上打开。')


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as error:
        raise SystemExit(f'执行 {error.cmd[0]} 失败，请检查上面的签名和设备信息。') from None
