# rig — default desktop and access guide

Initial verification: 1 December 2026. Continuation update: 2 December 2026 (Asia/Calcutta). Host: `srv2122754.hstgr.cloud`. Runtime account: **me**. Workspace: **`/home/me/rig`**.

**Selkies 2.2.1 and XFCE 4.20.1 are installed, and `rig-desktop.service` is enabled and running as me.** The server delivered actual H.264 video at 1920×1080 through its private Unix socket. Client rendering, pointer and keyboard input are verified through the existing SSH forward. Headed Chromium is visible on the live desktop and completed the benign loopback capture baseline.

## Open the desktop

Run this in a terminal **on your own computer**:

```sh
ssh -N -o ExitOnForwardFailure=yes \
  -L 127.0.0.1:9090:/run/rig-desktop/selkies.sock \
  me@srv2122754.hstgr.cloud
```

Enter the Linux password you set for me if SSH asks. Keep that terminal connected; `-N` intentionally opens no remote shell and can appear idle once connected. Then open:

**http://127.0.0.1:9090**

The GUI input check is complete. For a routine account check in your own session, open **rig Terminal** from the XFCE application menu and run `whoami`; it should print `me`.

Port 9090 is the local listener on your computer. The forwarding command belongs on that computer, rather than inside the Hostinger web terminal. The Hostinger terminal is a shell on the VPS and would create a listener on the VPS instead.

If this is your first SSH connection to this hostname, the server's observed ED25519 fingerprint is:

```text
SHA256:rZOt+ZItXZ5lOzgeDL4+WVL6E6RetgZfG3NVZpN+yEs
```

The fingerprint was read from the VPS's public host-key file. The SSH server's existing configuration permits password authentication and Unix-socket forwarding for me. No SSH policy was changed by this setup. The existing SSH forward has delivered the rendered desktop and verified pointer/keyboard interaction.

[OpenSSH's documented `-L` form](https://man.openbsd.org/ssh#L~2) forwards a local TCP port to a remote Unix socket. All browser HTTP and WebSocket traffic uses that authenticated, encrypted SSH connection. The service does not require a separate Selkies web password.

## What is running

| Component | Installed or observed state |
|---|---|
| Selkies | 2.2.1, official x86_64 AppImage, archive SHA-256 verified |
| Desktop | XFCE package 4.20.1 with Xvfb, X authority and D-Bus dependencies |
| Service | `rig-desktop.service`, enabled and active |
| Runtime owner | me, UID 1001 and GID 1003 |
| Display | Dynamically allocated; observed `:0`, 1920×1080 |
| Transport | WebSockets; mode switching disabled |
| Encoder | CPU H.264; initial frame rate 30 FPS |
| Server endpoint | `/run/rig-desktop/selkies.sock` only |
| Runtime directory and socket | me-owned, mode 0700 |
| Session environment record | `/run/rig-desktop/session.json`, me-owned, mode 0600 |
| Desktop TCP listener | None |
| Caido | 0.60.0 on loopback 8080 (proxy) and 8081 (UI/API); UI authenticated and project `rig` selected |
| JXScout Pro | 2.2.2 installed and activated as me; `rig-jxscout.service` enabled and active; native project `rig` health confirmed on loopback 3334 |
| JXScout Caido plugin | Official 0.5.2; Manual `127.0.0.1:3334`; Filter in scope enabled |
| Investigation browser | Corrected launcher deployed; `rig-chromium.service` active but disabled for automatic startup; headed Chromium owned by me, proxy 8080, loopback CDP 9222 |

Basic authentication and native HTTPS are disabled within this private Unix-socket deployment. Access control is the me-owned mode-0700 directory plus the existing SSH authentication. The socket is not published on a VPS TCP port. The local browser connects to loopback HTTP, while SSH protects transport to the VPS.

The 30 FPS setting establishes the initial rate, not an immutable ceiling on the client's controls. No GPU was required for the verified software-encoded stream. The observed three-frame check is a functional test, not a performance benchmark.

## Use the rig in the desktop

The XFCE application menu contains **rig Terminal**, which opens in `/home/me/rig`. The desktop, file manager and terminals run as me, so they share the existing Pi installation and project files.

In a terminal:

```sh
cd /home/me/rig
pi
```

Pi 1.7.0 selects `github-copilot/gpt-6.1-sol`, and its native authentication check reports ready. A model roundtrip and live adapter MCP integration remain pending. Caido's UI at `http://127.0.0.1:8081` is authenticated with project `rig` selected. Exact-ID retrieval of the fixture's saved HTTP requests/responses is verified in HTTP History; external SDK/API client authentication remains pending.

**rig Browser** is the shared headed investigation-browser launcher. Its deployed source uses the existing `/home/me/rig/data/chromium` profile, loopback CDP endpoint 9222 and Caido proxy `127.0.0.1:8080`, with `--proxy-bypass-list=<-loopback>`. It imports the current Selkies display and requires both Caido 8080 and JXScout 3334 to be reachable before launching. The deployed launcher SHA-256 is `979acca0e94236603bbede6e706cf0e2df5c35a06870d9f9e5650a388ed377a0`. The service is active and the browser is visible on the desktop; automatic startup remains disabled.

The selected route is **Chromium → Caido 8080 → target**, with the **official Caido plugin → JXScout 3334** ingestion path. JXScout's native project is `rig`, its working directory is `/home/me/rig/data/jxscout`, and native raw HTTP file storage is disabled. Its upstream flags remain unset. Independent JXScout discovery fetches through Caido are not yet proven.

The bounded baseline loaded fixed benign HTML and JavaScript from `http://127.0.0.1:18080/__rig_capture_20261202__/` through the GUI and rendered `RIG_CAPTURE_20261202_OK`. Native `match_full_url: true` is applied: the canary URL was accepted, and a different path, port and scheme were rejected. Caido project `rig` saved HTML request **2** and JavaScript request **3**, both HTTP 200; `row.id.eq:2` and `row.id.eq:3` retrieved their requests and responses. JXScout's native corpus contains the fixture JavaScript, and native wordlist output includes its vocabulary. **HTML corpus ingestion has not been verified.** See `rig-capture-baseline.md` for the evidence record and provisional Caido identity while the native project UUID remains pending. No external assessment target is configured or tested.

The temporary fixture has finished and port 18080 is closed. Its native Caido and JXScout evidence is retained. The final runtime check at 01:54:28 Asia/Calcutta on 2 December confirmed Caido, Selkies and JXScout active and enabled as me, with Chromium active as me and disabled for automatic startup.

## How the display is shared

Selkies' native session command starts Xvfb, an audio server, a D-Bus session and the selected desktop. Its display number and Xauthority location can change after a restart. The rig therefore does not hard-code `DISPLAY=:0`.

The desktop wrapper records only an explicit allowlist of display/audio/session variables and the Xauthority pathname in `/run/rig-desktop/session.json`. It does not copy the Xauthority cookie. It clears AppImage/interposer and credential variables before starting host XFCE, and the browser launcher builds a fresh environment from the recorded allowlist.

Both the desktop menu and the Chromium service use `/home/me/rig/bin/rig-browser`. The deployed launcher checks the actual display, profile ownership, Caido 8080 and JXScout 3334, and holds a cooperative launch lock. It leaves Chromium's own profile lock intact. These controls cover the configured launch paths; arbitrary manual Chromium launches and a complete investigator ownership guarantee remain outside that proof.

The desktop and JXScout services are enabled for startup. The Chromium service is active for this session but remains disabled for automatic startup; a reboot-ready browser/MCP sequence has not been established. Closing your SSH tunnel disconnects your viewer while the server's desktop session continues. Restarting the desktop service ends that session and creates a new display environment. The runtime directory and session record are transient; rig files remain under `/home/me/rig`.

## Verification and its limits

The initial installation checks on 1 December established:

- Official AppImage checksum and installed package metadata both match Selkies 2.2.1.
- Selkies' session help path executes successfully as me.
- The systemd units and desktop-entry files pass their native validation tools.
- The service's main process, Xvfb, XFCE and audio processes run as me.
- The display answers `xdpyinfo` and reports 1920×1080.
- The Unix socket serves the bundled client HTML and the status API successfully.
- A viewer connects to the Unix WebSocket endpoint and receives three distinct full-frame H.264 video IDs, including a key packet, with stable 1920×1080 dimensions.
- The then-installed investigation browser refused to launch while its required JXScout listener was missing. This historical check does not validate the revised Caido/plugin route.
- Caido remains active; the desktop added no TCP listener on the VPS.

The initial stream check sent `START_VIDEO` as a viewer. It sent no resize, encoder change, keyboard, mouse, clipboard or target request. It established receipt of real encoded video packets. **On 2 December, client rendering, pointer and keyboard input were verified through the existing SSH forward.** The visible browser loaded the fixture and rendered its JavaScript success marker. The active JXScout service, positive/negative full-URL scope cases, both saved Caido records and native JavaScript corpus/wordlist output were also verified.

The initial machine-readable observations are in `state/desktop-installation.json`, including the detailed stream result. The underlying probe is preserved at `setup/desktop/desktop-check.py`. The 2 December continuation and capture evidence are documented in `rig-capture-baseline.md` and `state/capture-baseline.json`. This local fixture does not establish external target behavior, JXScout HTML ingestion, independent JXScout discovery traffic capture or Pi/MCP operation.

## Files and maintenance

| Path | Purpose |
|---|---|
| `/opt/rig/selkies-2.2.1` | Root-owned extracted official AppImage |
| `/usr/local/bin/selkies` | Entry-point symlink |
| `/etc/systemd/system/rig-desktop.service` | Persistent desktop service |
| `/etc/systemd/system/rig-jxscout.service` | Enabled native JXScout service, running as me |
| `/etc/systemd/system/rig-chromium.service` | Active headed browser service, disabled for automatic startup |
| `/home/me/rig/bin/rig-desktop-session` | Host XFCE wrapper and allowlisted session record |
| `/home/me/rig/bin/rig-browser` | Shared headed investigation-browser launcher |
| `/home/me/.local/share/xsessions/rig-xfce.desktop` | Selected desktop session descriptor |
| `/home/me/.local/share/applications/rig-*.desktop` | Application menu entries |
| `/home/me/rig/config/systemd` | Current service-definition copies |
| `/home/me/rig/setup/desktop` | Reviewed desktop setup sources and check |
| `/home/me/rig/state/desktop-installation.json` | Verified installation and access record |

From the root Hostinger console, inspect the desktop with:

```sh
systemctl status rig-desktop --no-pager
journalctl -u rig-desktop -n 60 --no-pager
```

Use `systemctl restart rig-desktop` when a restart is needed. It closes the current desktop session, including applications in it. The account me remains an ordinary non-root account; service administration uses the root console.

## Source basis and next milestone

The installation is pinned to [Selkies 2.2.1](https://github.com/selkies-project/selkies/releases/tag/2.2.1), commit `d6b9351421bd503ffa89bdee78e2bce758b1ffe5`. Relevant upstream contracts are the [native installation guide](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/docs/native.md), [session command](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/docs/platforms.md), [Unix-socket server implementation](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/src/selkies/stream_server.py) and [upstream Unix-socket test](https://github.com/selkies-project/selkies/blob/d6b9351421bd503ffa89bdee78e2bce758b1ffe5/tests/e2e/test_ws_unix_socket.py). The rig's bounded probe is distinct from the upstream complete browser test harness.

This provides the requested desktop and verified local JavaScript capture path. Pi native authentication, Caido UI authentication/project selection, licensed JXScout activation, service setup, scope checks and GUI input are complete. Caido external SDK/API evidence access, the native project UUID, a Pi model roundtrip, adapter integration and investigator method delivery remain pending. Assessment target scope has not been supplied. The first custom investigation capability remains the small Dolt store and controlled writer for shared assets, per-task exploration graphs, M:N anchors and native evidence references. No external target testing or Juice Shop installation was performed.
