#!/usr/bin/env python3
"""Install the reviewed rig runtime; never starts a model, browser, or service.

Run as root via systemd (the entire installer re-execs as me), or as me.
Use --plan for a read-only plan. All package work uses the official npm registry.
Pi mechanics: pi install npm:<name>@<version> --local --approve.
Sources reviewed:
https://github.com/earendil-works/pi/blob/5c7fe15897f58a53c946edfedf0832c6d9ff884f/packages/coding-agent/docs/packages.md
https://github.com/earendil-works/pi/blob/5c7fe15897f58a53c946edfedf0832c6d9ff884f/packages/coding-agent/src/package-manager-cli.ts
"""
import argparse
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import pwd
import shutil
import signal
import subprocess
import sys
import tempfile
import time

USER = "me"
EXPECTED_UID, EXPECTED_GID = 1001, 1003
USER_HOME = Path("/home/me")
BASE = USER_HOME / "rig"
PREFIX = USER_HOME / ".local"
PI_DIR = BASE / ".pi"
PI_NPM = PI_DIR / "npm"
STATE_DIR = BASE / "state"
STATUS = STATE_DIR / "bootstrap-runtime.json"
MANIFEST = STATE_DIR / "runtime-manifest.json"
NODE = "/usr/local/bin/node"
NPM = "/usr/local/bin/npm"
REGISTRY = "https://registry.npmjs.org/"
MARKER = "rig-runtime-bootstrap-v1"
TOTAL_SECONDS = 1800
PINS = [
    {"name": "@earendil-works/pi-coding-agent", "version": "1.7.0", "kind": "global", "bin": "pi"},
    {"name": "chrome-devtools-mcp", "version": "1.14.0", "kind": "global", "bin": "chrome-devtools-mcp"},
    {"name": "@tintinweb/pi-subagents", "version": "0.26.3", "kind": "pi"},
    {"name": "pi-mcp-adapter", "version": "7.0.1", "kind": "pi"},
    {"name": "context-mode", "version": "2.2.4", "kind": "pi"},
]
# Written only when the project settings file is absent. It starts no servers.
INITIAL_PROJECT_SETTINGS = {
    "extensions": ["-builtin:mcp"],
    "defaultTools": ["+codemode"],
}
SETTINGS = PI_DIR / "settings.json"
SEMVER_CHECK = r"""
const fs = require("node:fs");
const semver = require(process.argv[1]);
const input = JSON.parse(fs.readFileSync(0, "utf8"));
const host = input.packages.find(p => p.name === "@earendil-works/pi-coding-agent");
const supplied = {...(host.dependencies || {}), [host.name]: host.version};
for (const p of input.packages) {
  for (const key of ["node", "npm"]) {
    const range = (p.engines || {})[key];
    if (range !== undefined &&
        (typeof range !== "string" || !semver.validRange(range) ||
         !semver.satisfies(input[key], range, {includePrerelease: true}))) {
      throw new Error(p.name + " requires " + key + " " + range + ", found " + input[key]);
    }
  }
  for (const [name, range] of Object.entries(p.peerDependencies || {})) {
    if (name.startsWith("@earendil-works/pi-") || name === "typebox") {
      if (!semver.valid(supplied[name]) || !semver.satisfies(supplied[name], range)) {
        throw new Error(p.name + " has incompatible host peer " + name + " " + range);
      }
    }
  }
}
console.log(JSON.stringify({engines: "pass", pi_host_peers: "pass"}));
"""


def stamp():
    return dt.datetime.now(dt.timezone.utc).isoformat()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def user_environment():
    # A clean environment neither forwards root credentials nor edits .npmrc.
    return {
        "HOME": str(USER_HOME), "USER": USER, "LOGNAME": USER, "SHELL": "/bin/bash",
        "PATH": f"{PREFIX}/bin:/usr/local/bin:/usr/bin:/bin",
        "LANG": "C.UTF-8", "TERM": "dumb", "CI": "1", "NO_COLOR": "1",
        "PYTHONUNBUFFERED": "1", "PI_OFFLINE": "1",
        "PI_CODING_AGENT_DIR": str(USER_HOME / ".pi" / "agent"),
        "NPM_CONFIG_PREFIX": str(PREFIX),
        "NPM_CONFIG_CACHE": str(USER_HOME / ".cache" / "npm"),
        "NPM_CONFIG_REGISTRY": REGISTRY,
        "NPM_CONFIG_USERCONFIG": "/dev/null", "NPM_CONFIG_GLOBALCONFIG": "/dev/null",
        "NPM_CONFIG_ENGINE_STRICT": "true", "NPM_CONFIG_SAVE_EXACT": "true",
        "NPM_CONFIG_AUDIT": "false", "NPM_CONFIG_FUND": "false",
        "NPM_CONFIG_FETCH_RETRIES": "1", "NPM_CONFIG_FETCH_TIMEOUT": "60000",
        "PUPPETEER_SKIP_DOWNLOAD": "true",
    }


def require_plain_dir(path, create=False):
    if path.is_symlink():
        raise RuntimeError(f"Refusing symlink directory: {path}")
    if create:
        path.mkdir(parents=True, exist_ok=True)
    if not path.is_dir() or path.resolve() != path:
        raise RuntimeError(f"Expected a real directory: {path}")
    if path.stat().st_uid != EXPECTED_UID:
        raise RuntimeError(f"Directory is not owned by {USER}: {path}")


def atomic_json(path, data):
    if path.is_symlink():
        raise RuntimeError(f"Refusing symlink file: {path}")
    fd, temporary = tempfile.mkstemp(prefix=path.name + ".", dir=path.parent)
    try:
        with os.fdopen(fd, "w") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def package_path(pin):
    root = PREFIX / "lib" / "node_modules" if pin["kind"] == "global" else PI_NPM / "node_modules"
    return root.joinpath(*pin["name"].split("/"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", action="store_true")
    args = parser.parse_args()
    if args.plan:
        print(json.dumps({
            "user": USER, "workspace": str(BASE), "npm_prefix": str(PREFIX),
            "packages": PINS, "new_project_settings": INITIAL_PROJECT_SETTINGS,
            "maximum_seconds": TOTAL_SECONDS,
            "runs_models": False, "starts_services": False, "starts_mcp_servers": False,
        }, indent=2))
        return

    account = pwd.getpwnam(USER)
    if (account.pw_uid, account.pw_gid, account.pw_dir) != (
        EXPECTED_UID, EXPECTED_GID, str(USER_HOME)
    ):
        raise RuntimeError("User me does not match the reviewed UID/GID/home")
    if os.geteuid() == 0:
        # Pass the reviewed source on stdin so a root-only transfer path is fine.
        # No package tree, cache, config, or status file is written as root.
        source = Path(__file__).read_text()
        environment = user_environment()
        environment["RIG_BOOTSTRAP_SCRIPT_SHA256"] = hashlib.sha256(source.encode()).hexdigest()
        runuser = shutil.which("runuser")
        if not runuser:
            raise RuntimeError("runuser is required")
        subprocess.run(
            [runuser, "-u", USER, "--", "/usr/bin/env", "-i",
             *[f"{k}={v}" for k, v in environment.items()], "/usr/bin/python3", "-"],
            input=source, text=True, check=True, cwd=BASE, timeout=TOTAL_SECONDS + 60,
        )
        return
    if (os.geteuid(), os.getegid()) != (EXPECTED_UID, EXPECTED_GID):
        raise RuntimeError("Run this script as root or the reviewed me account")

    os.umask(0o022)
    require_plain_dir(BASE)
    require_plain_dir(STATE_DIR, create=True)
    lock_path = STATE_DIR / "bootstrap-runtime.lock"
    if lock_path.is_symlink():
        raise RuntimeError("Refusing symlink bootstrap lock")
    lock = lock_path.open("a")
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    previous = json.loads(STATUS.read_text()) if STATUS.exists() else {}
    if previous and previous.get("managed_by") != MARKER:
        raise RuntimeError(f"Refusing to replace an unrelated status file: {STATUS}")
    if MANIFEST.exists():
        if MANIFEST.is_symlink() or json.loads(MANIFEST.read_text()).get("managed_by") != MARKER:
            raise RuntimeError(f"Refusing to replace an unrelated manifest: {MANIFEST}")
    run_id = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%S.%fZ")
    log_dir = BASE / "logs" / "bootstrap-runtime" / run_id
    require_plain_dir(log_dir, create=True)
    state = {
        "managed_by": MARKER, "run_id": run_id, "started_at": stamp(),
        "user": USER, "uid": os.geteuid(), "gid": os.getegid(),
        "workspace": str(BASE), "log_dir": str(log_dir),
        "script_sha256": os.environ.get("RIG_BOOTSTRAP_SCRIPT_SHA256"),
        "managed_settings_sha256": previous.get("managed_settings_sha256"),
        "completed": [],
    }
    started = time.monotonic()
    command_number = 0
    environment = user_environment()
    # npm rejects loading the same file as both its user and global config.
    # Use a distinct empty generated global config, retaining /dev/null for user config.
    empty_global_config = log_dir / "npm-global-empty.conf"
    empty_global_config.open("x").close()
    environment["NPM_CONFIG_GLOBALCONFIG"] = str(empty_global_config)
    global_settings = USER_HOME / ".pi" / "agent" / "settings.json"
    global_settings_before = digest(global_settings)

    def save(stage, **extra):
        state.update(stage=stage, updated_at=stamp(), **extra)
        atomic_json(STATUS, state)
        print(json.dumps({"stage": stage, "updated_at": state["updated_at"], **extra}), flush=True)

    def run(label, command, timeout=120, capture=False, stdin=None):
        nonlocal command_number
        remaining = TOTAL_SECONDS - (time.monotonic() - started)
        if remaining <= 0:
            raise TimeoutError("Bootstrap total time budget expired")
        command_number += 1
        log_path = log_dir / f"{command_number:02d}-{label}.log"
        save(label, current_command=command, current_log=str(log_path))
        with log_path.open("xb") as log:
            proc = subprocess.Popen(
                command, cwd=BASE, env=environment, stdin=subprocess.PIPE if stdin else subprocess.DEVNULL,
                stdout=subprocess.PIPE if capture else log, stderr=log, start_new_session=True,
            )
            try:
                output, _ = proc.communicate(stdin, timeout=min(timeout, remaining))
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGTERM)
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    os.killpg(proc.pid, signal.SIGKILL)
                    proc.wait(timeout=5)
                raise TimeoutError(f"{label} timed out; see {log_path}")
            if capture and output:
                log.write(output)
        if proc.returncode:
            raise RuntimeError(f"{label} exited {proc.returncode}; see {log_path}")
        if capture:
            if len(output or b"") > 10_000_000:
                raise RuntimeError(f"{label} output exceeded the metadata limit")
            return (output or b"").decode("utf-8").strip()
        return ""

    def read_installed(pin):
        root = package_path(pin)
        metadata_path = root / "package.json"
        if not metadata_path.is_file():
            return None
        if root.is_symlink() or not root.resolve().is_relative_to(USER_HOME):
            raise RuntimeError(f"Unexpected package path: {root}")
        metadata = json.loads(metadata_path.read_text())
        if metadata.get("name") != pin["name"] or metadata.get("version") != pin["version"]:
            raise RuntimeError(f"Refusing to replace a different installed package at {root}")
        if metadata_path.stat().st_uid != EXPECTED_UID or root.stat().st_uid != EXPECTED_UID:
            raise RuntimeError(f"Package is not owned by {USER}: {root}")
        return metadata

    try:
        save("preflight")
        require_plain_dir(USER_HOME)
        for path in [PREFIX, PREFIX / "bin", USER_HOME / ".cache" / "npm", PI_DIR]:
            require_plain_dir(path, create=True)
        # Do not rewrite a pre-existing project config. Only resume our unchanged generated file.
        if SETTINGS.exists():
            if SETTINGS.is_symlink() or digest(SETTINGS) != state["managed_settings_sha256"]:
                raise RuntimeError(f"Preserving existing settings; review it before rerunning: {SETTINGS}")
        elif PI_NPM.exists() and not previous:
            raise RuntimeError(f"Preserving an untracked existing Pi package directory: {PI_NPM}")
        for pin in PINS:
            read_installed(pin)
            if pin["kind"] == "global":
                binary = PREFIX / "bin" / pin["bin"]
                if binary.exists() or binary.is_symlink():
                    if not binary.resolve().is_relative_to(package_path(pin).resolve()):
                        raise RuntimeError(f"Refusing to replace an unrelated binary: {binary}")

        node_version = run("node-version", [NODE, "--version"], capture=True).removeprefix("v")
        npm_version = run("npm-version", [NPM, "--version"], capture=True)
        if node_version != "24.23.0" or npm_version != "11.21.3":
            raise RuntimeError(f"Unexpected base runtime: node {node_version}, npm {npm_version}")
        npm_prefix = run("npm-prefix", [NPM, "prefix", "--global"], capture=True)
        if npm_prefix != str(PREFIX):
            raise RuntimeError(f"Unexpected npm prefix: {npm_prefix}")
        metadata = []
        for number, pin in enumerate(PINS, 1):
            spec = pin["name"] + "@" + pin["version"]
            item = json.loads(run(
                f"metadata-{number}",
                [NPM, "view", spec, "name", "version", "engines", "dist",
                 "peerDependencies", "dependencies", "pi", "bin", "--json", "--registry", REGISTRY],
                capture=True,
            ))
            if not isinstance(item, dict) or item.get("name") != pin["name"] or item.get("version") != pin["version"]:
                raise RuntimeError(f"Registry did not return the exact package/version: {spec}")
            distribution = item.get("dist", {})
            if not distribution.get("integrity") or not distribution.get("tarball", "").startswith(REGISTRY):
                raise RuntimeError(f"Missing integrity or unexpected tarball source: {spec}")
            if pin["kind"] == "pi" and not (item.get("pi", {}).get("extensions")):
                raise RuntimeError(f"Published package lacks its Pi extension entry: {spec}")
            metadata.append(item)
        npm_cli = Path(NPM).resolve()
        semver_module = npm_cli.parent.parent / "node_modules" / "semver"
        if not semver_module.is_dir():
            raise RuntimeError(f"Cannot find npm's bundled semver validator: {semver_module}")
        run("validate-engines", [NODE, "-e", SEMVER_CHECK, str(semver_module)], capture=True,
            stdin=json.dumps({"node": node_version, "npm": npm_version, "packages": metadata}).encode())
        atomic_json(log_dir / "registry-metadata.json", metadata)
        save("metadata-validated", node=node_version, npm=npm_version)

        if not SETTINGS.exists():
            atomic_json(SETTINGS, INITIAL_PROJECT_SETTINGS)
            state["managed_settings_sha256"] = digest(SETTINGS)
            save("created-project-settings")
        expected_settings = json.loads(SETTINGS.read_text())
        for number, pin in enumerate(PINS, 1):
            spec = pin["name"] + "@" + pin["version"]
            installed = read_installed(pin)
            if pin["kind"] == "global":
                if installed is None:
                    run(f"install-{number}", [
                        NPM, "install", "--global", "--prefix", str(PREFIX),
                        "--omit=dev", "--no-audit", "--no-fund", "--engine-strict",
                        "--save-exact", spec,
                    ], timeout=600)
            else:
                source = "npm:" + spec
                configured = expected_settings.get("packages", [])
                if installed is None or source not in configured:
                    run(f"install-{number}", [
                        str(PREFIX / "bin" / "pi"), "install", source, "--local", "--approve",
                    ], timeout=600)
                    current = json.loads(SETTINGS.read_text())
                    # Pi may append only the approved package; preserve every prior setting.
                    old_nonpackages = {k: v for k, v in expected_settings.items() if k != "packages"}
                    new_nonpackages = {k: v for k, v in current.items() if k != "packages"}
                    if old_nonpackages != new_nonpackages:
                        raise RuntimeError("Pi changed settings other than package declarations")
                    expected_sources = [*configured]
                    if source not in expected_sources:
                        expected_sources.append(source)
                    if current.get("packages") != expected_sources:
                        raise RuntimeError("Unexpected package declarations after pi install")
                    expected_settings = current
                    state["managed_settings_sha256"] = digest(SETTINGS)
            if read_installed(pin) is None:
                raise RuntimeError(f"Install did not produce the expected package: {spec}")
            state["completed"].append(spec)
            save(f"verified-{number}")

        pi_version = run("pi-version", [str(PREFIX / "bin" / "pi"), "--version"], capture=True)
        if pi_version != "1.7.0":
            raise RuntimeError(f"Unexpected Pi version: {pi_version}")
        run("pi-list", [str(PREFIX / "bin" / "pi"), "list", "--approve"], capture=True)
        if digest(global_settings) != global_settings_before:
            raise RuntimeError("Global Pi settings changed unexpectedly; inspect before proceeding")
        installed_records = []
        for pin, registry in zip(PINS, metadata):
            actual = read_installed(pin)
            record = {
                **pin, "path": str(package_path(pin)), "installed_version": actual["version"],
                "package_json_sha256": digest(package_path(pin) / "package.json"),
                "registry_integrity": registry["dist"]["integrity"],
                "tarball": registry["dist"]["tarball"], "engines": registry.get("engines", {}),
                "peer_dependencies": registry.get("peerDependencies", {}),
            }
            if pin.get("bin"):
                binary = PREFIX / "bin" / pin["bin"]
                if not binary.is_file() or not os.access(binary, os.X_OK):
                    raise RuntimeError(f"Missing executable: {binary}")
                record["executable"] = str(binary)
            installed_records.append(record)
        result = {
            "managed_by": MARKER, "recorded_at": stamp(), "user": USER,
            "workspace": str(BASE), "node": node_version, "npm": npm_version,
            "npm_prefix": str(PREFIX), "packages": installed_records,
            "project_settings_sha256": digest(SETTINGS),
            "pi_package_lock_sha256": digest(PI_NPM / "package-lock.json"),
            "global_settings_unchanged": True,
            "selected_session_mcp_route": "pi-mcp-adapter",
            "project_trust": "approved for install/list commands only; no persistent trust created",
            "verified": ["exact registry versions", "Node/npm engines and Pi host peer ranges",
                         "installed package manifests and me ownership", "pi version and package listing"],
            "not_verified": ["model authentication", "extension runtime loading",
                             "MCP connectivity or tool schemas", "browser ownership enforcement"],
            "log_dir": str(log_dir),
        }
        atomic_json(MANIFEST, result)
        save("complete", manifest=str(MANIFEST), current_command=None)
    except Exception as exc:
        save("failed", error=type(exc).__name__ + ": " + str(exc))
        raise
    finally:
        lock.close()


if __name__ == "__main__":
    main()

