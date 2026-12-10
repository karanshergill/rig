# rig — VPS setup and continuation guide

Updated 2 December 2026 (Asia/Calcutta). Initial installation: 1 December 2026. Project **rig**, account **me**, workspace **`/home/me/rig`**.

The foundation and benign loopback capture baseline are verified on the Hostinger Kali Linux x86_64 VPS. Pi's native authentication check is ready for `github-copilot/gpt-6.1-sol`; Caido's authenticated UI has project `rig` selected; JXScout Pro 2.2.2 is installed, activated and running as me through its enabled service. Headed Chromium is active on the Selkies/XFCE desktop, with rendering, pointer and keyboard input verified. The complete investigation path still needs a Pi model roundtrip and adapter integration, Caido external SDK/API authentication, the selected assessment target and the small graph integration.

The historical `setup-manifest.json` records the 1 December installation versions, paths, integrity values and then-observed state. `state/integration-checkpoint.json` records the current integration status and supersedes the earlier pending states. The 2 December fixture evidence and its limits are recorded in `rig-capture-baseline.md`; desktop access is described in `rig-desktop.md`. No password, API key, license key or session token is included in these guides.

The updated [Claude methodology](https://claude.ai/artifact/BHVyGY7VZvpc9yKuLe5YSx#0944be3a-b460) is saved at revision 96. The [phase-1 whiteboard](https://claude.ai/artifact/LuHfKW4J1DMAwpe5zr8pQS) has the corrected traffic branch and current status labels; its order-document meta version remains 11 because these were element edits. The saved methodology content, graph connections and board layout were reviewed.

## Verified installation

| Component | Version or state | Verification performed |
|---|---|---|
| Account | `me`, UID 1001, GID 1003; Bash; home `/home/me`; password set | Account lookup, execution as me and password-status P |
| Workspace | `/home/me/rig`, owned me:me | Directory ownership and permissions |
| Node.js / npm | 24.23.0 / 11.21.3 | Official Node SHA-256, installed version commands |
| Chromium | 150.0.7871.181; headed process active as me | Installed version, live Selkies display, Caido proxy 8080, loopback CDP 9222 and rendered fixture success marker |
| Git / ripgrep | 2.53.0 / 15.2.0 | Installed version commands |
| Pi | `@earendil-works/pi-coding-agent` 1.7.0; `github-copilot/gpt-6.1-sol` selected | Package/version checks; native authentication check ready on 2 December; model roundtrip pending |
| Subagents | `@tintinweb/pi-subagents` 0.26.3 | Exact package metadata, host peer compatibility and installed ownership |
| MCP adapter | 7.0.1 | Same package checks; selected as the session MCP route |
| Context Mode | 2.2.4 | Same package checks; native Pi extension |
| Chrome DevTools MCP | 1.14.0 | Exact npm package and executable installed |
| Dolt | 2.7.8 | Official archive digest and version; database initialized as me |
| Caido | 0.60.0; authenticated UI, project `rig` created and selected | Official archive digest, CLI/service/listener checks and authenticated UI observation; external SDK/API authentication pending |
| JXScout Pro | 2.2.2, installed and activated as me; service enabled and active | Local archive SHA-256 receipt, native health, full-URL scope checks, JavaScript corpus and native wordlist output; published upstream checksum comparison not established |
| JXScout Caido plugin | Official 0.5.2; Manual `127.0.0.1:3334`; Filter in scope enabled | Plugin version/configuration observed; browser fixture JavaScript reached the native JXScout corpus |
| Selkies / XFCE | 2.2.1 / 4.20.1 | Official AppImage SHA-256, native validation, UID, socket/UI/API and real H.264 video checks; client rendering, pointer and keyboard input verified |

The Pi and Chrome MCP executables are under `/home/me/.local/bin`. The three Pi extension packages are managed by Pi under `/home/me/rig/.pi/npm`. A login shell for me resolves the Pi executable.

During the initial 1 December installation, Pi's offline help path exited 0 without extension-loading errors and reported **“No models available.”** That was the pre-login state. On 2 December, the native authentication check reports ready for the selected `github-copilot/gpt-6.1-sol` provider/model. Neither check establishes a successful model roundtrip, child investigation or live adapter MCP discovery; those are still pending. Installation-time approval did not create persistent project trust or approve an MCP server.

JXScout's installed executable is `/home/me/.jxscout-pro/bin/jxscout-pro-v2`, exposed through `/home/me/.local/bin/jxscout-pro-v2`. Its native project is `rig`, with working directory `/home/me/rig/data/jxscout`. The supplied archive's SHA-256 is `b0ec003eaafd6a7749e861b970974943735b5021c67bd92e4ae02138345cb8f0`. This records the file installed locally; it is **not a published-upstream-checksum verification**. Installation and activation used the licensed native product, following its [official setup interface](https://docs.v2.jxscout.app/docs/getting-started/).

## Current service state

The final runtime check was at **2 December 2026, 01:54:28 Asia/Calcutta** (`2026-12-01T20:24:28Z`). Caido, the desktop and JXScout were active, enabled and running as me; Chromium was active as me with automatic startup disabled.

| Service or endpoint | Current state | Meaning |
|---|---|---|
| `rig-caido.service` | Enabled and running as me | Data under `/home/me/rig/data/caido` |
| `127.0.0.1:8080` | Caido proxy listening | Browser fixture captured as HTML request 2 and JavaScript request 3, both HTTP 200 |
| `127.0.0.1:8081` | Caido UI/API listening; authenticated UI and selected `rig` project | Both saved fixture requests/responses retrieved with `row.id.eq:2` and `row.id.eq:3`; external SDK/API client authentication remains pending |
| `rig-desktop.service` | Enabled and active as me | Selkies/XFCE default desktop, private Unix socket through SSH |
| `rig-chromium.service` | Active, disabled for automatic startup | Deployed headed launcher; Chromium observed as me, PID 16663, on the live Selkies display |
| `127.0.0.1:9222` | Live loopback Chromium control endpoint | Chrome DevTools MCP attaches through pi-mcp-adapter; a real Pi session listed pages on 7 December (`state/step0-mcp-route-20261207T160435Z.json`) |
| `rig-jxscout.service` | Enabled and active as me; observed PID 16617 | Native health reports version 2.2.2, project `rig`, working directory `/home/me/rig/data/jxscout` |
| `127.0.0.1:3334` | Native JXScout loopback ingestion listener | Official plugin route verified for the fixture JavaScript |
| Dolt SQL server / MCP | Not started | Optional for the first milestone; the local controlled writer can use the Dolt CLI |

Caido uses explicit separate listeners, following its [native CLI options](https://docs.caido.io/app/reference/cli) and [listener configuration](https://docs.caido.io/app/guides/listening_ports). Its UI stays on the VPS loopback interface. UI authentication and the selected `rig` project are confirmed; an external SDK/API client's authentication remains a separate pending check.

## Selected capture and ingestion route

**Chromium → Caido `127.0.0.1:8080` → configured target.** The **official Caido JXScout plugin → JXScout `127.0.0.1:3334`** path supplies native ingestion. JXScout is not inserted as the browser's forward proxy in this topology. The [official plugin 0.5.2](https://github.com/francisconeves97/jxscout-caido/releases/tag/0.5.2) is configured in Manual mode at that host and port, with **Filter in scope** enabled.

Caido API control uses port 8081, while Chromium control uses loopback port 9222. The deployed launcher retains the cooperative profile lock, live Selkies environment, headed Chromium and `--proxy-bypass-list=<-loopback>`. Its proxy flag points to Caido 8080, and its prerequisite checks require both Caido 8080 and JXScout 3334. The deployed launcher's SHA-256 is `979acca0e94236603bbede6e706cf0e2df5c35a06870d9f9e5650a388ed377a0`. The fixture checks below establish capture beyond the launcher's listener-reachability checks. Observed process IDs describe the 2 December verification and will change after a restart.

For the bounded setup check, JXScout uses project `rig`, working directory `/home/me/rig/data/jxscout`, loopback listener `127.0.0.1:3334` and the temporary full-URL pattern `http://127.0.0.1:18080/__rig_capture_20261202__/*`. The native project's **`match_full_url: true`** setting is applied; its default is false. The canary URL was accepted, while a different path, port and scheme were rejected. The verified native configuration SHA-256 is `83119795d36e4b6a6a73f1a493b6c498ae8ba7666816599d5b760b8578dec467`. This loopback fixture scope remains separate from the unsupplied assessment scope. JXScout's upstream flags remain unset, and native raw HTTP file storage is disabled (`enabled: false`).

## Verified loopback capture baseline

The fixed benign fixture at `http://127.0.0.1:18080/__rig_capture_20261202__/` was loaded through the GUI. The rendered `RIG_CAPTURE_20261202_OK` marker confirms that its linked JavaScript executed. Pointer and keyboard input were also verified.

| Observation | Verified result |
|---|---|
| Caido project `rig`, HTML | Request ID **2**, HTTP 200; `row.id.eq:2` retrieved the saved request and response containing `RIG_CAPTURE_20261202_HTML` and the linked `canary.js` script |
| Caido project `rig`, JavaScript | Request ID **3**, HTTP 200; `row.id.eq:3` retrieved the saved request and response containing the fixture marker |
| JXScout native JavaScript corpus | Contains `static_assets/current/js_and_html/127.0.0.1-18080/__rig_capture_20261202__/canary.js`, 225 bytes, with the success marker; SHA-256 `744b866b9a3102d83658c4afd4e4ab524a71a27cac82dcdd9f478535073905c9` |
| JXScout native wordlist | `jxscout-pro-v2 -c wordlist --project-name rig --limit 40` exited 0; output included `RIG_CAPTURE_FIXTURE` and `getElementById` |

The temporary fixture has exited and port 18080 was closed at the final runtime check. Its saved native evidence remains available; the fixture URL is a record of the completed check, not a persistent target service.

The Caido native project UUID has not yet been obtained. Until it is, references in this setup record use the provisional identity **host `srv2122754.hstgr.cloud` + Caido data directory `/home/me/rig/data/caido` + selected project name `rig` + request ID**. Preserve that context with IDs 2 and 3; a request ID alone is insufficient. See `rig-capture-baseline.md` and `state/capture-baseline.json` for the evidence record.

This establishes the local browser-to-Caido route and JavaScript ingestion into JXScout. **HTML corpus ingestion has not been verified.** Independent JXScout discovery fetches through Caido, other native Caido traffic paths, HTTPS target behavior and Pi adapter/MCP integration remain outside this baseline. No external assessment target has been supplied or tested.

## Workspace layout

| Path | Responsibility |
|---|---|
| `/home/me/rig/.pi/settings.json` | Pinned project packages; adapter session route; Pi codemode |
| `/home/me/rig/.pi/subagents.json` | Single-investigator starting limits; default agents, nested work, workflows, scheduling and fallback disabled |
| `/home/me/rig/.pi/mcp.json` | Explicit Chrome attach command, currently disabled |
| `/home/me/rig/config/systemd` | Current service-definition copies, including the default desktop |
| `/home/me/rig/bin` | Desktop-session and headed investigation-browser wrappers |
| `/run/rig-desktop/session.json` | Transient allowlisted environment for the actual desktop display |
| `/home/me/rig/config/capabilities` | Actual Dolt initialization and Caido help output |
| `/home/me/rig/data/caido` | Native Caido instance and project storage |
| `/home/me/rig/data/jxscout` | Native JXScout working directory for project `rig` |
| `/home/me/.jxscout-pro/bin/jxscout-pro-v2` | Installed licensed JXScout executable; user-local symlink under `.local/bin` |
| `/home/me/rig/data/chromium` | Dedicated browser profile location |
| `/home/me/rig/state/dolt/rig` | The initialized local Dolt database |
| `/home/me/rig/state` | Installation/version records and future investigation state integration |
| `/home/me/rig/evidence` | Browser proof and artifacts not durably retained by native tools |
| `/home/me/rig/methods` | Selected methodology files; investigator delivery still to be implemented and verified |
| `/home/me/rig/logs` | Bootstrap command logs |
| `/home/me/rig/docs` | Setup, source review and decision record |
| `/home/me/rig/setup` | Reviewed bootstrap scripts and configuration copies |

The initial Dolt branch is `main`, with commit `kue160agdn47bjhufhklhpaamb5jui3n`. The initialization author is the local rig service identity. There is **no graph schema, controlled writer or automatic evidence correlation yet**. An empty initialized database is infrastructure, not completion of the dual-graph capability.

## Native runtime choices

The project selects **pi-mcp-adapter** for session MCP. Pi's builtin session MCP is disabled with `-builtin:mcp`; `+codemode` enables the native execution facility used by the adapter. Shell `pi mcp` commands still use Pi's builtin implementation, so their success must not be described as proof that the adapter session route works. [Pi MCP documentation](https://github.com/earendil-works/pi/blob/5c7fe15897f58a53c946edfedf0832c6d9ff884f/packages/coding-agent/docs/mcp.md); [adapter configuration](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/configuration.md).

The Chrome entry uses the installed pinned executable and an explicit `--browser-url=http://127.0.0.1:9222`. Pi's own entry has `enabled: false`, but the adapter's project override `.pi/mcp-adapter.json` (`disabled: false`, written when the server was approved on 1 December) makes the adapter run it; `pi-mcp-adapter doctor` reports it `ok` with 33 tools. Usage statistics and performance CrUX lookups are disabled in that entry. Context Mode has no duplicate MCP entry, and no Caido MCP package or tool name has been guessed. [Chrome release configuration](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/chrome-devtools-mcp-v1.14.0/docs/configuration.md).

The subagent configuration reduces the available spawn paths. It does not prove exclusive browser ownership across separate Pi processes, foreground/background pools or every resume path. The actual investigator, complete method and ownership check remain part of the first integration increment.

## Complete these prerequisites next

The desktop server and encoded video were verified on 1 December. Rendering, pointer/keyboard input, the deployed launcher, the active JXScout service, full-URL scope cases and the bounded JavaScript capture path passed on 2 December. The next checks extend these established results.

1. **Complete the native evidence identity and external reader checks.** Caido's UI is authenticated with project `rig` selected, and both fixture requests/responses were retrieved by exact ID. Obtain the native project UUID and verify external SDK/API authentication for the chosen evidence integration. The provisional identity already preserves the context for this baseline. No integration tool names have been invented.
2. **Deliver the investigator's method.** The Pi model roundtrip (3 December) and the adapter route to Chrome DevTools MCP (7 December) are verified. Single-investigator method delivery remains unverified.
3. **Supply the intended target and assessment scope.** No assessment target is configured. Juice Shop has not been installed. Replace the temporary fixture scope only with the intended assessment scope, and confirm the applicable evidence path before an investigation. Capture of independent JXScout discovery fetches through Caido still requires its own check.

These are prerequisites for the selected stack. They do not expand the planned vulnerability methods or complete the first Dolt capability.

From the current root web console, the working account can be entered with:

```sh
su - me
cd /home/me/rig
pi
```

Use Pi's normal project trust interface when prompted. Its native account setup is already complete; `/login` is available if authentication later needs renewal. There is no implemented `/hunt` command yet; it remains the intended future entry shape.

For a read-only service check from the root console:

```sh
systemctl status rig-caido rig-jxscout rig-chromium --no-pager
systemctl is-enabled rig-chromium
```

## The first custom increment

Implement one local Dolt schema and thin writer that persist **shared assets, a per-task exploration graph, M:N anchors, native evidence references, execution provenance and separate human decisions**. Reuse Pi transcripts, Caido HTTP records and JXScout corpus data.

Start with one asset set and one task. Persist a hypothesis, attempt and ordered steps, observation and native evidence reference. Reopen the task in a fresh session and retrieve both task-to-assets and asset-to-tasks through the anchors. Then test reuse from a second read-only task. These checks precede the first narrow XSS behavior comparison.

Caido references use instance, project and request ID together; the baseline's successfully exercised HTTPQL queries are `row.id.eq:2` and `row.id.eq:3`. Until the native project UUID is obtained, retain the provisional host/data-directory/project-name identity described above. Dolt does not receive a routine second copy of HTTP bodies. JXScout's native vocabulary command is `jxscout-pro-v2 -c wordlist --project-name <project>`; asynchronous extraction must have completed before its output is treated as complete. The bounded baseline wordlist succeeded with `--project-name rig --limit 40`. [HTTPQL](https://docs.caido.io/app/reference/httpql); [JXScout wordlists](https://docs.v2.jxscout.app/docs/tutorial/wordlists/).

Human acceptance binds to the exact reviewed candidate/evidence state: checkpoint A, decision about A saved in later checkpoint B. A lost tool result does not establish that an external action did not happen. Preserve uncertainty and inspect native evidence before considering a retry. Keep observations, interpretations, execution status and acceptance distinct.

## Setup record and reproducibility

`bootstrap-base.py`, `bootstrap-storage.py`, `bootstrap-runtime.py`, `configure-base.py` and `configure-runtime.py` record this installation's stages. They are specific to this reviewed host/account layout. Some stages deliberately refuse to overwrite existing files; they are not a single universal rerunnable installer. Their outputs are represented in the manifest and native state/log files.

The Node, Dolt and Caido archives were checksum-verified before their binaries were used. Exact npm versions and registry integrity metadata were checked and recorded; the runtime script also checked the common Node floor and Pi host peer versions. JXScout's user-provided official archive has the local SHA-256 receipt recorded above, without a verified published upstream checksum. No upstream vulnerability benchmarks or legacy bundle programs were executed.

The original hunting-engine bundle was reviewed through the full first-party text reproduced in its Claude inspection document. It is a scaffold with a dry-run planner and unwired PostgreSQL schema; its broad tool catalogue and proposed HTTP archive are not part of this setup. The detailed source review records the repository coverage and important implementation limits.
