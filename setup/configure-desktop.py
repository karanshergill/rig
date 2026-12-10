#!/usr/bin/python3
"""Apply the reviewed rig desktop configuration from a staged source directory."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import pwd
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source_directory", type=Path)
args = parser.parse_args()
assert os.geteuid() == 0, "Run as root for system service installation"
source = args.source_directory.resolve(strict=True)
assert source.is_dir()
base = Path("/home/me/rig")
home = Path("/home/me")
account = pwd.getpwnam("me")
manifest = json.loads((source / "source-manifest.json").read_text())
bootstrap = json.loads((base / "state/bootstrap-desktop.json").read_text())
assert bootstrap["stage"] == "installed" and bootstrap["installed_version"] == "2.2.1"

files = [
    "rig-desktop.service", "rig-chromium.service", "rig-desktop-session", "rig-browser",
    "rig-xfce.desktop", "rig-browser.desktop", "rig-terminal.desktop", "desktop-check.py",
    "bootstrap-desktop.py",
]
contents = {}
for name in files:
    data = (source / name).read_bytes()
    assert hashlib.sha256(data).hexdigest() == manifest["sha256"][name], name
    contents[name] = data

state = subprocess.run(["systemctl", "is-active", "rig-chromium"], text=True, capture_output=True).stdout.strip()
assert state in ("inactive", "failed", "unknown"), "The investigation browser is active; review before changing its unit"


def user_directory(directory):
    missing = []
    current = directory
    while current != home and not current.exists():
        missing.append(current)
        current = current.parent
    assert current.is_dir() and not current.is_symlink()
    for path in reversed(missing):
        path.mkdir(mode=0o750)
        os.chown(path, account.pw_uid, account.pw_gid)


def write(path, data, *, system=False, executable=False, old_sha=None):
    if not system:
        user_directory(path.parent)
    assert not path.is_symlink(), str(path)
    if path.exists() and path.read_bytes() != data:
        assert old_sha and hashlib.sha256(path.read_bytes()).hexdigest() == old_sha, "Existing file differs: " + str(path)
        backup = path.with_name(path.name + ".pre-selkies")
        if backup.exists():
            assert backup.read_bytes() == path.read_bytes(), "Existing backup differs"
        else:
            backup.write_bytes(path.read_bytes())
            os.chmod(backup, 0o644 if system else 0o640)
            if not system:
                os.chown(backup, account.pw_uid, account.pw_gid)
    temporary = path.with_name(path.name + ".rig-tmp")
    assert not temporary.exists() and not temporary.is_symlink()
    temporary.write_bytes(data)
    os.chmod(temporary, 0o644 if system else (0o750 if executable else 0o640))
    if not system:
        os.chown(temporary, account.pw_uid, account.pw_gid)
    temporary.replace(path)


for name in ("rig-desktop.service", "rig-chromium.service"):
    previous = manifest.get("previous_chromium_sha256") if name == "rig-chromium.service" else None
    write(Path("/etc/systemd/system") / name, contents[name], system=True, old_sha=previous)
    write(base / "config/systemd" / name, contents[name], old_sha=previous)
for name in ("rig-desktop-session", "rig-browser"):
    write(base / "bin" / name, contents[name], executable=True)
write(home / ".local/share/xsessions/rig-xfce.desktop", contents["rig-xfce.desktop"])
for name in ("rig-browser.desktop", "rig-terminal.desktop"):
    write(home / ".local/share/applications" / name, contents[name])
for name in files:
    destination = base / "setup/desktop" / name
    write(destination, contents[name], executable=name == "desktop-check.py")
write(base / "setup/desktop/source-manifest.json", (source / "source-manifest.json").read_bytes())
write(base / "setup/configure-desktop.py", Path(__file__).read_bytes())

# Native service and desktop-entry validation precedes activation.
subprocess.run(["systemd-analyze", "verify", "/etc/systemd/system/rig-desktop.service",
                "/etc/systemd/system/rig-chromium.service"], check=True)
subprocess.run(["desktop-file-validate", str(home / ".local/share/xsessions/rig-xfce.desktop"),
                str(home / ".local/share/applications/rig-browser.desktop"),
                str(home / ".local/share/applications/rig-terminal.desktop")], check=True)
subprocess.run(["runuser", "-u", "me", "--", "update-desktop-database", str(home / ".local/share/applications")], check=True)
subprocess.run(["systemctl", "daemon-reload"], check=True)
subprocess.run(["systemctl", "disable", "rig-chromium.service"], check=True)
subprocess.run(["systemctl", "enable", "--now", "rig-desktop.service"], check=True)
print("RIG_DESKTOP_CONFIGURED; service activation requested; runtime verification follows")
