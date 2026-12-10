# RIG resource review

Open the [RIG lifecycle flowchart](rig-flowchart.stx) in **Tern → Open canvas file…**. Start at **P0: Verify the tools and assignment**, beside its status checklist. Follow **P0–P7** for the build plan; section B expands P0’s saved-evidence work. To use RIG on Boston, go to section C and follow the separate **01–14** workflow. Its steps do not trigger build milestones.

## Comparison in plan order

RIG’s goal is an autonomous black-box security researcher. Its first custom milestone is smaller: **can someone reopen a case and tell what was done, on which asset, with what evidence, and what is still undecided?** The Boston plan (`docs/rig-final-review.md`, §§4 and 7) says this milestone need not find a vulnerability. `docs/rig-decisions.md` calls for shared asset identities and separate case histories; the later `docs/rig-beads-first-test.md` selects Beads with embedded Dolt for the next increment.

| Existing plan | What the resources or paper contribute | What Boston demonstrated |
|---|---|---|
| **Starting point: open the right engagement and check its collection.** | [Caido owns the scope preset](coverage/r13-caido-guides.md#p37). [Trace37][ecosystem] distinguishes *where* work is allowed from *which actions* are allowed. The paper addresses neither decision. | **Built and tested.** Step 03 checked that the local JXScout service and the `clever` collection matched. This did not switch collections or authorize capture. A separate earlier capture test showed that Caido saved #5 and #6 but only the in-scope #5 reached JXScout. On 8 December the same split held over HTTPS with real Chromium and a disposable, licensed JXScout collection. |
| **Step 0: give the reviewer the complete task and chosen method; prove the tool route and the original records are usable.** | [Trace37][ecosystem] distinguishes written instructions from tools. The [paper’s harness](reference-docs/2611.05306v1.pdf#page=7) supplies the task up front and lets the model read supporting documents selectively. | **Partly done.** The tool-free reviewer received the exact saved question and approved method; missing or changed instructions stopped it before model setup. Separately, two Pi sessions answered the same synthetic saved case correctly from either the whole record or selected excerpts. The earlier adapter check reached Chrome DevTools MCP. None of these tests was a live investigator handoff: the installed `/rig` commands have no action that assigns a case to a tool-using investigator. The [investigator handoff plan](#investigator-handoff-plan) sets out that step. |
| **Steps 1–3: save a case, reopen it, then reuse an asset without repeating the capture.** This is the first custom feature, not another storage service. | In [Trace37’s Caido account][proxy], several views can refer to one observation. [Beads](coverage/r19-beads.md#p02) stores the work record; the [JXScout asset](coverage/r18-jxscout.md#p04) and original Caido exchange remain separate things. | **Manual workflow built and tested.** A fresh Pi process reopened the note with its ordered steps and unfinished review state. Two cases linked to one saved file, and lookup worked in both directions. That proves these relationships, not the entire state model in the plan. |
| **Step 4: after an interruption, know what actually finished.** | [Trace37’s handoff](coverage/r02-hooks.md#p02) and the [paper’s threshold reset](reference-docs/2611.05306v1.pdf#page=7) describe deliberately handing over unfinished work. A recap alone cannot tell whether an interrupted write took effect. | **Planned reset tested, not crash recovery.** Pi resumed a read-only review with ten pages still unread. That test neither completed step 4 nor installed a new resume mode in RIG. |
| **Steps 5–7: evaluate outcomes, then decide what further work is justified.** | [Trace37’s case][case] distinguishes a human check from submission; [ARTEX](coverage/r06-artex.md#p08) distinguishes unexamined work from a negative result; [AntiFox](coverage/r07-antifox.md#p04) shows how a report can display “pass” without evidence of a check. The paper measured model tasks, not security findings. | **Not demonstrated end to end.** The saved case says `awaiting_review`. That is the correct record of an outstanding decision, not a failed persistence test or an accepted finding. |

**What automatic handoff now means on Boston:** `rigcase-1nb` asked “Did JXScout keep only the allowed response?” The archive reviewer sent that stored question and the selected instructions. The real model answered **yes** for the recorded corpus: one included file and zero excluded files. The receipt identified request #5 as in scope and #6 as another saved request. Those file counts do not, on their own, identify which request produced a file. Opening the case in the terminal remains a separate human action.

## Design decisions for RIG

These are proposals drawn from the references, not a list of shipped features or a replacement for the [existing plan](#comparison-in-plan-order). The plan distinguishes a human decision about specific evidence from building a separate reporting platform, which it defers.

| Decision | Proposed product behavior | Why it fits RIG |
|---|---|---|
| **Adopt: an operator-facing handoff** | When a person opens or reopens an engagement, show the owning Caido project, its scope reference, unresolved review items, and the last signed decision. Link to native evidence rather than copying it into a conversation. If scope is missing or changed, show **review required**. Opening the briefing does not initiate external activity. | Builds on Pi onboarding and [Beads work state][beads] without introducing a second editable scope list. Trace37's [handoff][hooks-diagram] explains the difference between a chronological worklog and what a person needs to resume. |
| **Adopt: one owner for each record** | Keep the original exchange in Caido, the derived asset match in JXScout, and the work decision in the engagement tracker. A dashboard, note, or notification should reference its underlying observation; duplicate delivery should not create another observation. | Fits the existing included/excluded capture fixture. The [proxy integration account][proxy] also shows why a finite deduplication history is not a guarantee across every restart. |
| **Adopt: separate drafting from publication** | A draft can cite saved evidence. Publishing a confirmed conclusion requires an identified reviewer, their decision, and the evidence revision they reviewed. Enforce that at publication, not just in the report-selection screen. A material evidence change returns the conclusion to review. | [ARTEX marks stale prose][artex-quality]; [AntiFox's input handler][antifox-input] illustrates why a confirmed-only UI default is not a publication invariant. The report writer needs access to retained evidence, not live systems. |
| **Reject: treating metadata as permission or proof** | A tool's risk label describes its capability; it does not authorize its use. A captured document, prior note, or ready task cannot expand scope. Keep **not examined**, **inconclusive**, and **verified** distinct even after the work item closes. | The [ecosystem article][ecosystem] separates target and execution policy. RIG's one-preset fixture is evidence for that configuration, not for every operation, preset, or project switch. |
| **Defer: Redis or PostgreSQL as an additional RIG memory tier** | Do not copy Mastermind's storage stack by default. Revisit a new store only for a measured concurrency, latency, retention, or recovery requirement that the existing tools do not meet. | Beads/Dolt demonstrated bounded persistence on the VPS. It has not demonstrated that a task export restores native captures, external files, or all history. |

## Scope and sources

The original [reading list](references.md) supplied five articles and two repositories; [AGENTS.md](AGENTS.md) supplied thirteen tool links. The five Trace37 articles describe one evolving system, and ARTEX and AntiFox share a predecessor. Neither group represents independent replication. The later context-management paper informs the [Pi extension requirements](#pi-extension-requirements); it is not part of the original 20-source coverage counts.

[oh-my-pi][omp], a fork of Pi with built-in subagents, was added on 8 December as a design reference for the [investigator handoff plan](#investigator-handoff-plan). Its appendix is R21, outside the 20-source baseline.

The [coverage appendix](#coverage) indexes the section notes and distinguishes documented findings, administrative material, and intentionally excluded operational procedures. Source documentation, pinned code, a historical fixture, and a result independently verified on RIG are different kinds of evidence.

## How the three research systems differ

### Mastermind: a session, a record of work, and an evidence review

The [ecosystem article][ecosystem] describes a coordinator and specialists whose roles are written as methods and personas. The four interfaces serve different purposes: a tool registry, Caido's HTTP records, browser observations, and JXScout's analysis of client code. A persona describes an intended responsibility; it is neither an authorization grant nor evidence that the assigned work was done.

The February account separates current work in Redis from longer-lived outcomes and lineage in PostgreSQL. Its in-process fallback keeps a process usable; it does not establish durability across restart. The [Caido account][proxy] explains why linked, human-readable notes also mattered. One native observation can appear in a worklog, dashboard, and notification: three presentations, not three confirmations. The event bridge remembers a **bounded** set of recent IDs.

The [six-hook explainer][hooks-diagram] and the [later twelve-hook account][evolution] are different snapshots. Saving a handoff on a documented compaction path is not the same as crash recovery. A reviewer receiving evidence without the discoverer's narrative is a separate judgment, not new evidence. In the [published case][case], it was a human who checked impact and submitted the report.

### ARTEX: a finding and a coverage account are different outputs

[ARTEX][artex] separates company-level asset knowledge from observations made in an individual task. A finding can refer to exchanges; the [coverage ledger][artex-coverage] instead compares what was examined with the categories that required an answer. The [quality renderer][artex-quality] also distinguishes a failed lookup, a missing record, and an unverified record. When the version of the supporting evidence changes, previously generated prose can become stale even if its wording still sounds conclusive.

This distinction survives import and export: a native identifier can survive a HAR round trip while headers or body fields are reconstructed. The identifiers, the set selected for export, and whether any rows were truncated all matter. [Section evidence](coverage/r06-artex.md#p06)

### AntiFox: a selected, enriched client report

[AntiFox][antifox] stores links between findings and traffic in PostgreSQL while exchange metadata lives in a separate SQLite store. An evidence entry can point to a screenshot file; the link is not the file. Its report builder combines selected findings with structured observations, enrichment, edited fields, and template defaults. A manual edit to one field does not certify every sentence in the row.

The [changelog][antifox-changes] describes a confirmed-only **UI default**. The [pinned report-input handler][antifox-input] selects a bounded set of task findings, optionally narrowed by ID; that handler does not independently require confirmed status. The [checklist renderer][antifox-checklist] can then display **pass** for an item without a recorded hit. The task population, selected report population, and checklist population are three different sets.

## Source-by-source review

### 1. Responsibility and authority

| Source | How it works | What RIG could adopt |
|---|---|---|
| [Trace37: ecosystem][ecosystem] | A written role method is separate from the adapter that exposes a tool. Target policy answers *where*; execution policy answers *what is permitted*. The source distinguishes configurable enforcement from an approval that expires without permission. | Version the fixture's acceptance criteria independently of capture code and record the actual policy decision, not merely the presence of a policy. [Section findings](coverage/r01-ecosystem.md) |
| [Trace37: hooks][hooks] | The [interactive panels][hooks-diagram] distinguish a warning from a reportability gate. Human and machine logs can record the same event. The handoff panel specifically describes compaction **with custom instructions**. | Check that a saved review retains unresolved questions. Label that as a handoff test, not an unconditional restart test or human sign-off. [Section findings](coverage/r02-hooks.md#p02) |
| [Caido: Guides][caido-guides] | [Scope presets][caido-scope] match hosts/IPs, not paths. The guide says Intercept's in-scope capture consults **all defined scopes**, not just the one selected for viewing. An exchange can also be forwarded without a stored record. | Record capture settings and view selection separately. The observed result for RIG's one-preset fixture does not settle behavior with additional presets. [Section findings](coverage/r13-caido-guides.md#p43) |

### 2. Durable state and recovery

| Source | How it works | What RIG could adopt |
|---|---|---|
| [Trace37: Caido integration][proxy] | The bridge deduplicates recent message and finding identities separately. Human-readable notes, previews, and notifications refer back to native observations; a shortened preview may omit the body entirely. The SDK migration in this account was planned. | On a saved fixture, distinguish duplicate delivery from a second observation, and a partial preview from a changed original. [Section findings](coverage/r04-proxy.md) |
| [Pi][pi] | The [session tree][pi-sessions] is not identical to the active model input. Project trust selects resources rather than sandboxing the process. An end event can precede final settlement; sharing or exporting history has separate disclosure consequences. | For handoff evidence, record the branch, what the reviewer received, and whether work had settled. Document retention separately from context compaction. [Section findings](coverage/r08-pi.md) |
| [Beads][beads] | Local database commit, history commit, remote synchronization, and native backup are distinct. JSONL is upsert-oriented interchange: an absent row cannot by itself express deletion. A dependency or validation edge records a relationship, not adjudication. | In a restore fixture, check the task, evidence reference, and relevant history. Do not treat an issue export as a complete database or external-artifact backup. [Section findings](coverage/r19-beads.md#p02) |

### 3. What enters a model's context

| Source | How it works | What RIG could adopt |
|---|---|---|
| [pi-subagents][subagents] | Optional [history inheritance][subagent-context] copies active-branch text and summaries, not raw tool results; some child types do not take that inheritance. A stopped child, settled descendants, a delivered notification, and cleaned-up work are different states. Replay may reuse an old result. | Give an offline reviewer identifiable redacted artifacts. Record when an opinion reused a previous result rather than reading the artifact again. [Section findings](coverage/r09-pi-subagents.md#p04) |
| [pi-mcp-adapter][adapter] | The adapter [replaces session MCP management][pi-mcp], not the host's CLI management. A cached tool list, live connection, and authorized call are distinct. A full result can remain in a temporary file after the model receives only a preview. | Distinguish listed, connected, and fixture-verified. Include spill files in the retention boundary, not just the visible transcript. [Section findings](coverage/r10-pi-mcp-adapter.md) |
| [context-mode][context-mode] | The local index, [recovery block][context-design], host conversation, and optional hosted gateway have different data boundaries. The reported 99.4% median reduction measures raw output bytes on a selected set of large cases. A separate retrieval evaluation reports better recall alongside higher tail latency. | On saved known-answer cases, measure missed evidence, wrong answers, latency, and actual usage separately. Fewer output bytes alone does not establish cheaper or more accurate reviews. [Section findings](coverage/r11-context-mode.md) |

### 4. Observations, derived artifacts, and reconstructions

| Source | How it works | What RIG could adopt |
|---|---|---|
| [Caido: Quickstart][caido-quick] | HTTP History describes proxied exchanges; Search also includes feature-generated traffic. WebSocket messages are grouped into streams, not counted as HTTP pairs. | State the record population before quoting a count. Use RIG's known local exchange for acceptance rather than a running-service indicator. [Section findings](coverage/r12-caido-quickstart.md) |
| [Caido: Reference][caido-reference] | The [history guide][caido-edits] distinguishes originals from edits. The HTTPQL and StreamQL references contain conflicting descriptions of logical-operator precedence. The storage reference separates project databases, raw stores, write-ahead logs, and exports. | Preserve the exact grouped filter, selected rows, and edit/parent identity. Validate important selections on benign known data; a filtered export is not an instance backup. [Section findings](coverage/r15-caido-reference.md#p06) |
| [Caido: Concepts][caido-concepts] | The [instance][caido-instance], project, account, proxy listener, and optional Assistant have distinct ownership or disclosure boundaries. GUI/API authentication is not listener protection. The docs also disagree about the first Team version supporting automatic instance claiming. | Name the owning project and actual installed version; don't infer a privacy or access-control guarantee for one surface from another. [Section findings](coverage/r16-caido-concepts.md) |
| [JXScout tutorial][jx] | An original asset, formatted copy, map-derived source, optimizer rewrite, match, and retained HTTP pair are distinct. [Filesystem import][jx-offline] need not involve traffic; browser cache, retention caps, or pending indexing can leave data absent. [Old matches][jx-analyzer] may persist after a rule changes. | Label the artifact's origin and rule version. Keep **not in this capture**, **seen in source**, and **observed in traffic** distinct. [Section findings](coverage/r18-jxscout.md) |
| [REA][rea] | The historical DX-Ball comparison reports 3,205 original cases and 63 matching compiled bytes for one function. The [showcase evidence note][rea-audio] says its update checked the executable digest and **reused** saved provider results; it did not rerun the compiler and execution checks. Optional cloud-provider features also qualify the local-analysis claim. | Label original runs, reused evidence and new comparisons separately. Preserve the comparator, relevant inputs, unknowns, and the provider's data boundary. [Section findings](coverage/r20-rea.md#p03) |

### 5. Reporting, decisions, and coverage

| Source | How it works | What RIG could adopt |
|---|---|---|
| [ARTEX][artex] | An [approval][artex-approvals] can come from a human, rule, model, or system. Its [finding contract][artex-findings] and [ledger][artex-coverage] distinguish verified evidence, inconclusive retests, unexamined mandatory categories, and exclusions without reasons. Completion does not resolve these gaps. | Record actor, evidence version, coverage outcome, and end reason separately. Invalidate stale report prose rather than silently carrying forward an earlier verdict. [Section findings](coverage/r06-artex.md#p09) |
| [AntiFox][antifox] | The [report builder][antifox-evidence] prefers contemporaneous records but can use reconstructed prose. A document attached to a task can enter model context even without semantic indexing; stored document text is capped. A DOCX failure is not an automatic Markdown fallback on the report route. | Identify the selection, provenance of each passage, and output actually produced. Keep **not examined** for missing evidence and distinguish what was uploaded from what a reviewer could read. [Section findings](coverage/r07-antifox.md#p05) |

### 6. Evaluation, learning, and diagnosing failures

| Source | How it works | What RIG could adopt |
|---|---|---|
| [Trace37: private-program case][case] | The author reports two findings, 57 dead ends, and more than fifteen compactions. A human verified and submitted the report. The public example uses a tester-controlled mailbox and abstracts private details; submission is not the same as recipient adjudication. | State the control condition and who verified it. The public record does not independently establish the stronger claim for an account whose mailbox the tester cannot access. [Section findings](coverage/r03-case-study.md) |
| [Trace37: eight-week retrospective][evolution] | Prior outcomes become notes that include failures and contextual assumptions. A separate triage model sees the evidence rather than the discoverer's narrative. Enforcement changed from the February snapshot; growth in skills, hooks, or commits is not a measured accuracy improvement. | Date inherited conclusions and preserve contradictory observations. Blind a reviewer to the original verdict on a saved fixture; keep disagreements visible. [Section findings](coverage/r05-retrospective.md) |
| [Caido: Tutorials][caido-tutorials] | The worked examples demonstrate different artifact types: a colored row is an annotation, decoding is not signature verification, and Drop transfers selected records with a maximum seven-day retention window. Community lessons are not independent evaluations. | Distinguish teaching examples, reviewable fixtures, transfers, and backups. Give a retained fixture its own expected result and preservation record. [Section findings](coverage/r14-caido-tutorials.md#p20) |
| [Caido: Troubleshooting][caido-trouble] | An empty view, failed backend process, cached entitlement, or clock mismatch can produce different failures. The [log guide][caido-logs] distinguishes frontend and backend evidence; the bug-report guidance asks for the versions and timeline as well as logs. | For a failed fixture, record the component, version, time window, and redacted relevant excerpt. A blank view alone cannot establish that nothing was captured. [Section findings](coverage/r17-caido-troubleshooting.md) |

Two useful comparisons follow. A **handoff** benefits from the previous reviewer's reasoning; an **independent check** benefits from receiving the evidence before that reasoning. And an evaluation method is not an evaluation result: [ARTEX's benchmark][artex-benchmark] versions ground truth, checks that its grader can reject wrong answers, and reports denominators, while [AntiFox's README][antifox-readme] explicitly labels displayed UI data synthetic. Neither source establishes comparative accuracy.

## What the VPS evidence supports

**Boston evidence: 3, 5, 6, 7 and 8 December 2026.** These are dated checks of specific workflows, not general service-health checks. Paths in backticks below are on the VPS. Use the feature-specific receipts rather than inferring later behavior from `state/integration-checkpoint.json`.

- **Onboarding and capture:** `onboarding/rig-onboarding.ts` registers the `/rig` command and `rig_engagement` tool. `workspaces/clever/caido-jxscout-verification.json` records requests **#5 and #6**: both saved in Caido; only #5 matched scope and appeared in JXScout. This was a local fixture, not an assessment or a guarantee for every preset.
- **Step 03 JXScout check:** `state/jxscout-selection-20261207T132834Z.json` records a match from the installed `/rig start clever` against the real system service, its loopback listener, and its running project and working-directory settings. Wrong project name, wrong directory, and missing or foreign bindings did not match. The real Pi terminal showed the stopped-service warning using an isolated, inactive unit; production JXScout was not stopped or switched. This checks the destination at selection time, not the delivery of another response.
- **Mandatory discovery (7 December):** `state/jxscout-discovery-20261207T152527Z.json` records automatic chunk and source-map discovery switched on for every collection, at the operator's direction. JXScout makes those requests itself, at most one per second; Caido neither filters nor records them, and scope control for them is deferred. JXScout reloaded without a restart, and Step 03 still matched afterward. Turning it on also applied it to the three fixture scripts already saved: JXScout tried their source maps on `rig-step2-*.clever.com` hostnames that do not resolve, so every attempt failed at the DNS lookup.
- **Optional RIG feed hook — disabled:** `onboarding/jxscout-feed.mjs` can record local file revisions and analyzer matches for a bound collection. Nine isolated writer tests passed; this was not a live hook or a Pi notice test. Wordlists stay in JXScout. There is no event subscription: the hook stays off unless the operator explicitly requests activation. See `docs/rig-caido-jxscout.md` on Boston for the record format and its limits.
- **Private JXScout case viewer:** `state/private-jxscout-evidence-20261207T210457Z.json` records the installed Pi terminal showing the same one word and zero stored matches as the native JXScout CLI for the 41-byte saved file matching Caido request **#5**. A different engagement was refused before case lookup. Both readers ran with IP sockets blocked; the capture receipt, bindings, hook settings and feed were unchanged. This proves a local readback, not model access or a verdict about the file.
- **MCP route for step 0 (7 December):** `state/step0-mcp-route-20261207T160435Z.json` records pi-mcp-adapter as Pi's only MCP route; Pi's built-in MCP is off. The adapter's `doctor` reported Chrome DevTools MCP `ok` with 33 tools, and their live schemas match the adapter's cache (`state/step0-chrome-devtools-tools-20261207T160435Z.json`). A real Pi session allowed only the `mcp` tool called `list_pages` once, without error; it listed one page, matching Chromium's own count. No configuration changed: the adapter's project override has enabled the server since its 1 December approval.
- **Manual cases and shared files:** `state/manual-case-verification-rigcase-1nb.json` records saving a task, ordered steps and an observation, then opening the case in a fresh Pi process with its evidence reference and `awaiting_review` state intact. `state/asset-link-verification-rigcase-kcb.json` records two cases linked to one file record and lookup in both directions, with the browser connected and the capture and scope unchanged. The older `tests/beads-first-20261202/run-01/summary.json` is a separate persistence fixture (8 passes, 2 limitations, 4 untested cases).
- **Model access versus model input:** `state/pi-model-roundtrip-20261203T155757Z.json` records a harmless model roundtrip. `state/pi-input-scope-check-20261203T174333Z.json` is a separate **pre-send** inspection: Pi included Boston's full `AGENTS.md`; a fresh session did not include the scope rules; after explicit scope readback the next request included the two included and three excluded rules. A separate explicitly supplied saved-case example arrived intact in a user message. These checks did not establish automatic delivery of the selected method to a reviewer, model compliance, or natural-language tool choice.
- **Packages versus integration:** the inspected project settings and package inventory recorded Pi 1.7.0, pi-subagents 0.26.3, pi-mcp-adapter 7.0.1 and Context Mode 2.2.4. A package on disk, its documented behavior, and its behavior on a particular case are three different claims.
- **Saved evidence in a real main Pi session (5 December):** `state/pi-saved-evidence-review-20261205T120550Z.json` records one Pi `bash` call to an operator-supplied read-only query. In the bound `clever` project, Caido request/response #5 returned HTTP 200. Its 41-byte body and the native JXScout file had identical SHA-256 digests; the asset-specific wordlist contained the extracted word. The model's answer cited both full digests, the correct native record and a fresh tool-result witness. This exercised the installed Caido SDK and JXScout CLI, not a Caido or JXScout MCP tool. No target visit or replay was needed.
- **Saved case versus model input:** `state/pi-saved-task-handoff-20261205T205251Z.json` compares two fresh main Pi terminals. `/rig case open rigcase-1nb` showed the stored question, expected result, both recorded steps and observation across three read-only pages. It did not start a turn. After the viewer closed, the next request contained the standing project rules and a neutral audit prompt, but none of those five saved values. The control without Case Open gave the same result. Both requests were inspected before transmission; neither reached the provider.
- **Automatic delivery and real model answer (original trigger):** `state/capture-reviews/rigcase-1nb/result.json` records the former systemd timer’s call through the installed Pi model runtime to `github-copilot/gpt-6.1-sol`. The outgoing payload contained the saved question and full selected method with no tools. The provider returned HTTP 200 and the model returned a fresh delivery witness. `verification.json` records that the note, linked assets, receipt and human review state were unchanged. This historical result proves the handoff, not that RIG should review the last engagement at startup.
- **Select first, confirm scope, then review (7 December):** `state/pi-confirmed-saved-review-20261207T110629Z.json` records two enrolled QA cases in an isolated store on Boston. The previous engagement was already marked `scope_reviewed` on disk. Pi opened without reading the case store; selecting the other engagement or confirming the wrong name did not read it either. Only after a successful native scope confirmation did the selected case reach the real model (HTTP 200, fresh delivery witness, no tools). The previous engagement’s case was not attempted, and the completed production result for `rigcase-1nb` was unchanged. The old system timer was removed; later checks run only in the confirmed Pi session.
- **P0 assignment check, tool-free saved reviewer (7 December):** `state/p0-saved-assignment-20261207T220332Z.json` compares a disposable Beads case with Pi’s actual outbound request: the same 86-byte quoted question and all 1,291 bytes of approved method v1 matched their SHA-256 digests. One provider request returned HTTP 200, a fresh delivery witness, and `not-established` for an empty corpus. Removing the fixture method or appending a newline produced distinct stops: no Pi runtime setup, provider request, tool call, or attempt record. No production case was submitted.
  `state/p0-saved-assignment-20261207T220332Z-terminal.json` records both “not sent” messages in the installed Pi terminal. The terminal used a disposable project and a fixture for scope confirmation, with IP sockets blocked. This proves the operator sees the reason; it is not a live scope or target test.
- **Blind reading through a saved case (7 December):** `state/p0-saved-reading-20261207T234736Z/receipt.json` records two fresh Pi sessions on a 708-line synthetic museum ledger. Before each run, the test reopened the same Beads case, checked its receipt and file link, and verified the ledger bytes. Both answers matched the withheld entry, original value, replacement value, and supporting lines **110** and **663**. The complete record was in the first baseline request; the first selective request contained no ledger lines. The model chose seven searches and two line-window reads, receiving excerpts from 14 distinct lines.
  Peak context (input plus output for the largest model call) was **27,930 tokens with the whole record; 1,961 with selective reading**. Selective reading used five model calls rather than one and took 15.03 seconds rather than 2.54. The question, model, instructions and two read-only tools matched; Context Mode was off in both test processes. The bundle contains the precommitted key digest, per-call usage and tool traces. This was a test-only handoff for one saved case, not a new production reviewer, a speedup, or a general accuracy result.
- **P0 HTTPS capture and investigator handoff (8 December):** `state/p0-https-capture-and-handoff-20261208T114854Z/receipt.json` records real Chromium 150 loading two synthetic scripts over HTTPS through a disposable Caido 0.60.0 project with one scope preset and the official JXScout plugin 0.5.2. Both responses used TLS 1.3 under the test’s Caido intercept CA. Caido saved both with matching body digests and marked only the included one in scope. A disposable, licensed JXScout 2.2.2 collection stored that file byte for byte and indexed its word; the excluded file did not appear in the corpus or wordlist during the observation window. A first audit read the file before it matched and failed; the corrected check passed on the same collection without new traffic. JXScout’s own source-map request went straight to the fixture origin (404), outside Caido, and completed TLS although the collector had not been given the fixture CA.
  The first run stayed fully offline and stopped at JXScout’s license check before ingestion. The operator then supplied the key, the same one already installed. The second run allowed only TLS to `api.keygen.sh:443`, through a relay that checked the server name: two sessions and no other route, closed before the collector stopped. Production records, the license file and the running collector were unchanged. The installed `/rig` commands offer onboarding and manual case actions but none that assigns a saved case to a tool-using investigator, so that handoff is **not implemented** and its negative controls do not apply. This was a loopback fixture, not an assessment or a multi-preset test.
- **Blind selective reading:** `state/pi-selective-reading-20261205T195516Z.json` compares two fresh Pi sessions on the same 805-line public release record, with the question and private answer key fixed first. The baseline received the whole numbered document. The other session chose five searches and two bounded reads, saw 8.44% of the distinct numbered text, and cited both distant changes and their release headings. Both answers matched all seven facts and four citations. Context Mode was disabled in both sessions; the provider-input trace verifies that the chosen excerpts reached the model. The selective run used fewer input tokens but took longer. The receipt preserves the protocol, tool traces and test sources; no reader was installed in RIG.
- **Context Mode on:** `state/pi-selective-reading-context-mode-20261205T202515Z.json` adds a third run on the same document, question, model and answer key, starting with an empty index. Context Mode 2.2.4 shortened two read results from 14,357 bytes combined to 1,189. Both previews kept the change entries but omitted the release headings. Pi used `ctx_search` to recover each indexed source, and all seven facts and four citations remained correct. Total input was 18,407 tokens versus 15,915 with selective reading alone. This demonstrates recovery of these report-tool outputs, not indexing of Caido records or a general token saving.
- **Threshold-triggered resume:** `state/pi-resume-comparison-20261205T220042Z.json` compares full history with the [paper's threshold reset](reference-docs/2611.05306v1.pdf#page=7) on a read-only review of six releases across 22 linked pages. At 8,516 input tokens, 10 pages were still unread. In the old session Pi wrote its own 1,592-character handoff. The first request in the fresh session contained the same standing rules and tool definition, the exact original assignment and that handoff, with no old chat, tool results or provider continuation pointer. Pi opened the next unread page without rereading. Both runs passed all 23 checks, including citations from before and after the reset. The reset run stayed below its 12,000-token cap. Context Mode was off in both arms; this was a test harness, not a change to RIG.
- **Native compaction versus a clean handoff on a saved RIG case:** `state/pi-case-compaction-comparison-20261206T091109Z.json` uses six redacted sources for `rigcase-1nb`. Each branch started from the same conversation after three sources and an operator correction. At 1,625 tokens, stock Pi did not auto-compact; a separate default `/compact` returned “session too small.” To exercise Pi’s real summarizer, one test branch reduced only its recent-message budget to 256 tokens. The native summary plus retained messages, the paper-style fresh session, and ordinary Pi all scored 27/27 with no rereads. Total input, including any summary generation, was 21,382, 17,793 and 19,072 tokens respectively. The native branch retained the file-link record; the clean handoff carried its revision in the recap. Neither reset improved accuracy on this case, and neither was installed as a RIG default.
- **Attribution:** The inspected VPS artifacts did not establish that RIG implements Trace37's independent triage, ARTEX's or AntiFox's coverage rules, or REA's reconstruction checks. They are reference designs, not demonstrated RIG features; this does not establish that the capabilities are absent.

## Pi extension requirements

For a review of **already saved material**, separate what the reviewer needs from how Pi might provide it. The [plan comparison](#comparison-in-plan-order) sets the order; the [Boston receipts](#what-the-vps-evidence-supports) identify the exact checks.

**Acceptance checks for the automatic handoff:** The original real case established that Pi received the exact saved question and pinned instructions and returned an answer. The selection-order check established **when** that is allowed: `/rig start <engagement>` and a successful `/rig scope-ready` for that same engagement in the same Pi session. A saved `scope_reviewed` value, an `awaiting_review` case, or an old timer is not permission. No one has to open the case or paste its question.

- **Deliver the selected instructions.** The saved-capture reviewer uses a fixed, versioned method and the single-call Pi model runtime, not an extension that can invoke shell or browser tools. Other Pi options include [reusable prompts](https://cdn.jsdelivr.net/npm/@earendil-works/pi-coding-agent@1.7.0/docs/prompt-templates.md), [explicit skills](https://cdn.jsdelivr.net/npm/@earendil-works/pi-coding-agent@1.7.0/docs/skills.md), and [child preloading](coverage/r09-pi-subagents.md#p01); [inherited chat history](coverage/r09-pi-subagents.md#p06) does not copy raw tool results. The live result does not demonstrate these other routes. Earlier methodology revision 96 was not used. Case Open remains a human viewer; automatic scope reinsertion and natural-language tool choice were deferred.
- **Retrieve an original record.** [A cached MCP tool list](coverage/r10-pi-mcp-adapter.md#p01) is not a working evidence reader. The Boston adapter listed 33 cached browser tools, none connected at the time of inspection; the native evidence check used the Caido SDK and JXScout CLI instead. A temporary guard restricted the command and a network block restricted the CLI. Those protections are not properties of Pi’s general shell. A maintained read-only lookup is an option if reviewers need it, not a shipped connector; native retrieval through MCP was not demonstrated.
- **Read a large input.** [Section 4 of the paper](reference-docs/2611.05306v1.pdf#page=11) keeps the original outside the conversation and lets the model select passages. On Boston’s public release document, full and selective reading both recovered all seven facts and four citations; selective reading used less input but took longer. [Context Mode](coverage/r11-context-mode.md#p01) is optional for finding passages: its previews omitted two headings, which Pi recovered from the index, and total input was higher than with selective reading alone. Search can locate evidence; cite the original passage or file revision.
- **Continue a long conversation.** [Pi’s built-in compaction](coverage/r08-pi.md#p38) retains a summary and recent messages. [Section 2.4 of the paper](reference-docs/2611.05306v1.pdf#page=7) instead starts fresh with the original task and a recap written in the old conversation. In the short Boston case, ordinary Pi, a forced native summary, and the paper-style reset all scored 27/27; ordinary Pi needed no reset. The long read-only test shows the reset can work, not that it should be the default. The paper also tried [resetting after every action](reference-docs/2611.05306v1.pdf#page=14), with results that varied by model; that was not a Boston test. The paper’s estimated prices are not Boston billing data.

## Investigator handoff plan

**Planned, not built.** No installed `/rig` command assigns a saved case to an investigator that can use tools ([8 December receipt](#what-the-vps-evidence-supports)). This section plans that step. [oh-my-pi][omp] (omp) serves as a design reference: it is a fork of Pi, and its subagent code was read at one pinned revision ([R21](coverage/r21-oh-my-pi.md)). It is not installed on Boston. This plan does not propose installing it, and writing the plan changed nothing on Boston.

### What the handoff must satisfy

These requirements come from Boston’s own records (`docs/rig-decisions.md` and `docs/rig-final-review.md` §7), not from omp.

- **One investigator.** One runs at a time, on one method, and a person accepts or rejects what it reports.
- **Exact assignment.** The investigator receives the saved question and the selected method unchanged, and their SHA-256 digests are recorded. A missing or changed method stops the run before any model call.
- **Session permission.** A run needs `/rig start <engagement>` and a successful `/rig scope-ready` in the same Pi session. Switching engagements or leaving the session ends it.
- **No step per case.** A person supplies the target and scope before the work and decides on findings after it. Between those points RIG starts and orders the runs itself, as the saved-capture reviewer already does for enrolled cases.
- **Content is data for RIG’s tools.** Pages, responses and saved notes cannot widen scope or change the instructions. With omp’s shell, that stops at the shell: a page can steer a command.
- **Native citations.** Evidence is cited by its owner: Caido project and request ID, or JXScout file and SHA-256.
- **No silent pass.** An empty result is not a negative finding. Untested, blocked and inconclusive work stays visible.
- **Methods that can be reviewed later.** Every method revision is kept unchanged, with when and why it changed and which runs used it. Each run’s own approach is kept with the run. This requirement is the operator’s, added on 8 December.

### What Boston has installed

Read from the installed files on 8 December; the documented sources are [R08](coverage/r08-pi.md) and [R09](coverage/r09-pi-subagents.md). None of this was exercised for an investigator.

- **Versions:** Pi 1.7.0 with `@tintinweb/pi-subagents` 0.26.3, `pi-mcp-adapter` 7.0.1 and `context-mode` 2.2.4.
- **Subagent settings:** `.pi/subagents.json` allows one subagent at depth 1. Default agents, workflows, scheduling, mentions, package agents and the fallback agent are off, and a malformed agent file stops startup. No agent definition or skill directory exists yet.
- **Definition files:** pi-subagents loads `.pi/agents/<name>.md`. A definition can list built-in tools, single extension tools and single MCP tools, choose which extensions load, cap turns, persist its session, and supply the system prompt. pi-subagents wraps that prompt in its own header and environment block.
- **Starting a run from code:** another extension can start a subagent with the in-process event `subagents:rpc:spawn`, passing the prompt itself. Unknown option names are dropped without an error, and a spawn that does not set `isBackground` starts regardless of the concurrency limit.
- **Skills:** a named skill that cannot be found is replaced by a note in the prompt, and the run continues.
- **Per-call veto:** a Pi `tool_call` handler can block a call, and in the installed code a handler that throws also blocks it. Once a definition exists, the main session’s model can call the `Agent` tool for it with a prompt of its own.
- **MCP:** the configured servers are `chrome-devtools`, served through the adapter, and `caido`.
- **Case database:** cases are stored with Beads 1.3.4 on embedded Dolt, a version-controlled database in which each write is a commit.
- **Git:** version 2.53 with `ssh-keygen`, so a revision can carry an SSH signature that Boston verifies. Neither `/home/me/rig` nor `methods/` is a Git repository today.

### What oh-my-pi contributes

Each row cites the omp behavior it draws on. Adopting a behavior means building it on the installed Pi packages, not taking omp code.

| Decision | Proposed behavior for RIG | Why |
|---|---|---|
| **Adopt: one reviewed file defines the role, and code computes its tools** | Define the investigator once in `.pi/agents/`, naming every built-in, extension and MCP tool it may use. Keep the definition in RIG’s repository with its SHA-256 fixed in RIG’s code, as a method is, and refuse to start when the file pi-subagents reads differs. | omp builds a child’s tool list from its definition, and a malformed restriction yields no tools rather than all of them ([R21 P01.003](coverage/r21-oh-my-pi.md#p01), [P03.001](coverage/r21-oh-my-pi.md#p03)). pi-subagents re-reads agent files during a session and then only warns, so the check has to be RIG’s. |
| **Adopt: grant MCP tools one by one** | List exact `mcp__<server>__<tool>` names, never a whole server, and record the tool list the provider actually received. | omp narrows a child’s MCP servers to those its spawner had ([P03.007](coverage/r21-oh-my-pi.md#p03)). A configured or cached tool list does not show what a session was given. |
| **Adopt: a result is a validated record, and a missing one is a failed run** | The investigator reports through one RIG result tool with a fixed schema. A run that ends without a valid call is stored as incomplete. Before storing, code re-reads every cited Caido request and file digest and marks any that does not resolve. | omp fails a run on a schema violation or a missing result ([P05.002, P05.003](coverage/r21-oh-my-pi.md#p05)) and tells the parent that a child’s claims are unverified ([P02.005](coverage/r21-oh-my-pi.md#p02)). pi-subagents cannot force its own structured-output call. |
| **Adopt: one generation with its own transcript** | The investigator cannot start agents. Its session is saved with a link to the operator’s session, and the receipt stores that session’s ID rather than a copy. | omp allows one generation by default and gives each child a session file that records its parent ([P03.003](coverage/r21-oh-my-pi.md#p03), [P02.003](coverage/r21-oh-my-pi.md#p02)). Boston already sets depth 1. |
| **Adopt: limits enforced by the host** | Cap turns in the definition. RIG enforces a time limit and a count of calls that reach the target, and records why a run stopped. | omp stops a child at 1.5 times its request budget but sets no time limit by default ([P04.004, P04.005](coverage/r21-oh-my-pi.md#p04)). |
| **Adopt: a per-call veto that blocks when unsure** | A RIG `tool_call` handler checks each investigator call against the run’s tool list, scope and limits. A call it cannot decide is blocked. | omp turns a failed or timed-out handler into a block ([P09.001](coverage/r21-oh-my-pi.md#p09)), and installed Pi blocks when a handler throws. |
| **Reject: an assignment written by a model** | Only RIG’s code starts an investigation, from a saved case, and it assembles the prompt from the saved question and method. The main model’s own `Agent` call for this role is blocked. | In omp the spawning model writes each child’s task text ([P02.001](coverage/r21-oh-my-pi.md#p02)). RIG requires the saved bytes. |
| **Adopt: the start check as the boundary** | RIG’s code starts each run; the model cannot. Every call RIG supplies still passes the veto, and a shell call passes as one call, whatever it runs. | omp children run unprompted, and the parent’s approval of the spawn is the only boundary ([P04.001](coverage/r21-oh-my-pi.md#p04)). |
| **Adopt: a shell, and state its cost** | The investigator runs Pi’s bash as `me`, as omp’s reviewer declares `bash`. The plan no longer claims read-only: the shell’s effects are recorded, not contained. | omp calls “Bash read-only” prompt text, and says an approved command keeps the shell’s filesystem, network and subprocess access ([P01.008](coverage/r21-oh-my-pi.md#p01), [P04.003](coverage/r21-oh-my-pi.md#p04)). |
| **Reject: inherited context and ambient tools** | The investigator gets no parent conversation, no skills, and no extension tool it was not given by name. The method travels in the prompt, not as a skill. | omp admits extension tools unless a session is restricted and passes the parent’s credentials to the child ([P03.006](coverage/r21-oh-my-pi.md#p03), [P02.004](coverage/r21-oh-my-pi.md#p02)). The installed skill loader continues when a skill is missing. |
| **Reject: parallel agents that message each other** | One investigator, with no channel to other agents or other Pi processes. | omp defaults to 32 children at once, lets any agent message another, and lets other instances read agent outputs ([P04.006](coverage/r21-oh-my-pi.md#p04), [P08.001, P08.003](coverage/r21-oh-my-pi.md#p08)). RIG has one browser. |
| **Defer: checkout isolation, revival after a restart, several roles, a model per role** | Revisit after the first investigator passes. Revival belongs with the interruption milestone (P4). | omp’s isolation separates a checkout, not traffic ([P07.002](coverage/r21-oh-my-pi.md#p07)), and its revival rebuilds a child from a saved contract ([P06.002](coverage/r21-oh-my-pi.md#p06)). Neither addresses a request that may already have been sent. |
| **Defer: moving Boston from Pi to omp** | Keep the pinned Pi packages. | Boston’s receipts are for Pi 1.7.0 and its extensions. Each omp default above would need turning off and checking again, and nothing in this plan requires it. |

### Method store

A method, in this plan, is the short set of rules for one kind of test: what a run may do, what counts as proof, and how evidence is cited. The reviewer’s existing method is an example and is about 1,300 bytes long. A method is not the approach. The investigator works out its own approach for each case, and nobody writes or approves that in advance.

Methods ship with RIG and are followed automatically. Nobody writes or approves one while RIG runs. Each is a file in RIG’s own repository with its SHA-256 fixed in RIG’s code, as the reviewer’s method is today. A model drafts it while RIG is being built or updated, and installing that version of RIG puts it into force. One general method covers any test, so a run never waits for a specific one; specific methods add tighter proof rules for particular kinds of test.

The investigator cannot change a method while it runs. That one restriction keeps three things true. The tool does not decide what it may do to a real target. The investigator cannot lower its own standard of proof. And a page it reads, which is controlled by whoever runs the target, cannot rewrite its rules. Boston’s first increment also excludes automatic rewriting of methods.

Git holds RIG’s code and methods, and Beads holds the runs. Git is the usual tool for versioned text and shows line-by-line differences between revisions. Beads already holds the cases that runs belong to. [Backlog.md](https://github.com/MrLesk/Backlog.md) was considered and is not the store. It keeps documents as Markdown files that its commands edit in place, takes its history from Git, and would add a second task tracker beside Beads. It could be added later as a browser view of the same repository.

Each item marked *checked* was run on 8 December on Boston with the installed Git and Beads, offline, on disposable copies that were then deleted. Nothing was written to the real case store.

- **Methods are files in RIG’s Git repository.** A change is a commit with its reason in the message. *Checked:* a 19 KB file with mixed line endings and a trailing newline was read from a commit byte for byte, with line-ending conversion switched off for the repository.
- **Every run checks its method.** RIG compares the method’s SHA-256 with the value fixed in its code and stops when the file is missing or differs. Boston’s 7 December check showed both stops for the reviewer’s method.
- **Each run names its revision.** The run record in Beads stores the method’s SHA-256 and the commit ID of RIG’s repository, and an entry in Beads’ append-only provenance log binds the case to that commit. *Checked:* asking the log which cases used a commit returned the case.
- **The approach is recorded, not prescribed.** Before acting, the investigator states what it will try and why. Its result records what it tried, what it skipped and why it stopped. Both are saved with the run in Beads, where a later change leaves a trace, so the approach can be reviewed afterwards.
- **A reviewer uses ordinary Git.** *Checked:* the log listed each revision with its date and reason, and the difference between two revisions showed the changed line.
- **A second copy is one file or one push.** *Checked:* an integrity check of the repository passed, and a single file holding its whole history was created and verified.

A later review can then answer four questions: which revisions of a method exist and what each said; when and why each changed; which runs used a given revision; and what approach each run took.

### Build order

Each step ends with a dated receipt on Boston. Steps 0 to 3 use disposable projects and synthetic fixtures, as the earlier checks did. None touches a real target.

| Step | Work | Evidence before the next step |
|---|---|---|
| **0. Observe the installed route** | Change nothing in RIG. Use the real model, with made-up content, in a throwaway project whose sessions have only the tools the test needs. With a throwaway definition that has no target tools, record what a child session really gets: which extensions load there and whether RIG’s handlers run; whether a `tool_call` handler sees MCP calls made through the adapter and through codemode; and what the provider request contains (the tool list is not in it on this path); whether the main model’s `Agent` call can be blocked; and what a second spawn does. | A receipt with each observation. If the veto cannot see every call, or the saved bytes do not arrive unchanged, build the child session with Pi’s SDK instead, as the tool-free reviewer already calls the model directly. |
| **1. Hand off with local tools** | Build the [method store](#method-store) and add the first investigator method to it. After scope is confirmed, RIG starts the investigator itself on each case enrolled for a method, one at a time, as it starts the saved-capture reviewer today. No command names a case. Before each run, code checks this session’s engagement and scope confirmation, that the case belongs to that engagement, that the method and the definition match the SHA-256 values fixed in RIG’s code, and that no run is active. Code assembles the prompt. The tools are a search, a bounded read over the case’s linked file, Pi’s bash, and the result tool. The run is stored under `state/investigations/<case-id>/<run-id>/`, and the case stays `awaiting_review`. | On a synthetic case with a withheld answer, the request’s input contains the exact question and method bytes, and the stored result validates with citations that re-read. The provider payload does not expose the tool list (step 0), so the receipt records the definition’s list and the calls observed. The receipt names the method’s SHA-256 and RIG’s commit, and Beads lists the run under that commit. The stored run lists every bash call with its command, exit code and output. Nothing starts when RIG is opened or an engagement is selected without confirming scope, and a case that is not enrolled is never picked up. Each of these stops a run before any model call and shows its reason: a missing method, one changed byte in a method, a changed definition, the wrong engagement, a run already active. A spawn started by the model is blocked, an engagement switch ends the run, and a run with no result is stored as incomplete. This completes the P0 handoff. |
| **2. Add native reads** | Grant named read-only Caido tools for the bound project. | The veto sees every call. A tool outside the list and a request ID outside the project are refused, and cited requests resolve by ID. |
| **3. Add the browser on the loopback HTTPS fixture** | Grant named Chrome DevTools tools. The veto compares each navigation target with the scope read from Caido at confirmation. | The investigator loads the included host and cites Caido request IDs that resolve. Navigation to the excluded host is blocked before it is sent. The call limit and the time limit each end a run. |

A real target is the P5 decision and is not part of this plan.

### Step 0 findings

Checked on Boston on 8 December (UTC) in a throwaway project. The harness and the copied credentials were deleted afterwards; the receipt and its evidence are in `state/step0-route-20261208T1932Z/`.

- **The veto sees the child.** A project extension loads in the child session by default, and one `tool_call` handler saw the main session’s `Agent` call plus the child’s `ctx_resume`, the adapter’s `mcp` gateway call and the inner `mcp__echo__echo`.
- **Blocking works.** Refusing the main session’s `Agent` call started no child session and sent nothing to the MCP server.
- **Do not list what `*` already includes.** Adding the extension path to the definition loaded it twice, and every handler ran twice.
- **Two names for one MCP tool.** The definition selects the gateway alias (`echo_echo`); the session sees `mcp__echo__echo`.
- **MCP project servers need a user-global policy.** The adapter reads `settings.projectServers` from `PI_CODING_AGENT_DIR/mcp-adapter.json`. `--agent-dir` alone is not seen by the adapter, and the setting in `settings.json` or `mcp.json` is ignored.
- **The provider hook does not expose the tool list.** On the Copilot path its payload has `model`, `input`, `stream` and cache fields, no `tools`, and no system text. The receipt records the calls that happened, not a declared tool list.
- **A second spawn was not tested.** RIG’s start lock is the boundary; the package’s queueing was not observed.

The check is kept at `onboarding/pi-tests/route-fixture/`. Set `RIG_ROUTE_FIXTURE=1` and run `run.sh`; it builds a temporary project and agent dir, asserts two sessions and one child MCP call, and deletes them. It passed on 8 December in that form.

The installed route is kept. The SDK fallback named in step 0 is not needed for the veto.

### What the operator sees

The operator asked for a dashboard in the shape of [Paperclip](https://github.com/paperclipai/paperclip): a board of work, a live view of each run, a lasting record of what happened, and the counts that show when a run should stop. RIG gets that as its own read-only page over its own records. Paperclip itself is not installed.

Four things in Paperclip conflict with this plan. Its Pi adapter, `pi_local`, runs Pi with `read`, `bash`, `edit`, `write`, `grep`, `find` and `ls` enabled by default ([docs](https://docs.paperclip.ing/reference/adapters/pi/)), which is the shell the plan withholds. It wakes agents from heartbeats and scheduled routines, which Boston's first increment excludes. It keeps tasks in its own embedded PostgreSQL, so every case would exist twice. And its telemetry is on by default. Its licence is MIT and its layout is what this plan copies.

| Paperclip | RIG |
|---|---|
| Task board, one column per state | Cases: enrolled, running, awaiting review, accepted, rejected |
| Run transcript with a card per tool call | Each call, allowed or blocked with the reason, from step 1’s event log |
| Activity log with actor and time | An append-only event file under `state/` |
| Usage and budget per agent | Calls used against the limit, time used, tokens used |
| Approvals inbox | `awaiting_review` cases, the list `/rig case open` already shows |
| Agent paused or stopped | The run stopped, its reason, and the last recorded call |

- **One small process.** Node’s standard library, no UI framework and no build step, on `127.0.0.1:9091` as `me`, reached through an SSH tunnel the way the desktop’s 9090 is. No new public port.
- **Reads only.** `bin/bd --readonly` for cases and runs (checked on 8 December: it refuses writes), `state/` files directly, and the append-only event file. No second database.
- **Live without polling.** Server-sent events that follow the end of the event file, so the page updates as a run acts.
- **No writes at first.** A later pause button calls RIG’s own code; nothing writes the case store directly.
- **Nothing secret on the page.** No tokens, no external assets, no telemetry.

The page has five views: the case board; one case with its question, method revision and runs; a live run with its approach, calls and counters; the activity log; and a health strip for the four services and the method and definition hashes.

Because the investigator runs as `me`, the page marks run records as unverified against the run: it lists every bash call it saw and states that what happened inside a command is not shown.

Build order: **D0**, the board over today’s cases and reviewer results, which needs no investigator. **D1**, the run view and activity feed, built with step 1 because step 1 writes the events. **D2**, the first controls (pause a run, accept or reject a finding), each through RIG’s code.

### The investigator’s shell

Following oh-my-pi, the investigator runs as `me` with Pi’s bash. The boundary is the code that starts a run, not the shell.

- **Same account.** No separate account and no root step. The definition lists every tool it may use, including `bash`, as omp’s `reviewer` declares `bash`; omp’s children run headless with `yolo`, the parent’s spawn approval being the boundary ([P01.008](coverage/r21-oh-my-pi.md#p01), [P04.001, P04.002](coverage/r21-oh-my-pi.md#p04)). RIG’s equivalent is its start check: enrolled case, confirmed scope, matching method, no active run.
- **Recorded, not contained.** omp’s documentation says an approved command keeps the shell’s filesystem, network and subprocess access ([P04.003](coverage/r21-oh-my-pi.md#p04)). The veto therefore checks the tools RIG supplies and stores each bash call with its command, exit code and output; it does not check what the command does.
- **What that accepts.** The investigator can write `state/` and RIG’s code. The method check catches an edit that leaves the constant alone, not a method and its constant changed together. Run records and the case store are as trustworthy as the run, and the dashboard says so.
- **Runaway is reduced, not closed.** A run’s shell can start as a transient user unit (`systemd-run --user`) with a kill-on-end control group, a memory cap and a task cap, so its children die when the run ends. The account can undo that.
- **Persistence stays open.** As `me`, it can write `~/.config/systemd/user` units and a crontab. Lingering is off, so user units do not start at boot (checked on Boston, 9 December); a crontab would still run.

A separate account would have solved record tampering, dashboard trust and persistence. The operator chose omp’s model instead and accepts them.

### Limits to keep in view

- **The veto sees tool calls, not traffic or shell effects.** Requests a page makes by itself, redirects, and JXScout’s own chunk and source-map requests are not tool calls. A bash call is one call: the veto can refuse it and record the command, not what the command does. Caido’s scope classifies traffic: on 8 December the excluded fixture host was still served and recorded. This plan does not contain network traffic.
- **A started call is not a sent request.** A tool-start event shows an attempt. Cite the Caido record.
- **The dashboard shows records, not traffic.** A blocked line proves the veto refused a call. It does not prove what a target received; that evidence stays in Caido.
- **Receipts must describe what was sent.** pi-subagents re-reads agent files and accepts unknown spawn options without an error, so the digests and tool list in a receipt come from the outgoing request, not from files on disk.
- **Read, not run.** The omp rows and the installed-package bullets come from reading source. Step 0 exists because none of it has been observed in a child session on Boston.
- **This plan runs saved cases; it does not create them.** Today a person saves each case. For the investigator to choose its own next test, it would propose a case that code checks and saves before any run. Boston’s first increment excludes an autonomous scheduler, and this plan does not add one.
- **Methods are as protected as RIG’s code.** Any process running as `me` can change both. The investigator is now such a process. A changed method stops the next run, because its SHA-256 no longer matches, but a process that also changed the value in the code would not be caught.
- **Run records live in Beads, and some of its commands erase what a review needs.** `bd compact` and `bd flatten` squash the commit history, and `bd gc`, `bd prune` and `bd delete` remove records. None is run on the case store. Its automatic backup is off on Boston, where the store has no remote and no backup setting, so backups are run deliberately.
- **Steps 0 to 3 stop at reading and browsing, and the shell is uncontained.** Real testing also needs the investigator to send altered requests, through Caido so that each is recorded. It may run its own scripts, as `me` with the shell’s full access; that is omp’s model, and this plan does not contain it.

### Decisions for the operator

The plan assumes these defaults. Each can be changed before step 1.

1. **Route:** the installed pi-subagents, started by the RIG extension, with Pi’s SDK as the fallback named in step 0.
2. **Tools:** following oh-my-pi, the investigator runs as `me` with Pi’s bash under a per-agent tool list. RIG’s start check is the authorization boundary; the shell’s effects are recorded, not contained. The separate account is rejected.
3. **Main session:** its present access to browser and Caido tools is unchanged. Only the investigator is restricted.
4. **Dashboard:** RIG’s own read-only page, Paperclip-shaped and served on loopback, not Paperclip itself. It shows RIG’s records and adds no second database.
5. **Model:** the same model as the main session, pinned in the definition.
6. **Limits:** the turn, time and call limits are the operator’s to set at step 1. None is proposed here.
7. **What may be sent to the model provider:** a tool-using investigator sends tool results, such as file contents and responses, to the provider. Today’s evidence viewer deliberately keeps those values out of model conversations. Step 1 uses synthetic content only; the operator decides before step 2 which real evidence an investigator may read.
8. **What starts active testing of a real target:** confirming scope alone, or one explicit go for the session. The engagement tool today tells the model to wait for approval before any target testing. Steps 1 to 3 use fixtures, so this can wait until P5.
9. **Method store:** methods ship with RIG in one Git repository and Beads holds the runs, as set out under [Method store](#method-store). These defaults can be changed. RIG’s code is not in Git today, so the repository is created when the store is built. A second copy is kept, and where is the operator’s choice. The reviewer’s existing method stays as it is. Signed approvals are not used. They were tested on 8 December, when Git on Boston accepted a trusted signature and refused an untrusted or missing one, and can be added later if proof of who approved a revision is wanted. Backlog.md is not installed.
10. **Who writes a method:** a model drafts it while RIG is built or updated, starting from Boston’s existing decisions, which already state the proof rule for XSS. The investigator may propose a change in its result. A proposal is stored and takes effect only if a later RIG update includes it.
11. **Read-only rules:** making RIG’s code and methods read-only for the `me` account would stop any model on Boston from changing them. It needs root only when RIG is updated. The plan does not include it.

## Coverage

Follow a source below for its ordered section notes. The status columns distinguish gaps in the prior review from material documented in this one.

### How to read the map

- **Before:** `C` covered, `P` partly covered, `M` missing, `-` not scored in the prior review (administrative, excluded, or not comparable). Baseline: the 20-row review before this pass, SHA-256 `0f9b0ad3f934344f2cd09a005d5475ffb0ad77a8452d3281e3d0cbb911f3c018`. These are editorial judgments, not accuracy measurements.
- **Now:** `D` documented from source content; `N` navigational or administrative; `X` intentionally excluded or bounded where the procedures would supply attack replication or autonomous operational guidance; `U` unavailable or indeterminate source content. Exclusion is not a judgment that a general-purpose tool is inherently offensive.
- IDs such as `P01.003` mean page/part 1, section 3 in source order. A range of IDs accounts for consecutive excluded sections without turning the map into a procedural index. `D` means a documentary claim was reviewed, **not** that software was run or a guarantee independently established.
- **Corpus:** the original 20 entry points, plus [oh-my-pi](coverage/r21-oh-my-pi.md) (R21), added on 8 December 2026 after the baseline. Article bodies include the embedded hooks explainer. Documentation portals include first-party chapters in their collection navigation. Repository chapters identify the primary README revision and list the additional first-party documents or selected code contracts actually inspected. Each chapter states how headings, opening text, FAQs or panels were counted and which material was not traversed. R21 counts individual code contracts rather than headings, and its Prior entries are all `-`.
- Page/part totals are counts of inspected sets, not necessarily distinct URLs. A heading, a bounded code contract, and an FAQ answer are not equal amounts of evidence. Translations, unrelated outbound sites, videos, dependencies, every source file, and historical revisions are not implied by these counts.

### Section accounting

| Source / detailed appendix | Pages or parts | Units | Prior M → D | Prior P → D | D | N | X | U |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [R01 · Mastermind ecosystem](coverage/r01-ecosystem.md) | 1 | 41 | 7 | 12 | 24 | 0 | 17 | 0 |
| [R02 · Mastermind hooks](coverage/r02-hooks.md) | 2 | 9 | 0 | 4 | 6 | 2 | 1 | 0 |
| [R03 · Private-program case account](coverage/r03-case-study.md) | 1 | 16 | 0 | 6 | 8 | 1 | 7 | 0 |
| [R04 · Caido integration account](coverage/r04-proxy.md) | 1 | 36 | 9 | 6 | 20 | 0 | 16 | 0 |
| [R05 · Eight-week retrospective](coverage/r05-retrospective.md) | 1 | 22 | 1 | 4 | 7 | 0 | 15 | 0 |
| [R06 · ARTEX](coverage/r06-artex.md) | 10 | 124 | 94 | 13 | 107 | 13 | 4 | 0 |
| [R07 · AntiFox](coverage/r07-antifox.md) | 14 | 75 | 56 | 11 | 68 | 6 | 1 | 0 |
| [R08 · Pi documentation](coverage/r08-pi.md) | 43 | 628 | 559 | 24 | 586 | 42 | 0 | 0 |
| [R09 · pi-subagents](coverage/r09-pi-subagents.md) | 6 | 124 | 91 | 7 | 99 | 8 | 17 | 0 |
| [R10 · pi-mcp-adapter](coverage/r10-pi-mcp-adapter.md) | 10 | 115 | 87 | 16 | 103 | 12 | 0 | 0 |
| [R11 · context-mode](coverage/r11-context-mode.md) | 23 | 227 | 203 | 17 | 220 | 7 | 0 | 0 |
| [R12 · Caido: Quickstart](coverage/r12-caido-quickstart.md) | 25 | 37 | 28 | 2 | 31 | 5 | 1 | 0 |
| [R13 · Caido: Guides](coverage/r13-caido-guides.md) | 89 | 267 | 234 | 2 | 240 | 1 | 26 | 0 |
| [R14 · Caido: Tutorials](coverage/r14-caido-tutorials.md) | 32 | 220 | 112 | 0 | 114 | 7 | 99 | 0 |
| [R15 · Caido: Reference](coverage/r15-caido-reference.md) | 13 | 79 | 74 | 4 | 79 | 0 | 0 | 0 |
| [R16 · Caido: Concepts](coverage/r16-caido-concepts.md) | 16 | 93 | 75 | 1 | 77 | 1 | 15 | 0 |
| [R17 · Caido: Troubleshooting](coverage/r17-caido-troubleshooting.md) | 9 | 44 | 38 | 2 | 42 | 0 | 2 | 0 |
| [R18 · JXScout v2 tutorial](coverage/r18-jxscout.md) | 12 | 78 | 47 | 10 | 60 | 8 | 10 | 0 |
| [R19 · Beads](coverage/r19-beads.md) | 8 | 134 | 112 | 13 | 126 | 8 | 0 | 0 |
| [R20 · REA](coverage/r20-rea.md) | 18 | 263 | 219 | 13 | 235 | 17 | 11 | 0 |
| [R21 · oh-my-pi](coverage/r21-oh-my-pi.md) | 10 | 41 | 0 | 0 | 41 | 0 | 0 | 0 |
| **Total** | **344** | **2673** | **2046** | **167** | **2293** | **138** | **242** | **0** |

### What remains unverified

The source pass can establish what a publication says or what a pinned reporting function does. It does not reproduce private-program outcomes, establish comparative product accuracy, resolve contradictory vendor guidance by experiment, or extend the prior VPS fixture beyond its observed cases. The per-section `X` units are accounted for but not presented as implemented or covered procedures.

[ecosystem]: https://labs.trace37.com/blog/mastermind-ai-ecosystem/
[hooks]: https://labs.trace37.com/blog/mastermind-hooks-architecture/
[hooks-diagram]: https://labs.trace37.com/interactive/mastermind-hooks.html
[case]: https://labs.trace37.com/blog/autonomous-ctf-solve/
[proxy]: https://labs.trace37.com/blog/caido-ai-hunting-platform/
[evolution]: https://labs.trace37.com/blog/mastermind-8-weeks-evolution/
[artex]: https://github.com/BaaRai/ARTEX
[artex-approvals]: https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/README.md#L270-L290
[artex-findings]: https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/README.md#L257-L269
[artex-coverage]: https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/db/coverage_ledger.go#L276-L335
[artex-benchmark]: https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/scripts/benchmark/README.md#scoring
[antifox]: https://github.com/AntiFox-AI/antifox
[antifox-readme]: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/README.en.md
[antifox-changes]: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/CHANGELOG.md#L5-L22
[antifox-evidence]: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/report/build.go#L244-L262
[antifox-checklist]: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/report/build.go#L392-L407
[pi]: https://docs.pi.dev/latest
[pi-sessions]: https://docs.pi.dev/latest/sessions
[subagents]: https://github.com/tintinweb/pi-subagents
[subagent-context]: https://github.com/tintinweb/pi-subagents/blob/master/src/context.ts
[adapter]: https://github.com/nicobailon/pi-mcp-adapter
[pi-mcp]: https://docs.pi.dev/latest/mcp#replace-the-built-in-mcp-support
[context-mode]: https://github.com/mksglu/context-mode
[context-design]: https://github.com/mksglu/context-mode/blob/HEAD/docs/architecture/adr/0009-compaction-and-memory.md
[caido-quick]: https://docs.caido.io/app/quickstart/
[caido-guides]: https://docs.caido.io/app/guides/
[caido-tutorials]: https://docs.caido.io/app/tutorials/
[caido-reference]: https://docs.caido.io/app/reference/
[caido-concepts]: https://docs.caido.io/app/concepts/
[caido-trouble]: https://docs.caido.io/app/troubleshooting/
[caido-scope]: https://docs.caido.io/app/guides/scopes_defining
[caido-edits]: https://docs.caido.io/app/guides/http_history_modifications
[jx]: https://docs.v2.jxscout.app/docs/tutorial/
[jx-offline]: https://docs.v2.jxscout.app/docs/tutorial/file-system-ingestion/
[jx-analyzer]: https://docs.v2.jxscout.app/docs/tutorial/analyzer/
[beads]: https://github.com/gastownhall/beads
[rea]: https://github.com/morluto/rea
[caido-instance]: https://docs.caido.io/app/concepts/instance
[caido-logs]: https://docs.caido.io/app/guides/logs_viewing
[artex-quality]: https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/report/quality.go
[antifox-input]: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/server/report.go
[rea-audio]: https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/website/evidence/dx-ball-sound-pan.md
[omp]: https://github.com/can1357/oh-my-pi