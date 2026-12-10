# Legacy hunting-engine bundle: complete first-party text review

Reviewed 2026-12-01. Source: [legacy-bundle-complete.txt](sandbox:/workspace/scratch/8c0f74ee7134/final-review/legacy-bundle-complete.txt).

Operational update: **2 December 2026 (Asia/Calcutta)**. The source review, coverage and findings below remain the 1 December analysis. The selected rig now has a verified benign browser/Caido/JXScout JavaScript capture baseline; read `docs/rig-capture-baseline.md` and the current Claude methodology **revision 96**, with the updated whiteboard at **meta version 11**, for the operational continuation. This does not make the reviewed legacy scaffold an installed runtime.

## Verdict

The bundle is a **design scaffold with executable inspection/preview commands**, not a connected autonomous assessment rig. It corroborates the dual-graph idea but supplies no working persistence, Caido integration, agent delivery or enforcement boundary. Keep the approved Pi + one MCP path + Context Mode + native evidence stores + local Dolt architecture. The first custom investigation-state milestone remains pending.

All **15 reproduced first-party files** were read fully, as were the inspection narrative and proposed changes. The capture is 2,829 lines, 110,362 bytes and 110,207 Unicode characters. Its SHA-256 is **43e6763835efc037c78a0a4acbb678624fd8bb4754d515e904ea002d6dde16d6**.

This is a rendered UI text reproduction. The document claims its source was a 34,653-byte archive with SHA-256 266fb7f8529ba6ceef03202af71b7e1f9ef53be59ef2eabf2674aea729ff7116; **this reviewer did not obtain or hash those archive bytes**, and cannot independently confirm that provenance or absence of omissions. The generated package-lock.json was not reproduced and is unreviewed. No original code, installer, doctor, test, model, database or target action was executed.

## Actual implementation

| Area | Present in the reproduced source | What is absent or weaker than claimed |
|---|---|---|
| CLI | doctor, scope, plan, tiers | No hunt/start/server command or live orchestration runner. plan uses a clearly simulated Next.js/GraphQL/OAuth fingerprint and stops at spawn. |
| Tools | **30** declarative entries; doctor invokes each check with spawnSync | No tool dispatcher, argument validation, install executor or traffic governor. Not “about 40 tools.” |
| Database | PostgreSQL DDL: 16 tables, one view; pg optional dependency | No pg import/client/query, migration runner, DB writes, transactions, recovery or anchor retrieval. dataDir and database URL are configuration only. |
| Agents | SpawnRequest, validation function, Spawner interface, DryRunSpawner | No Pi implementation, method/skill files, method revision/hash, identity delivery or actual model call. |
| MCP | Manifest with engine-core and downstream declarations | dist/mcp/server.js and adapters/caido-mcp/dist/index.js have no corresponding source. No MCP server, proxy or connection verification exists. |
| Gating | Pure scope/risk/budget/touch/evidence/persistence/framing functions | Most are called only by tests. They do not mediate tool execution or network traffic. |
| Tests | 26 Node test definitions | Pure scope/host/risk/evidence/persistence/spawn/framing checks; no integrated execution, persistence, networking, browser proof or recovery tests. Tests were read, not run. |

Source section starts in the capture: README 43; package 148; engine config 203; MCP 301; tool catalog 368; schema 660; config loader 1063; registry 1265; gates 1403; orchestrator 1801; CLI 2131; tests 2398.

## Findings that materially affect behavior

**Scope and routes are advisory until integrated.** scopeGate denies unknown hosts, excludes before includes, supports host/wildcard/IPv4-CIDR/path checks and optional forbidden methods. Its real non-test caller is the scope inspection command. No dispatcher applies it to tools, redirect destinations, browser subresources, DNS resolution or actual requests. checkSeeds omits method, and the CLI returns exit code 0 even when every supplied URL is denied. Host rules also do not constrain ports. The example scope contains documentation hosts/IP ranges; it is not authorization for a real target.

**doctor does not establish operational readiness.** Its “ports” checks compare declared ownership in JSON, not sockets/processes. Its MCP checks compare manifest membership, not live connections, source-file existence or real Pi configuration. Missing binaries, unset credentials and unverified launch commands do not themselves make doctor fail. It can print pass with an absent stack. Binary probes execute programs and accept nonzero exit status as presence.

**Evidence is not authenticated by the gate.** evidenceGate accepts an exchange ID and response body supplied by its caller; it never dereferences Caido or the database, checks instance/project identity, proves actor attribution, or verifies class-specific behavior. A substring appearing in that supplied body is insufficient XSS execution proof. triageModel only has to be a different string from discoveredBy; no actual independent review/verdict or human acceptance is checked. The SQL reportable view merely combines status verified with a nonempty proof quote. It does not enforce the gate.

The gate also rejects claims through broad wording regexes, including stack traces, JSONP and status differences. This can suppress context-dependent real issues or useful non-vulnerability observations. Preserve the rig's contextual triage and human review rather than importing these verdict rules.

**Persistence and pacing claims are not implemented.** touchGate reads a number passed to it; no durable counter update exists. persistenceGate counts distinct normalized approach strings, ignores result/evidence semantics, and labels all suggested pivots “untried” without checking them. Five differently named attempts satisfy it, even if they repeat one experiment. Do not force five attempts before acknowledging missing credentials, a scope boundary or a real block. noiseFor selects a configuration object; there is no rate limiter, backoff, jitter or concurrency enforcement.

**The orchestration loop is a decision function.** nextAction selects actions but dispatch has no completed-work tracking; it can repeatedly propose the same specialists and ignores openIntents/liveSpecialists. It deduplicates specialists across fingerprints without retaining per-target assignments. Budget checks use caller-supplied totals; specialist-turn limits and actual consumption are not enforced. These are reasons to retain existing runtime primitives, not to implement a new scheduler from this scaffold.

**Spawn validation is incomplete.** It requires some nonempty fields but does not validate budget.turns, positive/finite token values, real tool IDs, target/scope agreement, method delivery or actor context. Empty fieldIntel is accepted. A shape check is useful; the claim that an incomplete contextual spawn “cannot be constructed” is overstated.

**Framing is a model instruction, not an authorization mechanism.** frameUntrusted uses a Math.random nonce and warning text; it is not wired to an actual output path. Even properly applied data framing would not enforce scope or prevent model misinterpretation.

## Conflicts with the approved rig and corrections to Claude's narrative

1. **Store and evidence ownership:** the SQL is PostgreSQL-specific (pgcrypto, JSONB, GIN, bytea, PostgreSQL generated expressions). It duplicates HTTP request/response bodies into exchanges and records only a bare caido_id. The selected design uses one local Dolt store with native composite references, not a second HTTP archive. Do not install Postgres or port this entire speculative schema. The absent application code does not “rely on” its proposed GIN/FTS indexes yet.

2. **Graph semantics:** the schema has shared per-program assets, per-hunt exploration and many-to-many anchors. Those definitions corroborate the chosen model. They do not implement computed deduplication, graph reads or contextual coverage. Assets use one parent link and a timeless in_scope boolean; exploration is per hunt rather than a durable task spanning runs. Keep the approved richer identity/provenance/continuation contracts.

3. **Ports:** **3333 versus 3334 is not proof that one is wrong.** Official JXScout Pro docs use 3333 as the default listener and allow a different actual port; 3334 is the rig's selected native JXScout ingestion listener. The legacy manifest calls 3333 ingest but launches nothing. The installed edition is now Pro 2.2.2 with the loopback listener verified. Caido 8080 can legitimately combine UI/API/proxy in another setup; this rig deliberately separates API/UI onto 8081.

4. **Topology:** legacy notes describe Chromium → Caido plus JXScout ingestion/plugin. The selected rig route is now **Chromium → Caido `127.0.0.1:8080` → target**, with **official Caido plugin 0.5.2 → JXScout `127.0.0.1:3334`**. Its bounded browser fixture verified native JavaScript ingestion. That result comes from the installed rig's observed capture, not the legacy notes or port reservations. Replay/Automate coverage and capture of independent JXScout fetches through Caido remain unverified.

5. **Chrome and JXScout commands:** the Chrome MCP entry uses @latest, lacks --browserUrl/--wsEndpoint and falsely says MCP cannot launch a browser. Official MCP can launch its own browser by default; use the approved v1.14.0 pin and explicit attach mode. The unverified OSS/fork JXScout go-install line does not install JXScout Pro v2. Do not install the catalog.

6. **MCP:** importing a pure gate function does **not** require adopting the absent engine-core proxy. The rig uses one selected adapter/native MCP path, not both. The legacy proxy's declared tools are placeholders, not available capabilities.

7. **Triage:** config.ts requires a triage profile and rejects auto-approved T3; it does **not** enforce different providers at load time. doctor compares provider strings and fails on equality. Even differing providers would not establish independent evidence review. Keep human acceptance first; extra model review remains deferred.

8. **State path:** ./.hunt is CWD-relative and differs from /home/me/rig/state, but no code currently uses dataDir to persist anything. This is a future wiring choice, not evidence that data has already been stored elsewhere. The 7878 API and 8787 console are reservations, not running services.

## Operational continuation — 2 December 2026

The licensed official JXScout Pro 2.2.2 archive is installed as me, natively activated and healthy for project `rig`; `rig-jxscout.service` is enabled and active. Its archive SHA-256 is a local receipt without a verified published upstream checksum. The official plugin uses Manual `127.0.0.1:3334` with Filter in scope enabled. Native raw HTTP file storage is disabled, upstream flags are unset, and `match_full_url: true` passed the canary URL while rejecting different path, port and scheme cases. JavaScript corpus and bounded native wordlist output are verified; HTML corpus ingestion remains unverified.

Caido 0.60.0 has an authenticated UI with project `rig` selected. Both saved fixture requests/responses—HTML **2** and JavaScript **3**, HTTP 200—were retrieved with `row.id.eq:2` and `row.id.eq:3`. External SDK/API authentication and the native project UUID remain pending; the provisional locator retains host, Caido data directory, project name and request ID. The corrected launcher is deployed, `rig-chromium.service` is active as me but disabled for automatic startup, and headed Chromium is visible on the live Selkies display with proxy 8080 and loopback CDP 9222. Rendering, pointer/keyboard input and the `RIG_CAPTURE_20261202_OK` fixture marker were verified.

Pi 1.7.0 selects `github-copilot/gpt-6.1-sol`, with native authentication ready; model roundtrip, adapter MCP and investigator/method delivery remain unverified. The temporary fixture has exited, port 18080 is closed, and no external assessment target has been supplied or tested. The first Dolt dual-graph capability remains unchanged and unimplemented. See `docs/rig-capture-baseline.md` and `state/capture-baseline.json` for the retained evidence and limits.

## What to carry forward

Retain only the already agreed concepts: explicit context required before dispatch, native references with provenance, separate observations/interpretation/review, typed durable graphs and anchors, and clear incomplete/blocked outcomes. Implement them in the selected small milestone with existing Pi/tool facilities.

Do not adopt the broad catalog, Postgres archive, five-attempt requirement, independent-provider mandate, simulated specialist plan or unimplemented engine-core architecture as new phase-one requirements. A real integration exercise on the user's chosen target remains distinct from these 26 synthetic unit tests.

