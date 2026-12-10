#!/usr/bin/env python3
"""Install the licensed official JXScout CLI as me without exposing its key."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tarfile
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = Path('/home/me/rig')
HOME = Path('/home/me')
KEY = BASE / 'jxscout.key'
APP = HOME / '.jxscout-pro'
BIN = APP / 'bin/jxscout-pro-v2'
LINK = HOME / '.local/bin/jxscout-pro-v2'
STATE = BASE / 'state/jxscout-installation.json'
SOURCE = 'https://github.com/francisconeves97/jxscout-caido/blob/66b92d35c65452b359ac6a423b77849526538d80/packages/backend/src/download.ts'
RESOLVER = 'https://jxscout.app/api/v2/download'
stage = 'preflight'
secret = ''


class SafeFailure(Exception):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def private_directory(p):
    p.mkdir(parents=True, exist_ok=True, mode=0o700)
    s = p.lstat()
    if not stat.S_ISDIR(s.st_mode) or s.st_uid != os.geteuid():
        raise SafeFailure('Unexpected directory owner or type')
    p.chmod(0o700)


def save_record(record):
    tmp = STATE.with_suffix('.json.tmp')
    with tmp.open('x', encoding='utf-8') as f:
        json.dump(record, f, indent=2)
        f.write('\n')
    tmp.chmod(0o600)
    os.replace(tmp, STATE)


def main():
    global stage, secret
    if os.geteuid() != 1001 or Path.home() != HOME:
        raise SafeFailure('Run this installation as me with HOME=/home/me')
    os.umask(0o077)
    if BIN.exists() or LINK.exists() or LINK.is_symlink():
        raise SafeFailure('An installation already exists; inspect before replacing')
    fd = os.open(KEY, os.O_RDONLY | os.O_NOFOLLOW)
    try:
        s = os.fstat(fd)
        if not stat.S_ISREG(s.st_mode) or s.st_uid != os.geteuid() or not 0 < s.st_size <= 8192:
            raise SafeFailure('Key file ownership, type or size is unexpected')
        os.fchmod(fd, 0o600)
        secret = os.read(fd, 8193).decode('utf-8').strip()
    finally:
        os.close(fd)
    if not secret or any(c.isspace() for c in secret) or len(secret) > 4096:
        raise SafeFailure('Expected one license key in the supplied file')
    private_directory(APP)
    private_directory(APP / 'bin')
    license_path = APP / '.license'
    previous = None
    if license_path.exists():
        s = license_path.lstat()
        if not stat.S_ISREG(s.st_mode) or s.st_uid != os.geteuid():
            raise SafeFailure('Existing license file ownership or type is unexpected')
        previous = json.loads(license_path.read_text())
        if previous.get('license_key') != secret:
            raise SafeFailure('A different license is already configured; it was not replaced')

    # No proxy environment or redirects may expose the license-bearing URL.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    stage = 'license_download_resolution'

    def resolve(version):
        query = urllib.parse.urlencode({'type': 'linux-amd64', 'version': version, 'licenseKey': secret})
        with opener.open(urllib.request.Request(RESOLVER + '?' + query,
                headers={'User-Agent': 'rig-setup/1.0'}), timeout=30) as response:
            return json.loads(response.read(262144))

    resolved = resolve('latest')
    version = resolved.get('version', '')
    match = re.fullmatch(r'(\d+)\.(\d+)\.(\d+)([-+][A-Za-z0-9.-]+)?', version)
    if not match:
        raise SafeFailure('Unrecognized version from official download resolver')
    if tuple(map(int, match.groups()[:3])) < (2, 1, 2):
        resolved = resolve('2.1.2')
        version = resolved.get('version', '')
        if version != '2.1.2':
            raise SafeFailure('Resolver did not supply the minimum native integration version')
    url = resolved.get('downloadUrl', '')
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password:
        raise SafeFailure('Official resolver returned an unexpected download URL')
    receipt = {
        'project': 'rig', 'user': 'me', 'uid': os.geteuid(),
        'source': SOURCE, 'resolver_origin': RESOLVER,
        'version_from_resolver': version, 'download_host': parsed.hostname,
        'key_source_path': str(KEY), 'key_source_mode': '0600',
        'license_value_recorded': False,
    }
    stage = 'archive_download'
    cache = HOME / '.cache/rig/jxscout'
    private_directory(cache)
    archive = cache / ('jxscout-pro-v2-' + version + '-linux-amd64.tar.gz')
    if archive.exists():
        raise SafeFailure('Download archive already exists; inspect before retrying')
    started = time.monotonic()
    digest = hashlib.sha256()
    count = 0
    with opener.open(urllib.request.Request(url, headers={'User-Agent': 'rig-setup/1.0'}), timeout=30) as response, archive.open('xb') as out:
        while True:
            block = response.read(1024 * 1024)
            if not block:
                break
            count += len(block)
            if count > 300 * 1024 * 1024 or time.monotonic() - started > 600:
                raise SafeFailure('Download size or duration exceeded the installation bound')
            digest.update(block)
            out.write(block)
    archive_hash = digest.hexdigest()
    published = resolved.get('sha256')
    if published is not None:
        if not isinstance(published, str) or not re.fullmatch('[0-9a-fA-F]{64}', published):
            raise SafeFailure('Unexpected checksum field in resolver response')
        if published.lower() != archive_hash:
            raise SafeFailure('Archive checksum differs from resolver metadata')
    receipt.update(archive_bytes=count, archive_sha256=archive_hash,
        upstream_checksum_verified=published is not None,
        checksum_basis='official resolver metadata' if published is not None else 'local installation receipt only')

    stage = 'binary_installation'
    with tarfile.open(archive, 'r:*') as package:
        candidates = [m for m in package.getmembers() if m.isfile()
            and Path(m.name).name == 'jxscout-pro-v2'
            and len(Path(m.name).parts) <= 2 and '..' not in Path(m.name).parts
            and not Path(m.name).is_absolute()]
        if len(candidates) != 1 or not 0 < candidates[0].size < 600 * 1024 * 1024:
            raise SafeFailure('Unexpected official archive layout')
        source = package.extractfile(candidates[0])
        if source is None:
            raise SafeFailure('Binary entry could not be read')
        binary_data = source.read()
        if not binary_data.startswith(b'\x7fELF'):
            raise SafeFailure('Downloaded executable is not an ELF binary')
        with BIN.open('xb') as out:
            out.write(binary_data)
        BIN.chmod(0o700)
    LINK.parent.mkdir(parents=True, exist_ok=True)
    LINK.symlink_to(BIN)
    payload = {'license_key': secret, 'machine_fingerprint':
        previous.get('machine_fingerprint') if previous else None}
    temp_license = APP / '.license.rig-tmp'
    with temp_license.open('x', encoding='utf-8') as out:
        json.dump(payload, out)
    temp_license.chmod(0o600)
    os.replace(temp_license, license_path)
    receipt.update(binary_path=str(BIN), executable_link=str(LINK),
        binary_sha256=hashlib.sha256(binary_data).hexdigest(),
        native_license_path=str(license_path), native_license_mode='0600')
    stage = 'native_help'
    env = {'HOME': str(HOME), 'USER': 'me', 'LOGNAME': 'me',
           'PATH': '/home/me/.local/bin:/usr/local/bin:/usr/bin:/bin', 'LANG': 'C.UTF-8'}
    help_run = subprocess.run([str(BIN), '--help'], env=env, cwd=BASE,
        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        text=True, timeout=20)
    help_text = (help_run.stdout + help_run.stderr).replace(secret, '[redacted]')
    output = BASE / 'setup/jxscout'
    output.mkdir(parents=True, exist_ok=True, mode=0o750)
    (output / 'help.txt').write_text(help_text)
    receipt.update(stage='binary_installed', native_help_exit=help_run.returncode,
        native_help_path=str(output / 'help.txt'),
        installed_at=datetime.datetime.now(datetime.timezone.utc).isoformat())
    save_record(receipt)
    print('RIG_JX_INSTALL ' + json.dumps(receipt), flush=True)
    print('RIG_JX_HELP_BEGIN\n' + help_text + '\nRIG_JX_HELP_END', flush=True)


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        report = {'ok': False, 'stage': stage, 'error_type': type(error).__name__}
        if isinstance(error, SafeFailure):
            report['message'] = str(error)
        if isinstance(error, urllib.error.HTTPError):
            report['http_status'] = error.code
        print('RIG_JX_INSTALL_FAILED ' + json.dumps(report), flush=True)
        sys.exit(1)
