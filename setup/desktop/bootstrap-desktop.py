#!/usr/bin/python3
"""Install the reviewed desktop dependencies and pinned Selkies AppImage.

Host-specific installation record for /home/me/rig. Run as root. Desktop
configuration and activation are a separate stage; this script starts no GUI.
"""
import datetime
import hashlib
import json
import os
from pathlib import Path
import platform
import pwd
import shutil
import subprocess
import tempfile
import urllib.request

VERSION = "2.2.1"
COMMIT = "d6b9351421bd503ffa89bdee78e2bce758b1ffe5"
ASSET = "selkies-2.2.1-x86_64.AppImage"
URL = "https://github.com/selkies-project/selkies/releases/download/2.2.1/" + ASSET
SHA256 = "404dc07d6d0fe2de9b20646e352484cb22b636e083397ff8850907307d2f250e"
SIZE = 150645240
PACKAGES = [
    "xfce4", "xfce4-terminal", "xvfb", "xauth", "dbus-x11", "x11-utils",
    "x11-xserver-utils", "desktop-file-utils", "libnotify-bin", "libgbm1",
    "libegl1", "libpixman-1-0", "libxkbcommon0",
]
BASE = Path("/home/me/rig")
PREFIX = Path("/opt/rig") / ("selkies-" + VERSION)
ACCOUNT = pwd.getpwnam("me")
assert os.geteuid() == 0, "Run from the root setup console"
assert platform.machine() == "x86_64"
assert BASE.is_dir()
assert tuple(map(int, platform.libc_ver()[1].split(".")[:2])) >= (2, 28)

stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
LOG = BASE / "logs" / "bootstrap-desktop" / stamp
LOG.mkdir(parents=True, exist_ok=False)
STATE = BASE / "state" / "bootstrap-desktop.json"
state = {
    "stage": "started", "version": VERSION, "source_commit": COMMIT,
    "source": URL, "sha256": SHA256, "asset_bytes": SIZE,
    "prefix": str(PREFIX), "log_directory": str(LOG),
    "services_started": False,
}


def owned(path, mode=0o640):
    os.chown(path, ACCOUNT.pw_uid, ACCOUNT.pw_gid)
    os.chmod(path, mode)


def save(stage, **extra):
    state.update(stage=stage, updated_at=datetime.datetime.now(datetime.timezone.utc).isoformat(), **extra)
    temporary = STATE.with_suffix(".tmp")
    temporary.write_text(json.dumps(state, indent=2) + "\n")
    owned(temporary)
    temporary.replace(STATE)
    print("RIG_DESKTOP_STAGE", stage, flush=True)


def run(name, args, *, cwd=None, timeout=1200):
    env = dict(os.environ, DEBIAN_FRONTEND="noninteractive", LC_ALL="C")
    path = LOG / (name + ".log")
    with path.open("w") as output:
        result = subprocess.run(args, cwd=cwd, env=env, stdout=output,
                                stderr=subprocess.STDOUT, timeout=timeout)
    owned(path)
    if result.returncode:
        raise RuntimeError(name + " failed; see " + str(path))
    return path.read_text(errors="replace")


try:
    save("package-simulation")
    simulation = run("apt-simulation", ["apt-get", "-s", "--no-install-recommends", "install", *PACKAGES])
    if any(line.startswith("Remv ") for line in simulation.splitlines()):
        raise RuntimeError("Package simulation proposed removals; review required")
    save("installing-desktop-packages")
    run("apt-install", ["apt-get", "-y", "--no-remove", "--no-install-recommends", "install", *PACKAGES], timeout=1800)
    installed = run("package-versions", ["dpkg-query", "-W", "-f=${binary:Package}\t${Version}\n", *PACKAGES])
    save("desktop-packages-installed", package_versions=installed.strip().splitlines())

    cache = Path("/var/cache/rig-selkies")
    cache.mkdir(parents=True, exist_ok=True)
    cache.chmod(0o755)
    archive = cache / ASSET
    if not archive.exists():
        temporary = archive.with_suffix(".download")
        with urllib.request.urlopen(URL, timeout=60) as response, temporary.open("wb") as output:
            shutil.copyfileobj(response, output)
        temporary.replace(archive)
    if archive.stat().st_size != SIZE or hashlib.sha256(archive.read_bytes()).hexdigest() != SHA256:
        raise RuntimeError("Selkies asset integrity mismatch")
    archive.chmod(0o755)
    save("selkies-asset-verified")

    if PREFIX.exists():
        marker = PREFIX / "rig-source.json"
        if not marker.is_file() or json.loads(marker.read_text()).get("sha256") != SHA256:
            raise RuntimeError("Existing Selkies destination is not this verified installation")
    else:
        stage = Path(tempfile.mkdtemp(prefix="rig-selkies-extract-", dir="/var/tmp"))
        owned(stage, 0o700)
        # Only the verified official AppImage executes, under the runtime user.
        run("appimage-extract", ["runuser", "-u", "me", "--", str(archive), "--appimage-extract"], cwd=stage)
        extracted = stage / "squashfs-root"
        if not (extracted / "AppRun").is_file():
            raise RuntimeError("AppImage did not contain the expected entry point")
        shutil.move(str(extracted), PREFIX)
        subprocess.run(["chown", "-R", "root:root", str(PREFIX)], check=True)
        (PREFIX / "rig-source.json").write_text(json.dumps({"version": VERSION, "sha256": SHA256, "source": URL, "source_commit": COMMIT}, indent=2) + "\n")
        stage.rmdir()
    # Extraction inherits a restrictive umask. This verified public software
    # tree is root-owned but must be readable/traversable by its runtime user.
    subprocess.run(["chmod", "-R", "a+rX", str(PREFIX)], check=True)
    link = Path("/usr/local/bin/selkies")
    if link.is_symlink() and link.resolve() == (PREFIX / "AppRun").resolve():
        pass
    elif link.exists() or link.is_symlink():
        raise RuntimeError("Existing /usr/local/bin/selkies needs explicit review")
    else:
        link.symlink_to(PREFIX / "AppRun")

    # The session help path exits before creating a display or streaming service.
    help_output = run("selkies-session-help", ["runuser", "-u", "me", "--", str(link), "session", "--help"], timeout=60)
    if "Start a desktop session" not in help_output:
        raise RuntimeError("Unexpected Selkies session help output")
    metadata = list(PREFIX.glob("**/selkies-*.dist-info/METADATA"))
    versions = sorted({line[9:].strip() for path in metadata for line in path.read_text().splitlines() if line.startswith("Version: ")})
    if versions != [VERSION]:
        raise RuntimeError("Installed Selkies package metadata did not match the release")
    save("installed", installed_version=versions[0], executable=str(link), session_help_verified=True)

    manifest = BASE / "state/setup-manifest.json"
    record = json.loads(manifest.read_text())
    account_status = subprocess.check_output(["passwd", "-S", "me"], text=True).split()[1]
    record["account"]["password_status"] = account_status
    if account_status == "P":
        record["pending"] = [item for item in record["pending"] if item != "me password manual entry"]
    record["desktop"] = {"selkies_version": VERSION, "stage": "installed; configuration pending", "user": "me", "source_sha256": SHA256}
    manifest.write_text(json.dumps(record, indent=2) + "\n")
    owned(manifest)
except Exception as error:
    save("failed", error=str(error))
    raise
finally:
    for directory in (LOG, LOG.parent):
        owned(directory, 0o750)
