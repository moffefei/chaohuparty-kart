"""Build a standalone Android APK from the staged mobile game using JDK 17."""
import argparse
import hashlib
import os
from pathlib import Path
import secrets
import shutil
import struct
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
CONTENT = HERE.parent / 'content'
KEYS = Path.home() / '.local/share/chaohuparty-kart/android'


def run(*cmd):
    subprocess.run(list(map(str, cmd)), check=True, cwd=HERE)


def create_key():
    # An incomplete keystore must never cause an update to use another signer.
    if KEYS.exists():
        if not all((KEYS / name).is_file() for name in ('kart.p12', 'password')):
            raise SystemExit(f'Restore the existing Android signing key in {KEYS}')
        return
    KEYS.mkdir(mode=0o700, parents=True)
    password = KEYS / 'password'
    old_mask = os.umask(0o077)
    try:
        with password.open('x', encoding='ascii') as out:
            out.write(secrets.token_urlsafe(36) + '\n')
        run('keytool', '-genkeypair', '-keystore', KEYS / 'kart.p12', '-storetype', 'PKCS12',
            '-storepass:file', password, '-keypass:file', password, '-alias', 'kart',
            '-keyalg', 'RSA', '-keysize', 3072, '-validity', 10950, '-noprompt',
            '-dname', 'CN=Chaohu Kart, O=BEIYOO AI')
    finally:
        os.umask(old_mask)
    print(f'Back up the private signing directory for future updates: {KEYS}')


def verify(apk):
    with apk.open('rb') as raw, zipfile.ZipFile(raw) as archive:
        for entry in archive.infolist():
            if entry.compress_type == zipfile.ZIP_STORED:
                raw.seek(entry.header_offset + 26)
                name, extra = struct.unpack('<HH', raw.read(4))
                if (entry.header_offset + 30 + name + extra) % 4:
                    raise ValueError(f'Unaligned APK resource: {entry.filename}')
        if archive.getinfo('resources.arsc').compress_type != zipfile.ZIP_STORED:
            raise ValueError('Android requires an uncompressed resource table')
        for path in CONTENT.rglob('*'):
            if path.is_file() and archive.read('assets/' + path.relative_to(CONTENT).as_posix()) != path.read_bytes():
                raise ValueError(f'APK asset mismatch: {path}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tools', type=Path, help='Directory with aapt2, android.jar, d8.jar and apksig.jar')
    parser.add_argument('--out', type=Path, default=HERE / 'out/Kart-Android.apk')
    args = parser.parse_args()
    if not (CONTENT / 'index.html').exists():
        raise SystemExit('Run npm run build:mobile first')
    if args.tools:
        tools = args.tools.resolve()
        platform = tools / 'android.jar'
        d8 = tools / 'd8.jar'
        signer = tools / 'apksig.jar'
    else:
        sdk = Path(os.environ.get('ANDROID_HOME', Path.home() / 'Library/Android/sdk')).resolve()
        tools = sdk / 'build-tools' / os.environ.get('ANDROID_BUILD_TOOLS', '35.0.0')
        platform = sdk / 'platforms/android-35/android.jar'
        d8 = tools / 'lib/d8.jar'
        signer = tools / 'lib/apksigner.jar'
    aapt = tools / ('aapt2.exe' if os.name == 'nt' else 'aapt2')
    for tool in (platform, d8, signer, aapt):
        if not tool.is_file():
            raise SystemExit(f'Missing {tool}. Set ANDROID_HOME or supply --tools.')
    out = args.out.resolve()
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        shutil.copytree(HERE / 'res', work / 'res')
        icons = work / 'res/drawable-nodpi'
        icons.mkdir()
        shutil.copyfile(HERE.parent / 'icon.png', icons / 'icon.png')
        unsigned = work / 'unsigned.apk'
        signed = work / 'signed.apk'
        run(aapt, 'compile', '--dir', work / 'res', '-o', work / 'res.zip')
        run(aapt, 'link', '-I', platform, '--manifest', 'AndroidManifest.xml',
            '-A', CONTENT, '-o', unsigned, work / 'res.zip')
        run('javac', '--release', 8, '-encoding', 'UTF-8', '-cp', platform, '-d', work, 'KartActivity.java')
        run('java', '-cp', d8, 'com.android.tools.r8.D8', '--lib', platform, '--min-api', 26,
            '--output', work, *sorted(work.rglob('*.class')))
        with zipfile.ZipFile(unsigned, 'a') as apk:
            apk.writestr(zipfile.ZipInfo('classes.dex'), (work / 'classes.dex').read_bytes(),
                         compress_type=zipfile.ZIP_DEFLATED)
        create_key()
        run('java', '-cp', signer, 'Sign.java', KEYS, unsigned, signed)
        verify(signed)
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(signed, out)
        print(out, hashlib.sha256(out.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()
