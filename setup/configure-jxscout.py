#!/usr/bin/python3
"""Promote the verified JXScout preflight into a me-owned systemd service."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import pwd
import signal
import subprocess
import time

BASE = Path('/home/me/rig')
OLD_BROWSER = '3ce8be0900d7cbd3aad22fc3760c6dde285ed33f096499d5fa58639aa1f079a0'
NEW_BROWSER = '979acca0e94236603bbede6e706cf0e2df5c35a06870d9f9e5650a388ed377a0'
SCOPE_CONFIG = '83119795d36e4b6a6a73f1a493b6c498ae8ba7666816599d5b760b8578dec467'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    assert os.geteuid() == 0, 'Run from the existing root administration console'
    account = pwd.getpwnam('me')
    uid, gid = account.pw_uid, account.pw_gid
    browser = BASE / 'bin/rig-browser'
    source = BASE / 'setup/jxscout/rig-browser'
    unit_source = BASE / 'setup/jxscout/rig-jxscout.service'
    unit = Path('/etc/systemd/system/rig-jxscout.service')
    assert browser.is_file() and not browser.is_symlink() and digest(browser) == OLD_BROWSER
    assert source.is_file() and not source.is_symlink() and digest(source) == NEW_BROWSER
    assert not unit.exists(), 'Existing JXScout unit needs review'
    assert digest(BASE / 'data/jxscout/.jxscout-pro/settings.jsonc') == SCOPE_CONFIG
    preflight = json.loads((BASE / 'state/jxscout-start.json').read_text())
    proc = Path('/proc') / str(preflight['pid'])
    assert proc.stat().st_uid == uid
    argv = proc.joinpath('cmdline').read_bytes().decode().rstrip('\0').split('\0')
    assert argv == preflight['arguments'], 'Preflight process identity changed'
    backup = BASE / 'state/capture-before-service'
    backup.mkdir(mode=0o700)
    os.chown(backup, uid, gid)
    saved = backup / 'rig-browser'
    saved.write_bytes(browser.read_bytes())
    saved.chmod(0o600)
    os.chown(saved, uid, gid)
    browser.write_bytes(source.read_bytes())
    browser.chmod(0o750)
    os.chown(browser, uid, gid)
    unit.write_bytes(unit_source.read_bytes())
    unit.chmod(0o644)
    copy = BASE / 'config/systemd/rig-jxscout.service'
    copy.write_bytes(unit_source.read_bytes())
    copy.chmod(0o640)
    os.chown(copy, uid, gid)
    subprocess.run(['systemd-analyze', 'verify', str(unit)], check=True)
    os.kill(preflight['pid'], signal.SIGTERM)
    deadline = time.monotonic() + 10
    while proc.exists() and time.monotonic() < deadline:
        # A reaped or zombie child no longer owns its listener.
        status = proc.joinpath('stat').read_text().split(') ', 1)[1].split()[0]
        if status == 'Z':
            break
        time.sleep(0.1)
    else:
        assert not proc.exists(), 'Preflight did not stop; service was not started'
    subprocess.run(['systemctl', 'daemon-reload'], check=True)
    subprocess.run(['systemctl', 'enable', '--now', 'rig-jxscout.service'], check=True)
    record = {
        'configured_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'runtime_user': 'me', 'uid': uid, 'gid': gid,
        'browser_launcher_sha256': digest(browser),
        'unit_sha256': digest(unit), 'scope_config_sha256': SCOPE_CONFIG,
        'preflight_pid_stopped': preflight['pid'],
        'traffic_route': 'Chromium -> Caido8080 -> target; Caido plugin -> JXScout3334',
        'service_health_verified': False,
    }
    receipt = BASE / 'state/jxscout-service-installation.json'
    receipt.write_text(json.dumps(record, indent=2) + '\n')
    receipt.chmod(0o640)
    os.chown(receipt, uid, gid)
    print(json.dumps(record))


if __name__ == '__main__':
    main()
