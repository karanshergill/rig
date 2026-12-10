# rig

General blackbox web application security testing rig. Methods are added one approved increment at a time. XSS remains the first planned behavior pilot.

Runtime account: `me`. Root directory: `/home/me/rig`. Capture integration verification: 3 December 2026, 00:05 IST.

## Current state

Five increments are implemented:

1. **Engagement onboarding:** the main Pi process creates or reopens the workspace and native Caido project/preset. At `/rig start`, it also reports whether Boston’s running JXScout service is listening locally and using this engagement’s recorded collection. Scope is still edited in Caido and confirmed separately.
2. **Caido to JXScout ingestion for `clever`:** the official plugin checks native Caido scope and forwards included responses to the JXScout `clever` collection. A controlled local included/excluded test passed.
3. **Manual case notes and file links:** an operator can save and reopen cases, link an existing local file, and look up every case about that file. These actions do not start a model turn in the main agent or publish a finding.
4. **Automatic saved-capture audit:** a separate, tool-free Pi reviewer checks enrolled cases against their saved capture-filter receipts. It does not browse, replay traffic, or accept a case on a human’s behalf.
5. **Browser tools for Pi:** Pi reaches MCP servers only through pi-mcp-adapter. In a Pi session started in `/home/me/rig`, the adapter's `mcp` tool gives the model Chrome DevTools MCP's 33 browser tools; the server attaches to Boston's Chromium on first use. A real session called `list_pages` this way on 7 December. Investigator instructions and investigator access to Caido and JXScout are not set up yet.

Caido is the only editable target scope. The `clever` project currently has one preset, with two inclusion entries and three exclusion entries at verification. The onboarding state is `scope_reviewed`. The included/excluded lists stay in Caido; saved engagement metadata contains native references and workflow state.

JXScout Pro 2.2.2 runs as `me` under the existing `rig-jxscout.service`, listening on `127.0.0.1:3334`. Its native project is `clever`, at `/home/me/rig/workspaces/clever/jxscout`. The official Caido plugin 0.5.2 remains in manual mode with Filter in scope enabled. JXScout accepts all assets forwarded by that plugin, without another target host list. Raw HTTP file storage is off.

Automatic chunk and source-map discovery is **mandatory** and on for every collection (since 7 December). JXScout itself requests the chunks and source maps that captured scripts reference, at most one request per second. These requests go directly to the referenced host, not through Caido: Caido's scope does not filter them and Caido keeps no record of them. Scope control for them is deferred.

The [RIG feed hook](docs/rig-caido-jxscout.md#optional-rig-feed-hook) is **optional and disabled**. Leave it off unless the operator explicitly asks to enable it. Normal capture and discovery do not need it.

Caido request IDs **5** and **6**, in project `clever`, are the final local fixture evidence. Both were saved with HTTP 200; only request 5 matched native scope and entered JXScout's corpus and native wordlist. The scope was unchanged, the temporary DNS rewrite was removed, and the local fixture stopped. This was a local integration check; external target assessment has not started.

The plugin uses Caido's implicit/default matcher, without a specific preset ID. Behavior with additional presets is not established. Collection association uses the service's project argument and is not automatic engagement switching. Independent JXScout fetch routing and scope handling remain a later increment.

## Use the main agent

Run `rig` as `me`, then `/rig start <engagement>`. The JXScout message is a point-in-time check: it compares the local service process and its listener with the selected workspace’s saved collection binding. If the service is stopped, the collection differs, or its identity cannot be proved, do not rely on new capture for this engagement. RIG does not start the service or switch its collection. You can still review scope and existing records. `/rig status` shows stored onboarding state; it does not repeat the live check.

The user edits and saves scope in Caido. `Scope ready` refreshes Pi's scope readback. The JXScout plugin consults native Caido scope when processing each intercepted response; no copied list is synchronized.

The current association and verification are saved in `workspaces/clever/collection.json`. Its discovery fields describe the 2 December verification, which ran with discovery off; `state/jxscout-discovery-20261207T152527Z.json` records the change to mandatory discovery. The next implementation increment follows the user's explain-then-approve workflow.

### Save and open a case

In an interactive `rig` session, enter `/rig case save`. Check the displayed engagement and Caido project. Enter the question, expected result, completed steps (one per line), observed result, and the existing Caido request IDs. Optionally enter the filename of a JSON evidence receipt in this workspace. RIG checks the receipt's project and records its SHA-256, not its contents. The form uses the stored onboarding binding, not a live scope lookup.

Confirm Save and keep the returned `rigcase-…` ID. In a fresh `rig` session with the same project active, enter `/rig case open <case-id>`. The read-only view shows the ordered steps, result, evidence references, and `awaiting_review` state. Use the page choices to read longer notes; Esc closes the view. Case commands are terminal-only and are not agent tools.

The private store is `state/cases/.beads`; it is separate from the historical pilot and the earlier plain Dolt repository. Setup as `me`: `node setup/install-case-store.mjs` verifies and installs the local pinned Beads 1.3.4 binary without downloading anything. It does not reset an existing store. `cd onboarding && npm run test:cases` exercises the native writer in a disposable database. A missing acknowledgement is not retried automatically.

### Link a case to a captured file

Use `/rig case link <case-id>` in the active, reviewed engagement. Choose a file listed in the case's saved receipt, or enter the workspace-relative path of an existing file in the bound JXScout `static_assets` directory. Confirm the link. No URL is fetched and no file contents are copied into Beads.

`/rig case open <case-id>` lists the linked files; `/rig case asset <asset-id>` lists the cases about one file. Within a project, the same exact path reuses the same asset ID. Each case link preserves the SHA-256 and size of the bytes linked at that time. Identical bytes at a different path are a different file record. Linking does not change the case result, evidence receipt, or review state.

On an existing installation, `node setup/install-case-store.mjs` adds the missing `asset` and `anchor` record types without resetting the store.

### Inspect one saved file privately

In the Pi terminal, use `/rig case evidence <engagement> <case-id>` and choose a linked or receipt-listed file revision. The engagement name is a check against the active project, not a command to switch projects. The viewer checks the file’s SHA-256 and the JXScout project binding, then displays stored words or matches for that exact file. Use **Show matches**, **Show words**, or select a row for its full value. An indexed file with zero rows is distinguished from a missing file or index.

This is a local terminal view, not a model tool. It does not run analysis, enable the feed, call a provider, or send target requests. Match values may be sensitive. The original request, file and native index remain in their respective stores.

### Automatic review of a saved capture

Opening `rig` opens Pi; it does not check the last engagement’s case store or submit a model review. In that Pi session, first run `/rig start <engagement>`, then review the native scope in Caido and confirm it with `/rig scope-ready` or `Scope ready`. Only a successful readback for the selected project and scope enables its enrolled saved-capture audits. Status, case viewing and model-issued onboarding calls do not authorize them.

Confirmation checks existing assignments immediately. While that session remains confirmed, a session-local check picks up later assignments every two minutes. Starting another engagement, ending the session or reloading Pi clears the permission; a reopened session must select and confirm again. There is no standalone review command or systemd review timer. The reviewer does not start a live assessment or repeat a completed submission.

The case’s Beads task must select `rig_capture_review_method=capture-corpus-audit/1`. Existing notes are not selected just because they say `awaiting_review`. To enroll **future** notes for a specific receipt, a workspace owner can create a private `saved-capture-review.json` with `version: 1`, its exact `projectId` and `scopeId`, the `receiptName`, and `method: "capture-corpus-audit/1"`. Remove the policy to stop enrolling new notes. The selected version is stored with each eligible case.

The v1 instructions are [methods/capture-corpus-audit-v1.txt](methods/capture-corpus-audit-v1.txt). Their exact bytes must match both the application's approved SHA-256 and the revision saved with the case. A missing or changed file stops the check before Pi starts; the terminal tells you why and clears this session’s review permission. Restore the approved file and confirm scope again. Editing the text does not approve a new version.

The reviewer sends the saved question, native request IDs and scope membership, two corpus file counts, the receipt digest, and the fixed method to `github-copilot/gpt-6.1-sol`. It does not send HTTP bodies, URLs, operator notes, filenames, or the whole receipt. It classifies the recorded corpus only, not the live system. A private `state/capture-reviews/<case-id>/result.json` records the validated answer and delivery evidence. An attempt without a result requires inspection: it is not automatically sent again. Neither an answer nor a failed delivery changes the human review state.

Immediately before sending, Pi’s complete instruction and user messages must match the approved text and the exact quoted case question, with no tools or continuation. The reviewer reopens the saved assignment and method at that boundary. Its result records the method revision, the question and instruction digests, and the digest of the transmitted user message; it does not copy the question into the result. This check applies only to the saved-corpus reviewer.

## Inspect one page in the dashboard

On **Engagements → Page observation**, RIG automatically displays the latest in-scope **RIG visit** captured in the active Caido project. The request and response IDs are outputs, not fields to fill in. An explicitly initiated RIG visit uses its own unique `RIG-PageObservation/<UUID>` user agent. A caller that knows the visit token can resolve that exact receipt rather than the newest one; duplicate matches are not attributed.

An explicit visit can link directly to the dashboard with `?pageVisit=<UUID>`; this never switches projects and never falls back to a different visit.
For a document deliberately opened in a proxied browser, choose **Browser visit**. Only user-activated top-level document GETs qualify, not background requests, frames or images. The card checks for updates while visible and does not reread the body of an unchanged capture. Neither mode opens or replays a page, follows links, or starts an investigation.

The card shows the response title and static HTML links as **referenced, not visited**. CSS and JavaScript visibility are not verified. Use the project, request and response IDs and the exact HTTPQL filter to find the original exchange in Caido. When a response cannot be inspected, the card explains why instead of treating it as proof of no links.

## Documents and evidence

- `docs/rig-caido-jxscout.md`: current ingestion setup, acceptance results, native behavior, limits, and saved-state locations.
- `workspaces/clever/caido-jxscout-verification.json`: final local test evidence and native Caido references.
- `state/caido-jxscout-installation.json`: configuration changes, ownership, and backup location.
- `state/jxscout-discovery-20261207T152527Z.json`: mandatory chunk and source-map discovery: settings before and after, backups, and the Step 03 check afterward.
- `state/step0-mcp-route-20261207T160435Z.json` and `state/step0-chrome-devtools-tools-20261207T160435Z.json`: step 0 proof of the MCP route and the 33 browser tools with their schemas; the Pi session record is in `state/step0-mcp-session-20261207T160435Z/`.
- `docs/rig-engagement-onboarding.md`: onboarding commands and scope ownership.
- `state/onboarding-pi-check.json` and `state/onboarding-native-check.json`: historical live onboarding validation, including 20 Pi RPC assertions.
- `state/integration-checkpoint.json`: current integration status.
- `docs/rig-setup.md` and `docs/rig-desktop.md`: foundation installation and default desktop access.
- `docs/rig-capture-baseline.md` and `state/capture-baseline.json`: earlier loopback capture evidence in the original `rig` project.
- `docs/rig-final-review.md`, `docs/rig-decisions.md`, and `docs/legacy-bundle-review.md`: source reviews and prior design decisions.
- `setup/`: host-specific setup and validation scripts, with configuration backups.

## Preserved foundation and earlier baseline

Pi 1.7.0, Caido 0.60.0, Selkies 2.2.1/XFCE, and the headed Chromium setup remain installed. Their earlier runtime and authentication checks are recorded in the foundation documents. The Pi model roundtrip and natural-language tool choice remain unverified. The original plain Dolt database is separate from the manual Beads case store.

The original Caido `rig` project and JXScout data at `/home/me/rig/data/jxscout` are preserved. Earlier HTML request 2 and JavaScript request 3 belong to that original Caido project, not to the new `clever` fixture run. Historical JXScout canary URL rules apply only to the old collection and are not the current collection policy.

Earlier Claude artifacts remain available for comparison: [methodology revision 96](https://claude.ai/artifact/BHVyGY7VZvpc9yKuLe5YSx#0944be3a-b460) and [phase-1 whiteboard](https://claude.ai/artifact/LuHfKW4J1DMAwpe5zr8pQS). This increment did not edit those artifacts or create the new whiteboard.
