# rig — native capture baseline

Verified **2 December 2026**, Asia/Calcutta. Runtime account: **me**. Workspace: **`/home/me/rig`**. This records the completed local integration check and the limits of what it establishes.

## Result

The headed VPS browser loaded a fixed local HTML page and its JavaScript through Caido. The browser displayed `RIG_CAPTURE_20261202_OK`. Caido retained both HTTP exchanges, and both were retrieved by exact request ID. The official Caido JXScout plugin supplied the JavaScript to JXScout's native corpus, and JXScout's native wordlist command returned fixture vocabulary.

The temporary fixture has exited; **port 18080 is closed**. Its native evidence remains available. No external assessment target has been supplied, no vulnerability method was exercised, and Juice Shop was not installed.

## Configured route

```mermaid
flowchart LR
    B["Headed Chromium"] --> C["Caido proxy 8080"]
    C --> T["Assessment target"]
    C -->|"Official plugin ingestion"| J["JXScout 3334"]
```

For this completed check, the target node was a harmless loopback fixture. The intended assessment target is still unset. All numbered endpoints below bind to VPS loopback.

| Endpoint | Role | Observed state |
|---|---|---|
| `127.0.0.1:8080` | Caido browser proxy | Active; saved the fixture exchanges |
| `127.0.0.1:8081` | Caido UI/API | Authenticated UI with project `rig` selected |
| `127.0.0.1:3334` | JXScout native server and plugin ingestion | Healthy, version 2.2.2, project `rig` |
| `127.0.0.1:9222` | Chromium CDP | Listening; Pi adapter/MCP attachment remains unverified |
| `127.0.0.1:18080` | Temporary fixture | Closed after the check |

The official JXScout Caido plugin is **0.5.2**, in **Manual** mode at `127.0.0.1:3334`, with **Filter in scope** enabled. Systemd owns the JXScout process lifecycle. The plugin's Managed mode is not in use.

The browser launcher sets `--proxy-server=http://127.0.0.1:8080` and `--proxy-bypass-list=<-loopback>`. It preserves the dedicated profile, live Selkies display environment, cooperative launch lock and refusal to delete Chromium's native profile lock. Its reachability gates check Caido 8080 and JXScout 3334; successful ingestion was established separately by the retained native asset.

## Installation and service evidence

JXScout **2.2.2** was installed from the user-provided `jxscout_pro_2.2.2_linux_amd64.tar.gz`, downloaded from the official licensed product page. The archive was inspected before extraction; only the expected regular x86_64 ELF binary was installed. The AppleDouble metadata entry was ignored.

| Item | Recorded value |
|---|---|
| Archive size | 16,385,103 bytes |
| Archive SHA-256 | `b0ec003eaafd6a7749e861b970974943735b5021c67bd92e4ae02138345cb8f0` |
| Executable | `/home/me/.jxscout-pro/bin/jxscout-pro-v2` |
| User-local command | `/home/me/.local/bin/jxscout-pro-v2` |
| Native project | `rig` |
| Working directory | `/home/me/rig/data/jxscout` |
| Native activation | Completed; no credential value is included in this record |
| Health | `status: ok`, project `rig`, version `2.2.2`, expected working directory |

The archive digest is a **local installation receipt**. No comparison with a published upstream archive checksum was established. The earlier download-resolver failure does not describe the successful native activation state now observed.

The final service check was at **01:54:28 Asia/Calcutta on 2 December 2026** (`2026-12-01T20:24:28Z`):

| Service | Runtime user | State | Automatic startup |
|---|---|---|---|
| `rig-caido.service` | `me` | Active | Enabled |
| `rig-desktop.service` | `me` | Active | Enabled |
| `rig-jxscout.service` | `me` | Active | Enabled |
| `rig-chromium.service` | `me` | Active | Disabled |

Root performed service installation and administration. Tool runtimes and their project data belong to `me`. JXScout's service uses `--headless` for server logging without the TUI; Chromium remains headed. Browser startup after a reboot and Pi/MCP readiness have not been established.

Selkies client rendering, pointer input and keyboard input were exercised while opening the fixture. The display is read from `/run/rig-desktop/session.json`; `:0` was the observed display, not a hard-coded setting. The desktop remains accessible through the private Unix socket and existing SSH forward described in `rig-desktop.md`.

## Native scope configuration

The installed JXScout 2.2.2 schema establishes hostname-only scope matching by default. Full-URL patterns need `ingestion.scope.match_full_url: true`. The project's existing configuration was backed up before this minimal setting was added.

Project file: `/home/me/rig/data/jxscout/.jxscout-pro/settings.jsonc`.

```json
{
  "ingestion": {
    "scope": {
      "match_full_url": true,
      "in_scope": [
        "http://127.0.0.1:18080/__rig_capture_20261202__/*"
      ]
    }
  }
}
```

This is the relevant fragment; preserve the rest of the existing file. Its verified complete-file SHA-256 is `83119795d36e4b6a6a73f1a493b6c498ae8ba7666816599d5b760b8578dec467`.

Native `is-in-scope` checks returned:

| URL case | Result |
|---|---|
| `http://127.0.0.1:18080/__rig_capture_20261202__/canary.js` | `true` |
| Same host/port, `/other/canary.js` | `false` |
| Same prefix, port `18081` | `false` |
| Same host/port/prefix, `https` scheme | `false` |

Caido's `rig-local-capture` preset matches IP `127.0.0.1`. JXScout's full-URL rule supplies the scheme, port and path restriction. These are separate ingestion filters, not a universal network isolation policy. The native plugin scope editor does not expose `match_full_url`; retain the explicit project setting. Creation-only CLI scope flags do not update an existing project.

The fixture scope remains configured after the fixture has stopped. It grants no assessment scope for a future target. Set the actual assessment scope before using the investigation workflow.

## Native evidence references

The fixture was captured at **01:38:08 Asia/Calcutta on 2 December 2026**. Its URL was `http://127.0.0.1:18080/__rig_capture_20261202__/`.

| Native record | ID or path | Verification |
|---|---|---|
| Caido HTML exchange | Request **2** | HTTP 200; retrieved using `row.id.eq:2`; response contained `RIG_CAPTURE_20261202_HTML` and the `canary.js` script reference |
| Caido JavaScript exchange | Request **3** | HTTP 200; retrieved using `row.id.eq:3`; response contained the expected execution marker |
| JXScout JavaScript corpus | `static_assets/current/js_and_html/127.0.0.1-18080/__rig_capture_20261202__/canary.js` | 225 bytes; marker present; digest recorded below |
| Browser execution | Visible local page | Rendered `RIG_CAPTURE_20261202_OK` |

The provisional Caido namespace is **host `srv2122754.hstgr.cloud` + instance data directory `/home/me/rig/data/caido` + selected project name `rig` + request ID**. The native project UUID has not yet been captured. Resolve that UUID when establishing the programmatic evidence reader; project names can change and request IDs are not globally unique.

The JXScout corpus file is relative to `/home/me/rig/data/jxscout`. Its SHA-256 is:

```text
744b866b9a3102d83658c4afd4e4ab524a71a27cac82dcdd9f478535073905c9
```

The `current` corpus path may be updated by later ingestion. Preserve the digest and provenance when linking it to investigation state, and re-check the expected bytes when resolving the reference.

JXScout's native wordlist check was:

```sh
jxscout-pro-v2 -c wordlist --project-name rig --limit 40
```

It exited 0 and returned `RIG_CAPTURE_FIXTURE` and `getElementById`. This verifies extracted vocabulary for the fixture. It does not establish that every asynchronous extraction in a future assessment has finished.

Caido retains the HTTP originals. JXScout retains its native corpus. **`http_request_ingestion.enabled` is false**, so the separate raw HTTP file archive is disabled. The rig's state records contain references and verification metadata rather than a second routine copy of the HTTP bodies.

## Verification limits and the next increment

This baseline establishes browser-originated local HTTP capture, exact-ID UI retrieval, JavaScript ingestion and native vocabulary extraction. It does not establish HTTPS target behavior, JXScout HTML corpus ingestion, Caido Replay/Automate coverage, capture of JXScout's independent chunk/source-map fetches, or a complete investigation workflow. JXScout's upstream-proxy flags are unset in this plugin topology.

Pi's native authentication is ready for `github-copilot/gpt-6.1-sol`. A model roundtrip, adapter MCP discovery/attachment, investigator execution and complete method delivery remain pending. Caido UI authentication is confirmed; external SDK/API client authentication is a separate unverified step. No unreviewed integration tool name has been assumed.

The first custom capability remains **one local Dolt store and controlled writer** for the shared asset graph, per-task exploration graphs, M:N anchors, native evidence references, execution provenance and human decisions. Dolt is initialized; the graph schema and writer are not implemented. A separate SQL listener or Dolt MCP is optional. Preserve fresh-session continuation and reverse-anchor checks before the first narrow XSS behavior pilot, and bind human acceptance to the exact reviewed candidate/evidence checkpoint.

## Records and maintenance

The VPS records are under `/home/me/rig/state`:

- `capture-baseline.json`: final service state, fixture closure and native evidence references.
- `jxscout-installation.json`: historical pre-activation archive/binary receipt and help result.
- `integration-checkpoint.json`: current integration state, superseding pending fields in the earlier installation snapshots.
- `jxscout-service-installation.json`: service promotion and native health.
- `jxscout-scope-check.json`: effective scope and the positive/negative results.
- `jxscout-wordlist-check.json`: bounded native command result.
- `capture-browser-check.json`: process owner, command line and GUI check.
- `pi-auth-check.json`: safe native authentication status; no credential values.
- `documentation-manifest.json`: hashes of the synchronized documentation and setup records.

The pre-service browser launcher and pre-change JXScout project configuration were retained under `state/`. The setup scripts are host-specific installation records with overwrite guards. Do not rerun them as a universal installer.

From the root administration console, a service-state check is:

```sh
systemctl status rig-caido rig-desktop rig-jxscout rig-chromium --no-pager
```

Routine work and native JXScout commands run as `me` from `/home/me/rig`. Restarting the desktop closes its session and browser; the launcher obtains the new display environment on the next start. Starting the browser again uses the same guarded launcher and existing profile.

Source basis: the installed binary help and project schema, the native receipts listed above, the [official JXScout setup guide](https://docs.v2.jxscout.app/docs/getting-started/), [plugin 0.5.2](https://github.com/francisconeves97/jxscout-caido/releases/tag/0.5.2), [native wordlist documentation](https://docs.v2.jxscout.app/docs/tutorial/wordlists/) and [Caido HTTPQL reference](https://docs.caido.io/app/reference/httpql). Where generic documentation differed from the installed version's behavior, this baseline follows the installed schema and observed command results.
