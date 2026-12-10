# rig desktop configuration

Installed 1 December 2026. Continuation update: 2 December 2026 (Asia/Calcutta).

Selkies 2.2.1 provides a persistent XFCE session as `me`. The web interface and stream bind only `/run/rig-desktop/selkies.sock` inside a mode-0700 directory owned by `me`. Authentication and encryption are supplied by the user's existing SSH connection. Selkies does not open a desktop TCP listener or require a second password in this configuration.

Client rendering, pointer and keyboard input are verified through the existing SSH forward. The corrected browser launcher is deployed on the VPS and runs headed Chromium visibly on the live Selkies display. The benign loopback fixture passed browser loading, Caido capture/retrieval and native JXScout JavaScript ingestion checks.

## Installation destinations

| File | Destination |
|---|---|
| `rig-desktop.service` | `/etc/systemd/system/rig-desktop.service` |
| `rig-chromium.service` | `/etc/systemd/system/rig-chromium.service` — active, disabled for automatic startup |
| `rig-desktop-session` | `/home/me/rig/bin/rig-desktop-session`, executable, owned me |
| `rig-browser` | `/home/me/rig/bin/rig-browser`, executable, owned me; corrected launcher deployed |
| `rig-xfce.desktop` | `/home/me/.local/share/xsessions/rig-xfce.desktop` |
| `rig-browser.desktop` | `/home/me/.local/share/applications/rig-browser.desktop` and optional desktop shortcut |
| `rig-terminal.desktop` | `/home/me/.local/share/applications/rig-terminal.desktop` and optional desktop shortcut |

These files assume the reviewed Selkies AppImage has been extracted at `/opt/rig/selkies-2.2.1` and `/usr/local/bin/selkies` resolves to its `AppRun`.

## Access

From the user's computer:

```sh
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:9090:/run/rig-desktop/selkies.sock me@srv2122754.hstgr.cloud
```

Then open `http://127.0.0.1:9090`. The local listener is explicitly restricted to loopback. The existing SSH configuration allows `me` to log in and use local Unix-socket forwarding. Client rendering, pointer and keyboard input have been verified through the existing forward. **rig Terminal** opens in the rig workspace as me; `whoami` provides a routine account check in a new session.

## Runtime behavior

`selkies session` creates a private runtime directory, Xvfb display, Xauthority file, audio environment and D-Bus session. The session wrapper writes only the allowlisted non-secret environment and the Xauthority pathname to `/run/rig-desktop/session.json` with mode 0600, then runs host XFCE. It removes AppImage/interposer and credential variables from the desktop environment. Systemd removes the runtime directory when the service stops.

The rig browser imports that current session record; it never assumes `DISPLAY=:0`. It verifies display access and uses a cooperative process lock. It leaves any existing Chromium profile lock untouched and refuses a relaunch while that lock exists. A stale native lock therefore needs inspection instead of automatic deletion. The deployed source also requires both Caido `127.0.0.1:8080` and JXScout `127.0.0.1:3334` to be reachable.

The deployed launcher retains the dedicated profile and loopback CDP endpoint 9222, runs Chromium visibly, and sets `--proxy-server=http://127.0.0.1:8080` with `--proxy-bypass-list=<-loopback>`. Its SHA-256 is `979acca0e94236603bbede6e706cf0e2df5c35a06870d9f9e5650a388ed377a0`. The selected route is **Chromium → Caido → target**, with **the official Caido JXScout plugin → JXScout 3334** supplying ingestion. Plugin 0.5.2 is configured in Manual mode with **Filter in scope** enabled. `rig-jxscout.service` is enabled and active as me; native health reports version 2.2.2, project `rig` and working directory `/home/me/rig/data/jxscout`.

JXScout's native `match_full_url: true` setting is applied. The canary URL was accepted, while a different path, port and scheme were rejected. Native raw HTTP file storage is disabled, and upstream flags remain unset. The browser fixture rendered `RIG_CAPTURE_20261202_OK`; Caido saved HTML request 2 and JavaScript request 3, both HTTP 200, and both requests/responses were retrieved by exact ID. The JavaScript is present in JXScout's native corpus, and native wordlist output includes fixture vocabulary. HTML corpus ingestion and independent JXScout discovery fetches through Caido have not been proven.

The temporary fixture has exited and port 18080 is closed. Its saved Caido records and JXScout corpus are retained. The final runtime check on 2 December confirmed the desktop, Caido and JXScout active and enabled as me, with Chromium active as me and disabled for automatic startup.

Both the browser system service and desktop shortcut call the same launcher. The desktop shortcut opens a terminal so prerequisite errors are visible. `rig-chromium.service` is active but disabled for automatic startup. `Restart=no` disables failure-triggered restarts. Desktop stop/restart operations propagate through `PartOf`; automatic startup at boot remains disabled. Boot-time browser/MCP readiness has not been established. The original desktop installer remains an installation-stage record and may refuse to replace an existing launcher; the deployed correction was handled separately.

## Pinned behavior checked

- Selkies [`session.py`](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/src/selkies/session.py): session descriptors, dynamic X display, runtime environment and desktop subprocess.
- Selkies [`appimage.sh`](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/scripts/ci/appimage.sh): host-first session path and automatically inherited input/webcam interposers.
- Selkies [`settings.py`](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/src/selkies/settings.py): `--framerate=30` sets the initial frame rate; it does not lock the client's selectable rate. Unix socket, WebSocket mode and dual-mode flags are supported.
- Selkies [`stream_server.py`](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/src/selkies/stream_server.py): Unix socket replaces TCP binding; disabled dual mode rejects transport switching.
- [XFCE terminal options](https://docs.xfce.org/apps/xfce4-terminal/command-line): working-directory, title, hold and command flags.

The initial desktop configuration was installed on 1 December. Native unit/desktop-file validation, process ownership, private socket permissions, web-client delivery and real H.264 video at 1920×1080 passed on the VPS. On 2 December, client rendering and pointer/keyboard input, the deployed launcher, active JXScout service, positive/negative scope checks and bounded JavaScript capture path were verified. See `rig-desktop.md` for access and service behavior, `rig-capture-baseline.md` and `state/capture-baseline.json` for the evidence and remaining limits, and `desktop-installation.json` for the initial machine-readable observations. Pi model/MCP/investigator behavior and Caido external SDK/API authentication remain pending; no external assessment target has been tested.
