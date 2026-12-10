#!/usr/bin/env python3
"""Configure the supplied existing license and start a local JXScout preflight."""
import datetime
import getpass
import json
import os
from pathlib import Path
import stat
import subprocess

BASE = Path('/home/me/rig')
APP = Path('/home/me/.jxscout-pro')


def main():
    assert os.geteuid() == 1001 and Path.home() == Path('/home/me')
    os.umask(0o077)
    license_key = getpass.getpass('Existing JXScout license key (hidden): ').strip()
    assert license_key and not any(c.isspace() for c in license_key)
    native = APP / '.license'
    fingerprint = None
    if native.exists():
        info = native.lstat()
        assert stat.S_ISREG(info.st_mode) and info.st_uid == 1001
        existing = json.loads(native.read_text())
        assert existing.get('license_key') == license_key, 'Different native license already present'
        fingerprint = existing.get('machine_fingerprint')
    source = BASE / 'jxscout.key'
    source_matches = source.read_text().strip() == license_key
    temp = APP / '.license.rig-tmp'
    with temp.open('x') as out:
        json.dump({'license_key': license_key, 'machine_fingerprint': fingerprint}, out)
    temp.chmod(0o600)
    os.replace(temp, native)
    logs = BASE / 'logs/jxscout'
    logs.mkdir(mode=0o700, exist_ok=True)
    log = logs / 'initial-start.log'
    args = ['/home/me/.local/bin/jxscout-pro-v2', '--headless',
            '--project-name', 'rig', '--working-directory', str(BASE / 'data/jxscout'),
            '--in-scope', 'http://127.0.0.1:18080/__rig_capture_20261202__/*',
            '--proxy-host', '127.0.0.1', '--proxy-port', '3334']
    env = {'HOME': '/home/me', 'USER': 'me', 'LOGNAME': 'me',
           'PATH': '/home/me/.local/bin:/usr/local/bin:/usr/bin:/bin', 'LANG': 'C.UTF-8'}
    with log.open('x') as output:
        process = subprocess.Popen(args, cwd=BASE, env=env,
            stdin=subprocess.DEVNULL, stdout=output, stderr=subprocess.STDOUT,
            start_new_session=True)
    record = {'started_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
              'uid': 1001, 'pid': process.pid, 'arguments': args,
              'license_key_recorded': False, 'source_key_file_matches_supplied_link': source_matches,
              'log_path': str(log), 'health_verified': False}
    (BASE / 'state/jxscout-start.json').write_text(json.dumps(record, indent=2) + '\n')
    print('RIG_JX_STARTED ' + json.dumps(record), flush=True)


if __name__ == '__main__':
    main()
