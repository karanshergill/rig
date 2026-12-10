#!/usr/bin/env python3
"""Install the user-downloaded official JXScout archive as the rig account."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import stat
import struct
import subprocess
import tarfile

BASE = Path('/home/me/rig')
ARCHIVE = BASE / 'jxscout_pro_2.2.2_linux_amd64.tar.gz'
OBSERVED_ARCHIVE_SHA256 = 'b0ec003eaafd6a7749e861b970974943735b5021c67bd92e4ae02138345cb8f0'
APP = Path('/home/me/.jxscout-pro')
BIN = APP / 'bin/jxscout-pro-v2'
LINK = Path('/home/me/.local/bin/jxscout-pro-v2')


def main():
    assert os.geteuid() == 1001 and Path.home() == Path('/home/me'), 'Run as me'
    os.umask(0o077)
    info = ARCHIVE.lstat()
    assert stat.S_ISREG(info.st_mode) and info.st_uid == 1001
    with ARCHIVE.open('rb') as source:
        archive_sha = hashlib.file_digest(source, 'sha256').hexdigest()
    assert archive_sha == OBSERVED_ARCHIVE_SHA256, 'Archive changed after inspection'
    assert not BIN.exists() and not LINK.exists() and not LINK.is_symlink()
    for directory in [APP, APP / 'bin']:
        directory.mkdir(mode=0o700, exist_ok=True)
        entry = directory.lstat()
        assert stat.S_ISDIR(entry.st_mode) and entry.st_uid == 1001
        directory.chmod(0o700)
    with tarfile.open(ARCHIVE, 'r:gz') as package:
        selected = [m for m in package.getmembers() if m.name == 'jxscout-pro-v2']
        assert len(selected) == 1 and selected[0].isfile()
        assert 0 < selected[0].size < 100 * 1024 * 1024
        data = package.extractfile(selected[0]).read()
    assert data[:4] == b'\x7fELF' and data[4:6] == b'\x02\x01'
    assert struct.unpack_from('<H', data, 18)[0] == 62, 'Expected x86_64 ELF'
    with BIN.open('xb') as target:
        target.write(data)
    BIN.chmod(0o700)
    LINK.symlink_to(BIN)
    env = {'HOME': '/home/me', 'USER': 'me', 'LOGNAME': 'me',
           'PATH': '/home/me/.local/bin:/usr/local/bin:/usr/bin:/bin', 'LANG': 'C.UTF-8'}
    result = subprocess.run([str(BIN), '--help'], cwd=BASE, env=env,
        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        text=True, timeout=20)
    output = BASE / 'setup/jxscout'
    output.mkdir(mode=0o750, exist_ok=True)
    help_text = result.stdout + result.stderr
    (output / 'help.txt').write_text(help_text)
    record = {
        'project': 'rig', 'user': 'me', 'uid': 1001,
        'installed_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'stage': 'binary_installed',
        'source': 'User downloaded the Linux archive from the official JXScout page in the VPS browser',
        'expected_version': '2.2.2', 'archive_path': str(ARCHIVE),
        'archive_bytes': info.st_size, 'archive_sha256': archive_sha,
        'checksum_basis': 'local installation receipt; archive unchanged since inspection',
        'upstream_checksum_verified': False, 'binary_path': str(BIN),
        'binary_bytes': len(data), 'binary_sha256': hashlib.sha256(data).hexdigest(),
        'executable_link': str(LINK), 'help_exit': result.returncode,
        'license_activation_verified': False,
    }
    (BASE / 'state/jxscout-installation.json').write_text(json.dumps(record, indent=2) + '\n')
    print('RIG_JX_ARCHIVE_INSTALLED ' + json.dumps(record), flush=True)
    print('RIG_JX_HELP_BEGIN\n' + help_text + '\nRIG_JX_HELP_END', flush=True)


if __name__ == '__main__':
    main()
