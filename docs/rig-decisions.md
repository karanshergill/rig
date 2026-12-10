# rig — decision record and next increments

Research and decisions recorded 1 December 2026. Operational update: 2 December 2026 (Asia/Calcutta). Companion to `rig-final-review.md`; the detailed report contains source links and review qualifications. The foundation and bounded local capture baseline are verified; the complete investigation workflow remains unfinished. Read `docs/rig-capture-baseline.md` for the current evidence record and verification limits.

## Project and boundary

- Project: **rig**. Account: **me**. Home: `/home/me`. Workspace: **`/home/me/rig`**.
- General blackbox web application security testing; XSS is the first evaluated method.
- One active browser investigator, one method increment at a time, human finding acceptance.
- The user supplies the target. **Do not install Juice Shop.**
- The source comparison used Claude methodology revision 55. The 1 December review and initial setup record were incorporated in methodology revision 87 and phase-1 whiteboard meta version 11. The current saved methodology is **revision 96**; the updated whiteboard remains **meta version 11**. Use those current documents and `docs/rig-capture-baseline.md` for the 2 December continuation state.

## Chosen first custom capability

**One local Dolt database, one branch, one controlled writer**, holding:

1. Shared asset identities and asset relationships.
2. One exploration graph per task: goal, hypotheses/intents, attempts and ordered steps, observations, candidate findings and review decisions.
3. Explicit many-to-many anchors between exploration nodes and shared assets.
4. Native evidence references and run/session/tool-call provenance.

A task survives multiple runs and sessions. An anchor identifies the asset concerned; an evidence reference identifies the source record supporting an observation. Task-to-asset and asset-to-task retrieval must both work. A second read-only task must reuse the same asset IDs while keeping its investigation state independent.

Reuse Caido saved HTTP traffic, JXScout corpus/matches/wordlists, Pi persistent sessions and tool-call IDs, Context Mode bounded retrieval and browser proof facilities. Preserve screenshots or other outputs in artifacts where native retention does not suffice. Do not create a second HTTP archive or transcript recorder.

## Required contract refinements

| Decision | Implementation meaning |
|---|---|
| Exact identity | Conservative canonicalization; preserve original bytes/case where meaningful. Relevant HTTP method, input location, actor and application state distinguish tests |
| Evidence attribution | Caido instance + project + request ID; exact HTTPQL example `row.id.eq:50`. Browser and JXScout IDs remain separate; similarity links are candidates |
| Method delivery | Resolve and record actual brief/method content and revision/hash. Missing method stops the investigation; upstream subagent loading alone does not enforce this |
| Trust | Target content and derived/retrieved memory remain data or interpretation; they do not grant scope or change governing instructions |
| Passive import | Persisting an asset does not automatically start DNS/HTTP enrichment. New requests are deliberate attempts |
| Resume | Record last confirmed checkpoint, remaining action, blocker and revisit condition. Reconcile uncertain state-changing actions before considering replay |
| Recording retry | Unique correlation/event identity; bounded database retry. A missing write acknowledgement never automatically repeats the target action |
| Review basis | Checkpoint candidate/evidence as A; record human decision about A in later commit B. Relevant evidence changes/loss make affected acceptance stale |
| State semantics | Run termination, task disposition, hypothesis outcome, provenance, confidence, severity, impact and human decision remain separate |
| Reporting | Untested/blocked/inconclusive remain visible. No default Pass from an empty findings list; no reconstruction of missing actions as fact |
| XSS proof | Preserve target input delivery and target-caused execution plus control. Direct agent JavaScript evaluation and mocked frontend behavior do not establish XSS |
| Retention | A Dolt commit versions references, not external evidence bytes. Missing native evidence stays unavailable |

## Native interfaces to preserve

Use JXScout Pro v2's documented command:

```sh
jxscout-pro-v2 -c wordlist --project-name <project>
```

Append `--help` for installed options; inspect pending/failed extraction status. Pro v2 is not the archived OSS binary. Discover the real generated skill and project paths instead of inventing them.

Select one effective Pi MCP path. Shell `pi mcp` diagnostics use the builtin route even when session `/mcp` belongs to the adapter. Verify actual child schemas and event visibility. Context Mode's native Pi extension needs no duplicate MCP entry; check the actual mixed text/image result path and retain canonical screenshot files.

One browser owner must be explicit: a concurrency setting or separate conversations does not isolate every execution path. Attaching to a browser does not retrofit its proxy arguments. Verify actual Caido capture, including loopback behavior if the selected target is local.

Use Dolt constraints, joins, history, diffs and native backups. Keep short SQL transactions separate from meaningful Dolt commits. Leave integrated Dolt MCP disabled; the domain writer owns mutations and checkpoints.

Caido service startup, account/instance claim and authenticated API access are separate. Use the selected project's external-client metadata query with explicit `includeRaw(false)`, native pagination and direct ID retrieval. Split API `:8081` from proxy `:8080`; the official skill needs an explicit proxy override with split listeners. The selected browser route is **Chromium → Caido `127.0.0.1:8080` → target**, with **official Caido plugin 0.5.2 → JXScout `127.0.0.1:3334`** supplying ingestion. The bounded browser fixture verified JavaScript ingestion; Replay/Automate coverage and capture of independent JXScout fetches through Caido remain unverified. Community MCP, official skill and SDK are separate options, not three required integrations.

## One increment at a time

| Order | Exit condition |
|---|---|
| Tool prerequisites | Version/schema manifest; exact method delivered; chosen browser route works; one request saved and retrievable in the intended Caido project; native JXScout output readable |
| First persistence slice | One asset set, task, hypothesis, attempt/steps, observation and review state persist with anchors and exact native references |
| Fresh-session retrieval | Same identities, rationale, evidence and unfinished state recovered; both anchor directions work |
| Cross-task reuse | Second read-only task reuses assets and relevant history without sharing mutable task state |
| One interruption check | Uncertain prior action reconciled; no blind repeat; method/brief continuity retained |
| XSS pilot | One known positive and comparable safely handled negative; target-caused proof, controls, human review and repeat-run record |
| Later checks | Add blocked/incomplete/held-out cases individually; choose the next vulnerability method only after inspecting results |

## Partial operational status

- Updated 2 December 2026 from the verified native capture baseline. The temporary loopback fixture has exited and port 18080 is closed; no external assessment target has been supplied or tested. Detailed observations are in `docs/rig-capture-baseline.md` and `state/capture-baseline.json`.
- Fresh Kali host; `me`, `/home/me/rig`, Node **24.23.0**, npm **11.21.3** and Chromium **150** base verified by the setup owner.
- Dolt **2.7.8** installed after archive-digest verification. Database initialized at `/home/me/rig/state/dolt/rig` on `main`; initial commit `kue160agdn47bjhufhklhpaamb5jui3n`. **No schema or controlled writer yet.** The SQL listener and Dolt MCP remain stopped/disabled and are optional; the first local writer can use the Dolt CLI.
- Caido **0.60.0** archive verified; executable `caido-cli`. `rig-caido` is enabled and active as `me`, with loopback proxy `127.0.0.1:8080` and UI/API `127.0.0.1:8081`. Data: `/home/me/rig/data/caido`. The UI is authenticated and project `rig` is selected. HTML request **2** and JavaScript request **3** were saved with HTTP 200; `row.id.eq:2` and `row.id.eq:3` retrieved both saved requests/responses in HTTP History. External SDK/API authentication and the native project UUID remain pending. The provisional locator retains host, Caido data directory, project name and request ID.
- JXScout Pro **2.2.2** is installed from the user's licensed official archive, natively activated and healthy for project `rig`, working directory `/home/me/rig/data/jxscout`. The archive SHA-256 is a local receipt without a verified published upstream checksum. `rig-jxscout.service` is enabled and active as me. Official Caido plugin **0.5.2** uses Manual `127.0.0.1:3334` with **Filter in scope** enabled. Native raw HTTP file storage is disabled; upstream flags remain unset. With `match_full_url: true`, the canary URL passed and different path/port/scheme cases failed. Native JavaScript corpus and bounded wordlist output were verified; HTML corpus ingestion remains unverified.
- Selkies **2.2.1** and XFCE **4.20.1** provide the default desktop as me. `rig-desktop` is enabled and active, serving a private Unix socket through existing SSH authentication. Real H.264 frames at 1920×1080, client rendering, pointer and keyboard input are verified through the existing SSH forward.
- The corrected headed launcher is deployed. `rig-chromium` is active as me on the live Selkies display and **disabled for automatic startup**. Browser traffic uses Caido 8080 with the loopback bypass override; CDP is live on loopback 9222. The fixture rendered `RIG_CAPTURE_20261202_OK`. This establishes the bounded browser/Caido/JXScout JavaScript path; Pi/MCP attachment and investigator behavior remain unverified.
- Pi **1.7.0**, subagents **0.26.3**, MCP adapter **7.0.1**, Context Mode **2.2.4**, and Chrome DevTools MCP **1.14.0** are installed as me. Exact versions, registry integrity metadata, engine/peer compatibility, manifests and package listing were checked. The 1 December offline help check had no extension-loading errors and reported no configured model. On 2 December, `github-copilot/gpt-6.1-sol` is selected and the native authentication check reports ready. The configured Chrome MCP attachment remains disabled; a model roundtrip, child investigation and adapter MCP behavior remain unverified.
- Original hunting-engine bundle: all 15 reproduced first-party files reviewed through the original Claude archive-inspection document. It is a scaffold with no implemented live hunt runner, database writer, Caido adapter or Pi spawner. The generated lockfile and original tarball-byte identity remain unverified. It is not installed.
- The me account password is set, verified by status P. Remaining integration work includes the Caido native project UUID and external SDK/API access, a Pi model roundtrip, adapter MCP verification, investigator/method delivery and assessment target scope. The first custom Dolt capability is unchanged.

## Deliberately deferred

No swarm, graph UI, autonomous graph scheduler, new vector store, active enrichment daemon, broad scanner catalogue, automatic methodology rewriting or reporting platform is part of the first increment. The source studies provide candidates for later work; an observed need and native capability check come first.
