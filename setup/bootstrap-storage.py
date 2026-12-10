"""Install verified Dolt and Caido binaries; do not start listeners or target work."""
import datetime
import hashlib
import json
import os
import pathlib
import platform
import pwd
import re
import shutil
import subprocess
import tarfile
import traceback
import urllib.request

BASE = pathlib.Path('/home/me/rig')
CACHE = pathlib.Path('/var/cache/rig')
STATE = BASE / 'state/bootstrap-storage.json'
USER = pwd.getpwnam('me')
records = {}

def owned_write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    os.chown(path.parent, USER.pw_uid, USER.pw_gid)
    path.parent.chmod(0o750)
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(value)
    os.chown(tmp, USER.pw_uid, USER.pw_gid)
    tmp.chmod(0o640)
    os.replace(tmp, path)

def save(stage, **extra):
    data = {'stage': stage, 'updated_at': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'components': records, **extra}
    owned_write(STATE, json.dumps(data, indent=2) + '\n')
    print(json.dumps(data), flush=True)

def download(url, dest):
    request = urllib.request.Request(url, headers={'User-Agent': 'rig-bootstrap/1'})
    with urllib.request.urlopen(request, timeout=120) as response, dest.open('wb') as output:
        shutil.copyfileobj(response, output)

def install_binary(name, version, url, expected, member_name=None):
    member_name = member_name or name
    save('downloading_' + name)
    archive = CACHE / (name + '-' + version + '.tar.gz')
    if not archive.exists() or hashlib.sha256(archive.read_bytes()).hexdigest() != expected:
        download(url, archive)
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    if digest != expected:
        raise RuntimeError(name + ' SHA-256 mismatch')
    directory = pathlib.Path('/opt/rig') / (name + '-' + version)
    directory.mkdir(parents=True, exist_ok=True)
    binary = directory / member_name
    with tarfile.open(archive, 'r:gz') as bundle:
        matches = [m for m in bundle.getmembers() if m.isfile() and pathlib.PurePosixPath(m.name).name == member_name]
        if len(matches) != 1:
            raise RuntimeError('Expected one ' + name + ' executable in verified archive')
        if binary.exists():
            with bundle.extractfile(matches[0]) as source, binary.open('rb') as installed:
                if hashlib.file_digest(source, 'sha256').hexdigest() != hashlib.file_digest(installed, 'sha256').hexdigest():
                    raise RuntimeError('Refusing to overwrite a different binary: ' + str(binary))
        else:
            with bundle.extractfile(matches[0]) as source, binary.open('xb') as output:
                shutil.copyfileobj(source, output)
    binary.chmod(0o755)
    link = pathlib.Path('/usr/local/bin') / member_name
    if link.exists() or link.is_symlink():
        if not link.is_symlink() or link.resolve() != binary.resolve():
            raise RuntimeError('Refusing to replace ' + str(link))
    else:
        link.symlink_to(binary)
    records[name] = {'version_pin': version, 'source': url, 'sha256': digest, 'binary': str(binary)}
    return binary

def as_me(args):
    result = subprocess.run(['runuser', '-u', 'me', '--', *map(str, args)], cwd=BASE,
                            check=True, capture_output=True, text=True, timeout=45)
    return result.stdout + result.stderr

try:
    if os.geteuid() != 0 or platform.machine() != 'x86_64':
        raise RuntimeError('Expected authorized root bootstrap on Linux x86_64')
    CACHE.mkdir(parents=True, exist_ok=True)
    dolt = install_binary('dolt', '2.7.8',
        'https://github.com/dolthub/dolt/releases/download/v2.7.8/dolt-linux-amd64.tar.gz',
        '65d157750ba0d44e88baa16c675d34cdc8489cba2e17d656fb1a671d8213469d')
    records['dolt']['version_output'] = as_me([dolt, 'version']).strip()
    owned_write(BASE / 'config/capabilities/dolt-init-help.txt', as_me([dolt, 'init', '--help']))
    save('dolt_installed')
    caido_url = 'https://caido.download/releases/v0.60.0/caido-cli-v0.60.0-linux-x86_64.tar.gz'
    sidecar = CACHE / 'caido-0.60.0.sha256'
    download(caido_url + '.sha256', sidecar)
    match = re.search(r'\b[0-9a-fA-F]{64}\b', sidecar.read_text().strip())
    if not match:
        raise RuntimeError('Official Caido SHA-256 sidecar did not contain a digest')
    caido = install_binary('caido', '0.60.0', caido_url, match.group(0).lower(), 'caido-cli')
    records['caido']['checksum_source'] = caido_url + '.sha256'
    records['caido']['version_output'] = as_me([caido, '--version']).strip()
    owned_write(BASE / 'config/capabilities/caido-help.txt', as_me([caido, '--help']))
    save('complete', listeners_started=False, database_initialized=False)
except Exception as exc:
    traceback.print_exc()
    save('failed', error=type(exc).__name__ + ': ' + str(exc))
    raise
