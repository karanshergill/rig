# Repository Guidelines

## Project Overview

RIG is a VPS-based workbench for black-box web application security research, with autonomous investigation as the goal. The implementation lives in `/home/me/rig` on the VPS. This local directory holds the guide, references, and coding-harness configuration.

## Architecture & Data Flow

The VPS implements engagement onboarding and scope-filtered capture. The Pi onboarding extension creates or reopens a workspace linked to a native Caido project. Caido owns the editable scope; workspace metadata stores references rather than a second scope list. A local fixture verified that the Caido-to-JXScout integration admitted an included response and excluded the other. That check did not exercise an autonomous assessment.

JXScout's automatic chunk and source-map discovery is mandatory and on for every collection. JXScout makes those requests itself, directly to the referenced host: Caido's scope does not filter them and Caido keeps no record of them. Scope control for them is deferred.

The RIG feed writer on Boston (`onboarding/jxscout-feed.mjs`) is separate from discovery. It is **optional and disabled**. Leave it unregistered in both shared and per-project JXScout settings unless the operator explicitly asks to enable it. Neither `/rig start` nor `/rig scope-ready` is an opt-in.

At Step 03, `/rig start <engagement>` reports whether the local JXScout service and the selected workspace’s collection match. This is a passive check of the running process, its listener and the saved binding—not an ingestion test or an automatic collection switch. A warning concerns new capture, not the availability of previously saved evidence.

Manual case notes on the VPS use `/rig case save` and `/rig case open <case-id>` in the Pi terminal. They store operator observations and scoped references in `state/cases/.beads`; they do not change scope, start a model turn, or repeat a capture.

`/rig case link <case-id>` attaches an already-captured local file; `/rig case asset <asset-id>` shows cases that share its record. Case Open shows the reverse links. Asset identity is project- and path-specific; the hash recorded on each link identifies the file revision, not a new network observation.

`/rig case evidence <engagement> <case-id>` opens a private Pi terminal view of a linked or receipt-listed file’s stored JXScout words and matches. The engagement must already be active and the file must match its saved SHA-256. It does not switch projects, enable the feed hook, or put values in the model conversation.

Opening RIG never scans or submits saved cases. In the same Pi session, `/rig start <engagement>` selects the project and `/rig scope-ready` confirms its native scope. Only then does the separate, tool-free reviewer check cases enrolled for `capture-corpus-audit/1`, immediately and on a session-local timer. Switching engagements or leaving the session revokes that permission. The answer is in `state/capture-reviews/<case-id>/result.json`; `awaiting_review` refers to the human decision.

The saved reviewer checks `methods/capture-corpus-audit-v1.txt` against the method ID and SHA-256 on the case and the fixed application approval. Missing or changed instructions stop submission and are reported in the terminal. Pi must prepare the exact quoted question and approved instructions with no tools. This is not an assignment mechanism for a tool-using investigator.

## Key Directories

- **Local:** the guide, reading list, review, and omp configuration are at the root. `coverage/` contains the source-section appendices, not application code.
- **VPS:** `bin/` holds launchers and desktop helpers; `onboarding/` holds the Node modules, Pi extension, and their tests.
- **VPS:** `config/systemd/` holds service definitions, `setup/` provisioning and verification scripts, `workspaces/` engagement data, and `docs/` and `tests/` design notes and recorded checks.

## Development Commands

Neither root has a `package.json`. On the VPS, `bin/rig` is the Pi launcher. Run `npm test` from `/home/me/rig/onboarding` for the core unit tests (`node --test test/*.test.mjs`); this does not run the separate Pi extension tests in `onboarding/pi-tests/`. There is no root build or lint command.

From the same directory, `npm run test:cases` tests the case writer against real Beads in a temporary database. It requires the pinned binary installed by `setup/install-case-store.mjs`.

## Code Conventions & Common Patterns

- Use relative links for local files and upstream URLs for tool references.
- VPS onboarding uses `.mjs` modules and a TypeScript Pi extension (`onboarding/rig-onboarding.ts`). The main launchers are shell wrappers; provisioning and desktop helpers use Python.
- Keep credentials out of configuration, documentation, and examples.

## Important Files

- [WATCHDOG.yml](WATCHDOG.yml) — local advisor configuration for oh-my-pi (`omp`), not RIG. Use `/advisor configure` → **Project** to edit it.
- [references.md](references.md) — add background reading under **Articles** and external projects under **Code Repositories**. These links are references, not dependencies.
- [resource-review.md](resource-review.md) — compares the systems, identifies what RIG could adopt, reject, or defer, and indexes the per-source audit in its coverage appendix.
- [rig-flowchart.stx](rig-flowchart.stx) — the full lifecycle in native Tern Canvas (**Open canvas file…**). Start at **P0: Verify the tools and assignment**. The **P0–P7** build milestones and P0 details come first; the separate **01–14** operating workflow follows. Use Board for tasks. Tern saves edits with the session; refresh the project snapshot when the flow changes and tie shipped behavior to the [Boston test records](resource-review.md#what-the-vps-evidence-supports).
- On the VPS, `README.md` describes the implemented increments; `docs/rig-final-review.md` records design decisions and deferred work. Do not treat the design document as a list of shipped features.

## Runtime/Tooling Preferences

The VPS workspace is `/home/me/rig` under account `me`. Its documented runtime is Node.js `24.23.0` with npm `11.21.3`. The following tool references are not installation requirements for this local directory.

- [Pi](https://docs.pi.dev/latest) extensions: [pi-subagents](https://github.com/tintinweb/pi-subagents), [pi-mcp-adapter](https://github.com/nicobailon/pi-mcp-adapter), and [context-mode](https://github.com/mksglu/context-mode).
- Browser tools: Chromium and Chrome DevTools MCP.
- Caido: [quickstart](https://docs.caido.io/app/quickstart/), [guides](https://docs.caido.io/app/guides/), [tutorials](https://docs.caido.io/app/tutorials/), [reference](https://docs.caido.io/app/reference/), [concepts](https://docs.caido.io/app/concepts/), and [troubleshooting](https://docs.caido.io/app/troubleshooting/).
- [Jxscout Pro V2 tutorial](https://docs.v2.jxscout.app/docs/tutorial/) and [Beads repository](https://github.com/gastownhall/beads).
- [REA (Reverse Engineer Anything)](https://github.com/morluto/rea) — an MCP server for inspecting application behavior and native binaries.

## Testing & QA

On the VPS, `onboarding/test/` covers core logic and `onboarding/pi-tests/` covers the Pi extension. `tests/beads-first-20261202/run-01/summary.json` records a Beads persistence fixture; `docs/rig-caido-jxscout.md` records the scope-filtering check. These are historical results, not current service-health or end-to-end coverage guarantees.

For local documentation edits, check relative links. For advisor changes, review omp's startup or editor warnings; omp validates its own configuration.