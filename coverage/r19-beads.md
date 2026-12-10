# R19 · Beads

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/gastownhall/beads)

**Corpus.** Pinned GitHub HEAD c9d5848a9f844883f269ec59442bb95a0fdc5311. Full pinned raw UTF-8 files, read passively; no software, services, examples or tests run. Markdown units are all body headings in source order (the title owns the opening prose); title from front matter + introduction if no H1. Empty parent headings retained as navigation. Fenced examples are not headings. Cross-checked a fence-aware line scan against an independent CommonMark heading parse after stripping wrapper tags/front matter; panels checked separately in raw body. README 15 headings including both nested headings (security and schema). Also entire linked Dolt, sync, dependencies/gates and IDE guides plus native backup, issue restore and corruption recovery documents. The supplied resource is the repo; the wider docs site, every adapter, release and CLI subcommand are not a part of this outline. No independent restore, crash, auth, concurrency, or RIG outcome is claimed.

**Accounting.** 8 page/section sets; 134 units. Prior missing → documented: 112; prior partial → documented: 13.

<a id="p01"></a>
## P01 · README.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/README.md) · 15 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | bd - Beads | Describes persistent Dolt-backed issue and dependency state across sessions and machines. This serves task coordination; it is not a record of why a reviewer believes a claim. |
| P01.002 | M | D | Quick Start | The CLI installs once, while initialization can edit project guidance and install several IDE integrations. Installation of a hook is distinct from an agent actually receiving its context. |
| P01.003 | P | D | Features | SQL history and graph links coexist with ephemeral messages and summarization of old closed issues; descriptive links need not block work. |
| P01.004 | P | D | Essential Commands | Claiming assigns ownership and marks work in progress atomically. Remembered project facts can be injected later; a missing exact-key lookup fails without writing a new fact. |
| P01.005 | P | D | Hierarchy &amp; Workflow | Deferring a parent hides direct children from ready work. After expiry a writable read can wake the parent; a read-only view may still omit those children. Separate contributor planning can live outside the source repo. |
| P01.006 | M | D | Installation | Supports macOS, Linux, Windows and FreeBSD. An upgrade across a remote-backed schema migration requires coordination: one designated clone migrates, others bootstrap; binary replacement alone is not sufficient. |
| P01.007 | M | D | Security And Verification | Release checksums and workspace configuration trust are separate. A repo .env cannot choose executable helpers or interpolate shell secrets; mail-delegate selection belongs to user configuration. |
| P01.008 | P | D | Storage Modes | Embedded is the single-writer default; server mode supports concurrent writers. Dolt history synchronizes separately from source branches. The JSONL issue export is neither canonical sync nor a backup. |
| P01.009 | M | D | Schema Version Guard | An older binary that opens a newer schema normally refuses. Already-running services and some previews do not repeat the open-time check, so a successful preview is not compatibility proof. |
| P01.010 | M | D | HTTP Backend (experimental) | Experimental HTTP differs from local mode: lists can span multiple snapshots, some atomic operations are refused, and sent writes are not retried after ambiguous timeout. A server URL and project pin are stored separately from host-bound credentials. |
| P01.011 | M | D | Compacting Claude Rules | Rule compaction previews dropped lines and keeps only selected directives in a composite; applying saves originals to backups. This is not issue-history or transcript compaction. |
| P01.012 | M | D | GitHub Issues Sync | External issue identity is repository-qualified. Uncertain repository resolution can stop sync rather than advancing a cursor that might skip changes; moving an issue is distinct from renaming its repo. |
| P01.013 | - | N | Community Tools | Curated directories of third-party tools, not included or endorsed test results. |
| P01.014 | M | D | Git-Free Usage | Git hooks and repo discovery are optional. Disabling Git operations in stealth mode does not itself disable Dolt network synchronization. |
| P01.015 | - | N | Documentation | Links to official manuals and community/contributor material; selected data, recovery and integration guides are mapped separately. |

<a id="p02"></a>
## P02 · docs/core-concepts/sync-concepts.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/core-concepts/sync-concepts.md) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | P | D | Sync Concepts — opening | Query results and writes come from the local Dolt database; the export is downstream of that state. |
| P02.002 | M | D | The Wire Format | On a Git-backed remote the issue history uses its own Dolt ref. Fetching the source branch does not by itself bootstrap the issue database. |
| P02.003 | M | D | What JSONL Is For | JSONL is upsert-only interchange. Missing records cannot encode whether issues were deleted, pruned, omitted or never present. |
| P02.004 | M | D | Export Lag | The export interval is a minimum between refreshes, not a deadline. Without another eligible write it can lag indefinitely; the staleness check compares IDs, not field contents or backup integrity. |
| P02.005 | M | D | Hooks | A staged Beads path can trigger pre-commit export refresh but does not push history. Checkout/merge JSONL import is a legacy fallback when no Dolt remote is configured. |
| P02.006 | M | D | Repair | Recovery starts from the chosen authoritative local database. Publishing a shared remote setting and bootstrapping elsewhere is not equivalent to combining arbitrary exports. |

<a id="p03"></a>
## P03 · docs/cli-reference/backup.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/cli-reference/backup.md) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | bd backup — opening | Dolt-native backup preserves tables, branches, history and the working set. Automatic backup is conditional in embedded mode and off by default for shared servers; an unmanaged proxied server can refuse it. |
| P03.002 | M | D | bd backup init | Registering or changing a filesystem/cloud destination is configuration; data reach it only on a subsequent backup sync. |
| P03.003 | M | D | bd backup remove | Removing the backup destination unregisters it without erasing the existing backup at the destination. |
| P03.004 | M | D | bd backup restore | Database restore expects initialized storage and a native backup; overwriting an existing database requires explicit consent. An issues JSONL is not valid input here. |
| P03.005 | M | D | bd backup status | Reports last backup status, not a test restore. |
| P03.006 | M | D | bd backup sync | A backup sync sends all branches/history, with atomic replacement documented to keep the previous backup when synchronization fails. |

<a id="p04"></a>
## P04 · docs/cli-reference/restore.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/cli-reference/restore.md) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | bd restore — opening | Issue restore displays a pre-compaction snapshot by default; applying it restores fields and steps down the compaction level. Without a snapshot the history reconstruction is display-only, unlike a full database restore. |

<a id="p05"></a>
## P05 · docs/recovery/database-corruption.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/recovery/database-corruption.md) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Database Corruption — opening | Diagnoses unavailable, locked and unreadable stores before changing them; embedded and server state can be in different directories. |
| P05.002 | M | D | Symptoms | A stopped server, a live lock and an engine journal error are different failure classes and have different recovery sources. |
| P05.003 | M | D | Lock errors after an interrupted command | The kernel releases dead-process locks. A leftover pathname alone does not establish contention, and deleting engine lock files risks harm. |
| P05.004 | M | D | Engine won't open | The doctor cannot rebuild an unreadable engine journal. Recovery copies from a readable source into fresh storage; automatic repair is bounded by workspace/path rules. |
| P05.005 | M | D | 1. Stop everything that uses the store | A shared server may host unrelated projects; stopping a shared writer is a coordinated operation, not confined to one project. |
| P05.006 | M | D | 2. Preserve the damaged store | Resolve the effective location, preserve both store and configuration, and keep the damaged copy outside a server data directory so the server does not try to open it. |
| P05.007 | M | D | 3. Recover into a fresh store | Choose the newest trusted source. When none exists, retain the damaged copy; initializing empty storage does not recover data and stale inputs omit later work. |
| P05.008 | M | D | From a Dolt remote | Bootstrap should plan a real clone or import. A plan to create an empty database is not recovery, and a remote pull cannot repair a store that cannot open. |
| P05.009 | M | D | From a Dolt-native backup | Restore compatibility belongs to the actual reader engine, not whatever standalone CLI happens to be installed. A newer backup may not be readable by an older engine. |
| P05.010 | M | D | From a JSONL export | A JSONL issue export can reconstruct records in a fresh store, not Dolt history; keep the original export as a separate source. |
| P05.011 | M | D | 4. Verify the recovered data | Compare recovered issues and counts to the trusted source. A passing database health diagnostic is not content comparison or confirmation of the findings referenced by those issues. |
| P05.012 | M | D | Prevention | Batching can reduce engine churn; a shared server can support concurrent writers. Neither repairs a damaged journal, and neither replaces a fresh backup or remote copy. |

<a id="p06"></a>
## P06 · docs/getting-started/ide-setup.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/getting-started/ide-setup.md) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | IDE Setup — opening | The integration guide dates its review and names its implementation sources; it describes delivery of issue context, not evidence of a particular model session. |
| P06.002 | M | D | How `bd setup` Works | Per-tool recipes choose repository versus user files and hook types. Multiple recipes can coexist and can have different authority and visibility. |
| P06.003 | M | D | Template Profiles | Templates can be full, minimal with a runtime context hook, or skill-based; a full section is preserved when a minimal tool shares the same file. |
| P06.004 | M | D | Policy Profiles | Template length is separate from handoff authority. Conservative mode does not grant remote writes, a maintainer profile requires delegation and current user restrictions take precedence. |
| P06.005 | M | D | Managed Sections | Version, profile and hash markers detect stale managed text. Removal addresses a recipe’s managed section, not arbitrary surrounding project policies. |
| P06.006 | M | D | Claude Code | The Claude integration supplies context on start/resume and after compaction; an existing plugin hook can suppress duplicate installation. Global instructions and project guidance have different readers. |
| P06.007 | M | D | Manual Setup | Manual setup wires a session-start event to the same JSON envelope rather than providing a separate persistence mechanism. |
| P06.008 | M | D | Cursor IDE | Cursor uses a per-turn rule, shared skill and lifecycle hooks; the global install lacks a file-based global rule and an existing process may need a restart. |
| P06.009 | M | D | Gemini CLI | The Gemini hook needs a structured envelope; user-level instructions apply across projects, unlike project-local settings. |
| P06.010 | M | D | Aider | Aider separates a machine-facing instruction file from a human quick reference; the human is expected to run suggested commands. |
| P06.011 | M | D | AGENTS.md Tools: Factory, Mux, OpenCode, Codex | Managed project sections can be independent of the physical data directory in worktrees, and tools already open may need restarting to load changes. |
| P06.012 | M | D | GitHub Copilot | Copilot CLI uses a plugin plus project instructions, whereas VS Code uses an MCP server configured per project or user; these are different integration surfaces. |
| P06.013 | M | D | Context Injection with bd prime | Priming emits a short workflow reference plus project status and stored memories. A host may truncate the visible hook output even when it has saved the full result. |
| P06.014 | M | D | MCP Server (Alternative) | MCP is an alternative for environments without shell access; the guide estimates higher schema overhead and protocol latency, not superior task outcomes. |
| P06.015 | M | D | Custom Recipes | Saved custom recipes are limited to paths inside their installation directory, including symlink resolution; out-of-tree destinations require a different explicit output choice. |
| P06.016 | M | D | Git Hooks | Git hooks support export compatibility and commit attribution; an agent identity trailer is not independent human sign-off. |
| P06.017 | M | D | Verifying Your Setup | Recipe freshness checks, standalone context generation and integration diagnostics answer different questions; none proves that a user reviewed an issue. |

<a id="p07"></a>
## P07 · docs/architecture/dolt.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/architecture/dolt.md) · 50 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | P | D | Dolt Backend for Beads — opening | The store is a version-controlled SQL database, not a Markdown plan. Its row history is separate from evidence references or human reasoning. |
| P07.002 | P | D | Why Dolt? | Dolt can merge at cell level and branch independently of Git; the later durability and auto-commit sections qualify the opening shorthand about every write creating history. |
| P07.003 | - | N | Getting Started | Parent for prerequisites and migration. |
| P07.004 | M | D | Install Dolt (Server Mode Only) | Embedded mode needs no separately installed Dolt executable. Server mode and low-level SQL workflows use a separate pinned one. |
| P07.005 | M | D | Which Dolt version to install | The guide pins the standalone CLI and embedded engine to Dolt 2.6.0 in this revision, rather than recommending arbitrary latest. The standalone binary on PATH does not change the embedded engine. |
| P07.006 | M | D | If you are already running 2.3.x | A prior 2.3.x problem is described as per-database in a running server process: a successful restart did not permanently eliminate its cause. The reported upstream diagnosis is not a local test. |
| P07.007 | M | D | New Project | Initialization chooses embedded, externally served or machine-shared storage; those choices determine who owns the running service. |
| P07.008 | M | D | Migrate from SQLite (Legacy) | The legacy SQLite migration preserves a pre-migration backup; its old built-in conversion command is no longer available. |
| P07.009 | M | D | Modes of Operation | Diagram distinguishes a file-locked embedded writer, multiple clients to one SQL server, and multiple project databases on a shared server. |
| P07.010 | M | D | Embedded Mode (Solo / Standalone) | Embedded mode pays engine startup per CLI process. Limited batched writes can share one transaction; batching is not journal repair. |
| P07.011 | M | D | Server Mode (Multi-Writer / Orchestrator) | Multiple clients use a running server; an explicitly selected server port can signal external management and disable automatic start. |
| P07.012 | M | D | Shared Server Mode | One machine-wide service can host isolated, distinctly named project databases; process sharing does not mean the projects share one issue table. |
| P07.013 | M | D | Removing a project from the shared server | Deleting a checkout does not remove its shared-server database. A dropped database may remain recoverable until shared purge; note its database name before checkout removal. |
| P07.014 | M | D | Durability and Dolt history | A committed SQL transaction in the local working set is distinct from a Dolt history commit that is visible to history and eligible to push. Physical crash durability also depends on storage honoring sync. |
| P07.015 | M | D | Maintenance — bd prune and bd purge | Prune and purge address different issue lifecycles. Live dependents and, for ordinary closed issues, references from open work can protect records from deletion. |
| P07.016 | M | D | Why a garbage collection can reclaim nothing | A default generational collection can skip old unreachable data. References from branches, tags or cached remotes can retain data even after a full collection. |
| P07.017 | M | D | Migrating Between Backends | Native backup migration preserves non-issue tables, branches, history and working set; an issue JSONL cannot reconstruct them. |
| P07.018 | M | D | Server → Embedded | Server-to-embedded restore updates project identity metadata, registers the backup destination and backfills the embedded migration tracker. |
| P07.019 | M | D | Embedded → Server | Embedded-to-server migration restores the source backup into fresh server-mode storage and verifies the result; changing connection flags alone does not transfer the data. |
| P07.020 | M | D | Backup Commands Reference | Registering a destination, copying the database, viewing status, restoring and unregistering are separate operations. |
| P07.021 | M | D | Notes | A shared Dolt remote is another migration route. The data directories remain mode-specific irrespective of where the backup lives. |
| P07.022 | M | D | Federation (Peer-to-Peer Sync) | Federation can sync independent workspaces without a central hub; the guide says peer credentials are encrypted and stored locally. |
| P07.023 | M | D | Dolt Remotes | Server-visible remotes are registered via the store; changing only the filesystem CLI configuration may not appear to the running server. |
| P07.024 | M | D | Push/Pull | SQL remotes remain authoritative; a local CLI transport mirror may be created for credentialed or Git transports. Source-code refs and Dolt history refs stay separate. |
| P07.025 | M | D | List/Remove Remotes | Listing or removing a configured remote changes connectivity information, not the identity of records already in the local database. |
| P07.026 | M | D | Contributor Onboarding (Clone Bootstrap) | A fresh checkout can bootstrap an existing issue database from the Dolt data ref. An explicitly configured remote takes precedence over origin auto-discovery. |
| P07.027 | M | D | Verifying Bootstrap Worked | Suggested checks separately inspect the issue list and version-control working state after bootstrap; neither compares the evidence behind a task. |
| P07.028 | - | N | Troubleshooting | Parent for failure diagnosis. |
| P07.029 | M | D | Server Not Running | In server mode a refused connection calls for checking whether the expected server is running, not assuming the database is corrupt. |
| P07.030 | M | D | Bootstrap Not Running | An empty list immediately after a clone can indicate missing bootstrap. The corruption runbook separately cautions to preserve existing stores with unique work before recovery. |
| P07.031 | M | D | Database Corruption | Diagnostic repair cannot reconstruct a broken journal, and embedded diagnostics support a narrower set than server mode. |
| P07.032 | M | D | Already Committed `.beads/dolt/` to Git | Removing an accidentally tracked engine directory from current Git tracking is different from removing copies in prior Git history. |
| P07.033 | M | D | Lock Contention (Embedded Mode) | Embedded mode serializes writers with file locking; sustained concurrency may require changing storage mode, not bypassing locks. |
| P07.034 | M | D | Configuration Reference | The sample config separates auto-commit, storage mode and server address; authentication is provided separately from shared project YAML. |
| P07.035 | M | D | Environment Variables | Server authentication, remote sync authentication and history policy use different settings. Specifying a server port also declares management responsibility. |
| P07.036 | M | D | Credentials File | Server passwords can be selected by effective host and port; an explicit environment password takes precedence over that per-endpoint file. |
| P07.037 | P | D | Dolt Version Control | Database version history is maintained independently of Git; the history of an issue edit and that of the corresponding code change may differ. |
| P07.038 | M | D | Auto-Commit Behavior | Normal embedded writes record history by default; server mode defaults off. Some direct-server config writes can succeed with a warning when their separate history commit is refused. |
| P07.039 | M | D | Server Management (Orchestrator) | A managed service has its own lifecycle and endpoint, separate from each individual client command. |
| P07.040 | M | D | Standalone-to-managed-city handoff | Conflicting standalone and managed endpoints can point at different stores with the same name. The warning diagnoses divergence; preserving the old copy until imported counts are checked matters. |
| P07.041 | M | D | Data Location (Orchestrator) | The example separates machine-level hosted data from individual checkouts and keeps separate databases per project. |
| P07.042 | M | D | Central Dolt Server (macOS LaunchAgent) | On macOS a persistent service may outlive clients and serve several projects; it is not just another embedded instance. |
| P07.043 | M | D | Why Not `brew services start dolt`? | A generic package-manager service may omit the configuration file argument; installing the right binary does not guarantee the intended runtime settings. |
| P07.044 | M | D | Setup with a Custom LaunchAgent | The custom service example ties a pinned executable to an explicit configuration, persistent directory and log files; clients must point at the same instance. |
| P07.045 | M | D | Advanced Dolt Usage | Direct database tools operate on the selected physical data directory, which differs between embedded and server mode. |
| P07.046 | M | D | Branching | A database branch can isolate issue-state changes independent of the source tree branch. |
| P07.047 | M | D | Time Travel | Historical SQL reads operate on a selected database commit rather than today’s working set. |
| P07.048 | M | D | Diff and Blame | A database diff shows cell changes; blame attributes recorded changes, not a human reviewer’s acceptance of a claim. |
| P07.049 | M | D | Migration Cleanup | The guide recommends retaining legacy SQLite backups for at least a week after validating migration, rather than removing the only fallback immediately. |
| P07.050 | - | N | See Also | Links to sync, federation, dependency and diagnostic guides. |

<a id="p08"></a>
## P08 · docs/core-concepts/dependencies.md

[Source](https://github.com/gastownhall/beads/blob/c9d5848a9f844883f269ec59442bb95a0fdc5311/docs/core-concepts/dependencies.md) · 27 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | P | D | Dependencies and Gates — opening | The graph tracks work ordering; a gate is a distinct issue that represents an external condition rather than a human narrative about it. |
| P08.002 | P | D | Adding Dependencies | An open prerequisite keeps its dependent out of the ready set; edge direction matters, including when dependencies are declared at issue creation. |
| P08.003 | M | D | Removing Dependencies | Removing an edge changes ordering without requiring either of the linked issues to be deleted or closed. |
| P08.004 | P | D | Dependency Types | Blocking, parent, conditional and aggregate edges influence readiness; a validates or discovered-from edge is an annotation, not a verified verdict or blocking requirement. |
| P08.005 | C | D | Finding Ready Work | A work item with outstanding blocking dependencies is not ready; closing them releases it. This does not independently attest to the completed work. |
| P08.006 | P | D | Viewing Blocked Issues | The blocked view names both the work and its blockers, so an absent ready item need not have been lost. |
| P08.007 | - | N | Visualizing Dependencies | Parent for graph views. |
| P08.008 | M | D | Dependency Tree | Direction, depth and status can filter a dependency tree; a view with omitted edges is not necessarily the stored graph. |
| P08.009 | M | D | Dependency Graph | Layers express dependency ordering and opportunities for parallel work, not guarantees about resource availability. |
| P08.010 | M | D | Dependency List | Direct dependency listings can filter relation type and direction without changing any edges. |
| P08.011 | M | D | Cycle Detection | The guide distinguishes checking the existing graph for cycles from rejection of a cycle at write time. |
| P08.012 | M | D | Cross-Repo Dependencies | External capabilities resolve against configured projects at query time. An unavailable or unconfigured project remains blocking; storing an external ID need not mean it was verified. |
| P08.013 | M | D | Gates | A gate mediates between Beads work state and an external condition such as time, CI or review. |
| P08.014 | M | D | The Problem Gates Solve | Closing a Dolt-backed issue can precede code review or merge. A gate represents that separate condition explicitly. |
| P08.015 | M | D | Gate Types | Distinguishes a merge, successful CI result, elapsed timer, remote issue closure and human decision; they are not interchangeable evidence. |
| P08.016 | M | D | Creating Gates | Automatic gate definitions identify the expected object or interval, whereas a human gate need not carry an external run ID. |
| P08.017 | M | D | Wiring Gates into Dependencies | A gate prevents dependent work only when linked into the graph; its existence as an issue is not itself ordering. |
| P08.018 | M | D | Checking Gates | A gate check may close satisfied conditions or flag failed ones for attention; a failed condition is not quietly accepted. |
| P08.019 | M | D | Listing and Inspecting Gates | The default listing shows open gates; including closed gates or viewing a single gate serves a different audit question. |
| P08.020 | M | D | Manual Resolution | Manual resolution or override can include a reason; it should not be described as a CI result. |
| P08.021 | M | D | Discovering CI Run IDs | A CI gate created before a run exists can later attach to a run using commit, branch and time heuristics, so selection is not intrinsic identity. |
| P08.022 | M | D | Automating Gate Checks | CI steps, scheduled checks and session hooks are different opportunities to observe a changed condition; evaluation is not necessarily immediate. |
| P08.023 | - | N | Recipes | Parent for worked examples. |
| P08.024 | M | D | PR Merge Gate (Common) | The example waits for a merge rather than treating an author’s local completion as proof the change is available to the next task. |
| P08.025 | M | D | CI Gate Before Deploy | The deployment example makes one specific CI run a prerequisite; it is not a claim that all tests or environments passed. |
| P08.026 | M | D | Epic with Ordered Phases | Hierarchical grouping under an epic and explicit ordering of phases are separate relationships; sibling membership does not order work. |
| P08.027 | - | N | See Also | Pointers to related Beads guides. |

