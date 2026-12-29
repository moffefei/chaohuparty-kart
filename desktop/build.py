"""Build macOS Universal and Windows x64 desktop installers on a Mac."""
import hashlib
import json
import os
from pathlib import Path
import plistlib
import shutil
import struct
import subprocess
import tempfile
from zipfile import ZipFile

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
OUT = ROOT / 'release'
VERSION = json.loads((ROOT / 'package.json').read_text())['version']
NAME = 'ChaohuParty-' + VERSION
WINDOWS = NAME + '-Windows-x64-Setup.exe'
MAC = NAME + '-macOS-Universal.dmg'


def run(*args, cwd=SRC, **env):
    subprocess.run(args, cwd=cwd, env={**os.environ, **env}, check=True)


def game(dst):
    # Use the verified player pack, with launcher-specific instructions.
    dst.mkdir(parents=True)
    package = OUT / (NAME + '.zip')
    if hashlib.sha256(package.read_bytes()).hexdigest() != Path(str(package)+'.sha256').read_text().split()[0]:
        raise ValueError('Bad desktop archive checksum')
    with ZipFile(package) as z:
        for item in z.namelist():
            path = item.removeprefix(NAME+'/')
            if path not in ('drive.html', 'pad.html', 'THIRD_PARTY.md') and not path.startswith('licenses/'):
                continue
            target = dst / path
            if not target.resolve().is_relative_to(dst.resolve()):
                raise ValueError(path)
            target.parent.mkdir(exist_ok=True)
            target.write_bytes(z.read(item))
    for name in ('drive.html', 'pad.html'):
        if (dst/name).read_bytes() != (ROOT/name).read_bytes():
            raise ValueError('Run npm run pack:game before building installers')
    html = (dst/'drive.html').read_text()
    copy = {
        '电脑安装 Python 3 后，解压完整试玩包。Windows 双击 <code>Phone-Windows.bat</code>，Mac 双击 <code>Phone-macOS.command</code>。':
        '切回「飞驰巢湖」启动窗口，点「返回」，再选「手机联机」。',
        '请先完整解压文件夹，用 Chrome、Edge 或 Safari 打开游戏文件。':
        '请用 Chrome、Edge 或 Safari 打开启动窗口里显示的完整地址。',
        '如果仍然停在这里，请打开同目录的 <code>HELP.txt</code>，按说明启动本机服务。':
        '请保持「飞驰巢湖」启动窗口开启，点击「重新打开网页」。',
        '更多方法见解压目录的 HELP.txt。': '请在浏览器中启用图形加速并重启浏览器。',
        '请确认已完整解压，并用新版 Chrome 或 Edge 直接打开 drive.html。不要在压缩包或聊天窗口中预览。':
        '请保留启动窗口，在新版 Chrome 或 Edge 中打开窗口显示的完整地址。',
        '也可在电脑试玩包启动手机联机，再用手机扫码直玩。':
        '也可在电脑启动器中选择「手机联机」，再用手机扫码直玩。'
    }
    for old,new in copy.items():
        if html.count(old)!=1:
            raise ValueError('Review changed launcher copy: '+old)
        html=html.replace(old,new)
    (dst/'drive.html').write_text(html)
    (dst/'HELP.txt').write_bytes((SRC/'HELP.txt').read_text().replace('\n','\r\n').encode('utf-8-sig'))
    shutil.copyfile(OUT/'说明.txt',dst/'说明.txt')
    goroot = Path(subprocess.check_output(['go', 'env', 'GOROOT'],text=True).strip())
    shutil.copyfile(goroot/'LICENSE',dst/'licenses/GO.txt')


def icons(work):
    iconset=work/'AppIcon.iconset'
    iconset.mkdir()
    for size in (16,32,128,256,512):
        for scale in (1,2):
            name=f'icon_{size}x{size}'+('@2x' if scale==2 else '')+'.png'
            run('rsvg-convert','-w',str(size*scale),SRC/'icon.svg','-o',iconset/name)
    run('iconutil','-c','icns',iconset,'-o',work/'AppIcon.icns')
    # ICO directory followed by complete PNG entries.
    sizes=[16,24,32,48,64,128,256]
    entries=struct.pack('<HHH',0,1,len(sizes))
    images=b''
    for size in sizes:
        png=subprocess.check_output(['rsvg-convert','-w',str(size),SRC/'icon.svg'])
        entries+=struct.pack('<BBBBHHII',size%256,size%256,0,0,1,32,len(png),6+16*len(sizes)+len(images))
        images+=png
    (work/'icon.ico').write_bytes(entries+images)


def build(work):
    common=work/'content'
    game(common)
    icons(work)
    code=work/'source'
    code.mkdir()
    for src in [SRC/'go.mod',*SRC.glob('*.go')]:
        shutil.copyfile(src,code/src.name)
    run('go','test','./...',cwd=code)
    run('go','vet','./...',cwd=code)
    run('go','vet','./...',cwd=code,GOOS='windows',GOARCH='amd64',CGO_ENABLED='0')
    flags=['go','build','-buildvcs=false','-trimpath']
    win=work/'win'
    shutil.copytree(common,win)
    run('go','run','github.com/tc-hib/go-winres@v0.3.3','simply','--arch','amd64',
        '--icon',work/'icon.ico','--manifest','gui','--product-name','飞驰巢湖',
        '--original-filename','ChaohuParty.exe','--product-version',VERSION+'.0',
        '--file-version',VERSION+'.0','--file-description','飞驰巢湖 · 游戏启动器',cwd=code)
    run(*flags,'-ldflags','-s -w -H windowsgui','-o',win/'ChaohuParty.exe','.',
        cwd=code,GOOS='windows',GOARCH='amd64',CGO_ENABLED='0')
    run('makensis','-WX','-V2','-DVERSION='+VERSION,'-DPAYLOAD='+str(win),
        '-DOUTFILE='+str(work/WINDOWS),'-DICON='+str(work/'icon.ico'),'installer.nsi')
    image=work/'image'
    app=image/'飞驰巢湖.app'
    contents=app/'Contents'
    resource=contents/'Resources'
    binary=contents/'MacOS'/'ChaohuParty'
    binary.parent.mkdir(parents=True)
    shutil.copytree(common,resource)
    shutil.copyfile(work/'AppIcon.icns',resource/'AppIcon.icns')
    info=dict(CFBundleExecutable='ChaohuParty',CFBundleIdentifier='com.beiyoo.chaohuparty',
              CFBundleName='飞驰巢湖',CFBundleDisplayName='飞驰巢湖',CFBundlePackageType='APPL',
              CFBundleIconFile='AppIcon',CFBundleVersion=VERSION,CFBundleShortVersionString=VERSION,
              CFBundleDevelopmentRegion='zh_CN',CFBundleInfoDictionaryVersion='6.0',
              LSMinimumSystemVersion='13.0',NSHighResolutionCapable=True,
              NSLocalNetworkUsageDescription='在同一个 Wi-Fi 下连接手机手柄，或让手机直接打开游戏。')
    (contents/'Info.plist').write_bytes(plistlib.dumps(info))
    for arch in ('arm64','amd64'):
        run(*flags,'-ldflags','-s -w','-o',work/arch,'.',cwd=code,
            GOOS='darwin',GOARCH=arch,CGO_ENABLED='1',MACOSX_DEPLOYMENT_TARGET='13.0')
    run('lipo','-create',work/'arm64',work/'amd64','-output',binary)
    if set(subprocess.check_output(['lipo','-archs',binary],text=True).split())!={'arm64','x86_64'}:
        raise ValueError('Universal macOS binary required')
    run('codesign','--force','--sign','-','--timestamp=none',app)
    run('codesign','--verify','--strict','--all-architectures',app)
    (image/'Applications').symlink_to('/Applications',target_is_directory=True)
    shutil.copyfile(common/'HELP.txt',image/'安装说明.txt')
    run('hdiutil','create','-quiet','-srcfolder',image,'-fs','HFS+','-format','UDZO',
        '-volname','飞驰巢湖 '+VERSION,work/MAC)
    run('hdiutil','verify','-quiet',work/MAC)
    for name in (WINDOWS,MAC):
        sha=hashlib.sha256((work/name).read_bytes()).hexdigest()
        shutil.copyfile(work/name,OUT/name)
        (OUT/(name+'.sha256')).write_text(sha+'  '+name+'\n')
        print(name,(work/name).stat().st_size,sha)


if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='chaohu-installer-') as folder:
        build(Path(folder).resolve())
