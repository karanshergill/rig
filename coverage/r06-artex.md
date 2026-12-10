# R06 · ARTEX

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/BaaRai/ARTEX)

**Corpus.** Baseline revision fdc6e5a614316193369d54a776c3c1728afe901c also matched GitHub HEAD at capture. Full pinned raw UTF-8 files, read passively; no software, services, examples or tests run. Markdown units are all body headings in source order (the title owns the opening prose); title from front matter + introduction if no H1. Empty parent headings retained as navigation. Fenced examples are not headings. Cross-checked a fence-aware line scan against an independent CommonMark heading parse after stripping wrapper tags/front matter; panels checked separately in raw body. README: 50 headings + 3 details panels; text following a closed panel belongs to the enclosing section. Also the complete benchmark README and selected security, archives, HAR, context and advisory documents. Code pages list named contract declarations selected for this audit in file order, not the entire file. Mixed sections describe only data and governance. No operational links within pages, recursive coverage of implementation, issue trackers, prior art or live benchmark results. The baseline approval and evidence line ranges are part of the README units on decision attribution and evidence, rather than extra pages.

**Accounting.** 10 page/section sets; 124 units. Prior missing → documented: 94; prior partial → documented: 13.

<a id="p01"></a>
## P01 · README.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/README.md) · 53 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | ARTEX | Describes company assets and task records as different stores of knowledge; a finding may carry its underlying exchange, not just a generated narrative. |
| P01.002 | M | D | Quick start | Initial administrator claim requires a one-use token; Desktop installs can fail startup isolation checks even when the container builds. |
| P01.003 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.004 | - | N | Screenshots | Labeled UI gallery shows separate findings, traffic, coverage and approval views; no measured outcomes. |
| P01.005 | - | N | More screenshots (assets, agents, LLM, logs) | Expanded gallery adds configuration and log views, not captured run evidence. |
| P01.006 | - | N | How it works | Parent for architecture sections. |
| P01.007 | M | D | Dual-graph architecture | Asset identity and containment are program-derived and company-owned across tasks; task-local lineage links to them through explicit anchors. |
| P01.008–009 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.010 | - | N | Features | Parent for four feature areas. |
| P01.011 | P | D | Evidence, not chat logs | Verification requires bound proof and verbatim quotes checked against decoded bodies. Exports show strength beside state; an inconclusive retest does not erase the original evidence or report. |
| P01.012 | M | D | Capture extension panel | Capture panel documents text-only retention, a 256 KiB body cap and skipped binary bodies: an exchange in the store need not contain all bytes. |
| P01.013 | P | D | Control and decision attribution | Approval records distinguish human, rule, model and system. A policy change records old/new state and operator; a declared-asset policy is not a network isolation guarantee. |
| P01.014 | P | D | Assets and coverage | A coverage view links observations to specific in-scope assets; a company-owned shared asset can exist without having been examined in a given task. |
| P01.015 | M | D | External asset import panel | Imports are grouped by external project or task, then merged by company scope; imported identity is not evidence of a local observation. |
| P01.016 | M | D | Platform | Usage accounting includes per-call records, session/task totals and cache reads/writes. Embedded UI and database do not imply a local-only model provider. |
| P01.017 | M | D | Installation | PostgreSQL is a service prerequisite; model-dependent functions separately need an LLM. |
| P01.018 | M | D | Option 1: one-click install script (recommended) | First login protects administrator ownership even though the script can change host dependencies; the panel defaults to loopback. |
| P01.019 | M | D | Option 2: Docker (Compose checkout build or prebuilt GHCR image) | A checkout build depends on BuildKit; the README distinguishes future release-image publishing from images actually available at the cited release. |
| P01.020 | M | D | Compose stack from the prebuilt image | Prebuilt Compose separates database and application image versions; an unpinned image tag follows latest rather than a fixed build. |
| P01.021 | M | D | Docker Desktop on Windows and macOS | Desktop bind-mount permissions may fail isolation; managed volumes change the actual locations of persistent data, keys and bundled files. |
| P01.022 | M | D | Optional static-analysis service | The optional static-analysis service is described as a separate constrained service, absent in the base install; its availability is not evidence of an analysis result. |
| P01.023 | M | D | Option 3: prebuilt binaries (Releases) | Platform archives contain launch wrappers and config examples; the wrapper provides restart behavior the binary itself does not. |
| P01.024 | M | D | Verifying a release | Newer releases attach checksums, component inventory and build provenance; older releases need not have those artifacts. |
| P01.025 | M | D | Option 4: build the single binary from source | The source path needs both Go and a compatible Node release; an embedded frontend is an explicit build product. |
| P01.026 | M | D | Option 5: cross-platform release archives | The archive matrix excludes Windows arm64; optional compression is off by default because of runtime compatibility. |
| P01.027 | M | D | Configuration | Provider protocol and base-URL conventions differ. The configured data recipient can be remote or local; being self-hosted says nothing about which was used. |
| P01.028 | M | D | External PostgreSQL | PostgreSQL 16+ is selected at startup, not switched live; a complete DSN takes precedence over individual fields. |
| P01.029 | M | D | Compose without the bundled `postgres` service | With an external database the bundled service and its volume are not the database of record. |
| P01.030 | M | D | Local disk usage (`data/`) | Externalizing PostgreSQL leaves spilled traffic, transcripts, work files and local archives on the original disk. |
| P01.031 | M | D | Reverse proxy deployment (HTTPS / exposing only 443) | Buffered proxies may accept an event stream without delivering events; rate-limit attribution also depends on the trusted proxy boundary. |
| P01.032 | - | N | Operations | Parent for operator guides. |
| P01.033 | M | D | Troubleshooting an empty tool call | Distinguishes recorded empty input, missing/unloadable input and an empty result array. A redacted versioned transcript is more diagnostic than a screenshot of the empty output. |
| P01.034 | - | N | Reviewing a published vulnerability advisory | Points to the separate advisory review guide inventoried here. |
| P01.035 | M | D | Backups | A database dump alone cannot restore encrypted fields. Restore scope includes the matching secret key and actual data volume; a host-directory backup misses Desktop named-volume data. |
| P01.036 | M | D | Updating and upgrading | Replacing the program can run numbered database migrations on restart; an existing Desktop volume is not reseeded with updated bundled content. |
| P01.037 | M | D | Upgrading from a clone made before 2026-10-23 | A documented history rewrite prevents an old clone from fast-forwarding; checkout history is separate from runtime data. |
| P01.038 | M | D | Option 1: one-click update script | Rebuilding a local binary is distinct from restarting the process with it. |
| P01.039 | M | D | Option 2: Docker (Compose or GHCR image) | Recreating an image-based service must retain its existing data and key mounts; the image is not a backup. |
| P01.040 | M | D | Option 3: prebuilt binaries | Binary refresh replaces executable and distributed assets but retains configuration and stored data. |
| P01.041 | M | D | Option 4: build from source | Updating a source checkout also requires rebuilding static frontend and embedded executable, not only changing source files. |
| P01.042 | M | D | Development | Development separates a UI-only mock preview from a live backend and full embedded build; neither an image nor CI instructions are run evidence. |
| P01.043 | M | D | Architecture | The Go service owns database access, UI events and authentication; the static frontend is not the authoritative event or findings store. |
| P01.044 | M | D | Security | Secrets and traffic evidence snapshots use authenticated encryption; documented startup refuses encrypted records without a usable key. Output framing is a trust cue, not proof of correctness. |
| P01.045 | P | D | About this project | The maintainer calls this a community continuation of Autumn-27’s project under AGPL, not an independent implementation. |
| P01.046 | - | N | References and prior art | Attribution links, not additional evaluation sources. |
| P01.047 | - | N | License and disclaimer | Parent for license, use and responsibility statements. |
| P01.048 | M | D | Open source license | The README distinguishes AGPL network-source obligations from maintainers’ additional use terms. |
| P01.049 | M | D | Permitted use | Permitted categories include study, owned systems, and explicit program authorization within the program rules. |
| P01.050 | M | D | Prohibited actions | The policy forbids unauthorized work and work outside agreed scope. |
| P01.051 | M | D | Compliance responsibility | Users, not maintainers, are assigned responsibility for local cybersecurity and data-protection compliance. |
| P01.052 | M | D | Disclaimer | Maintainers disclaim warranties and liability; this is a policy statement, not an assurance of safe operation. |
| P01.053 | M | D | Container isolation and failure behavior | With isolation required, losing the runner prevents new tasks and pauses active ones; it does not silently continue locally. |

<a id="p02"></a>
## P02 · scripts/benchmark/README.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/scripts/benchmark/README.md) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | P | D | ARTEX L3 benchmark | The evaluation compares a product report to a versioned application corpus, not isolated model answers to supplied snippets. This describes a method, not observed performance. |
| P02.002 | P | D | Layout | Each run has both machine-readable output and a human report; versioned ground truth is kept separately from generated results. |
| P02.003 | P | D | Scoring | Partial-credit gates, exclusion of empty records, bounded precision for unmatched candidates, judge falsification checks, model-identity guard with an override, denominators and a Wilson interval qualify the aggregate. |
| P02.004 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P02.005 | P | D | Adding a corpus | Replacing the corpus image requires a new ground-truth version, even if the schema did not change. |
| P02.006 | M | D | Alternate corpus and oracle | A separate corpus mode uses an objective per-build random token rather than the judge for its primary verdict. Without a judge its other gates are not measured, not zero. |
| P02.007 | P | D | What this does not measure | The authors caution against one-run comparisons; a judge can err, so the reasons and original findings are retained for hand review. |

<a id="p03"></a>
## P03 · SECURITY.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/SECURITY.md) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | - | N | Security Policy | Container for support and disclosure policy. |
| P03.002 | M | D | Supported Versions | Only the latest official release line receives fixes; arbitrary main commits, modified builds and forks are outside official support. |
| P03.003 | M | D | Reporting a Vulnerability | Uses a private GitHub channel; asks for version, impact and redacted evidence, explicitly not customer data or credentials. |
| P03.004 | M | D | Scope and Authorized Testing | Reports must derive from owned or explicitly authorized systems; authorization violations may close the report. |
| P03.005 | M | D | Trusted data and scope labels | An imported scope label is supplied by its producer, not independently re-adjudicated; a separate insertion policy is a different boundary. |
| P03.006 | M | D | Outbound provider metadata | Model enumeration is an outbound data flow. Destination and redirect validation apply; an upstream non-success response is reported by status rather than copying its body. |
| P03.007 | M | D | Process isolation | Describes process identity and writable directories separately from server privileges; a shared executor identity is not a per-human access boundary. |
| P03.008 | M | D | What to Expect | About a week is an acknowledgment aim, not a guaranteed service level or fix date. |
| P03.009 | M | D | If a Report Is Accepted | Acceptance leads to private coordination, an identified fixed release and optional credit; default disclosure is measured from the fix, subject to exceptions. |
| P03.010 | M | D | If a Report Is Declined | Declined reports receive reasons and may become hardening requests; rejection need not invalidate an observation about another component. |
| P03.011 | M | D | Out of Scope | Requires concrete product impact; third-party-only problems and unauthorized activity are not evidence of a supported product issue. |
| P03.012 | M | D | Safe Harbor | Good-faith assurance is conditional on the policy and does not exempt the researcher from applicable law. |
| P03.013 | M | D | Disclosure Policy | The policy separates private coordination from public release and requires consent before public demonstration details. |
| P03.014 | M | D | Key rotation &amp; fail-closed startup | The key rotation procedure is described as a transaction that re-encrypts stored secrets and invalidates current sessions; startup tests key isolation. |

<a id="p04"></a>
## P04 · docs/operator-advisory-review.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/docs/operator-advisory-review.md) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Reviewing a published vulnerability advisory | A public advisory identifier is a pointer, not applicability proof. Compare the issuer’s affected/fixed ranges with the installed version, keep source/date and defer if they disagree; do not send private host data to lookup services. |

<a id="p05"></a>
## P05 · docs/task-archive-storage.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/docs/task-archive-storage.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Task archive storage | Cold task packages may move to object storage; live workspaces, database and credentials are separate restore prerequisites. |
| P05.002 | M | D | Configuration | The operator owns a private bucket/prefix and its encryption policy. The application does not inspect the bucket’s default configuration. |
| P05.003 | M | D | Encryption and permissions | Acceptance requires the requested encryption metadata, and size plus full hash verification; a key-specific policy additionally compares the returned KMS key identity. |
| P05.004 | M | D | Credential sources | Role credentials can refresh automatically; explicitly supplied temporary credentials need operator rotation. The server captures credential configuration before clearing supported environment variables for child processes. |
| P05.005 | M | D | Lifecycle | Source files are removed only after full remote readback and database commit; restore likewise verifies before installation and consumes the remote package only after commit. |
| P05.006 | M | D | Interruption recovery | Durable journals distinguish verified-but-uncommitted uploads from committed ones; after an interruption only the latter authorize local cleanup. Failed cleanup remains retryable. |
| P05.007 | M | D | Disk and transfer requirements | Object storage still needs temporary local space for compression and restore, and full verification incurs read/transfer cost. |
| P05.008 | M | D | Optional connectivity check | The optional check performs real small-object operations; fixture tests described by the authors are not compatibility evidence for a particular live bucket. |

<a id="p06"></a>
## P06 · docs/traffic-har.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/docs/traffic-har.md) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Traffic HAR 1.2 Import and Export | Administrator-only import/export moves HAR 1.2 captures between owners; unavailable storage returns service unavailable rather than an empty export. |
| P06.002 | - | N | Import | Parent for import contract. |
| P06.003 | M | D | Request format | A file submitted through the UI and a raw document face the same 32 MiB input ceiling. |
| P06.004 | M | D | Validation &amp; error handling | Invalid envelopes reject the whole request; malformed entries can fail individually while valid ones are admitted, with a bounded list of error details. |
| P06.005 | M | D | Response | Returned counts distinguish imported, skipped and failed, with truncation and item errors; a successful response need not mean complete import. |
| P06.006 | M | D | Deterministic IDs, round-trip fidelity, &amp; idempotence | Native exchange IDs round-trip; external entries use a content-derived ID with second-resolution time, so two indistinguishable external entries can collapse. |
| P06.007 | M | D | Storage, bodies, cookies, `postData.params`, and userinfo | Userinfo is stripped, but cookies may be synthesized from arrays and form bodies reconstructed from parameters. Imported data is not necessarily a byte-for-byte wire capture or safely redacted. |
| P06.008 | M | D | Capture rewrite rules are NOT applied | Imported data bypasses live rewrite rules: a stored original flag does not prove the exchange was captured locally. |
| P06.009 | M | D | Import limits | Entry-count overflow rejects a document; decoded-body overflow stops partway and reports remaining entries as skipped and truncated. |
| P06.010 | - | N | Export | Parent for export contract. |
| P06.011 | M | D | Request &amp; filters | A filtered export uses the same predicate as the traffic list and orders entries by timestamp and ID, not arbitrary database order. |
| P06.012 | M | D | HAR 1.2 compliance &amp; unknown placeholders | Required HAR fields can carry documented unknown placeholders; zero time or empty arrays are not necessarily measured values. Native IDs and available raw headers are preserved. |
| P06.013 | M | D | Export limits, import-compatibility invariant, &amp; truncation reporting | Row, raw-byte and serialized-size caps bound exports. Both headers and the HAR itself distinguish matched versus exported counts and mark the truncation reason. |

<a id="p07"></a>
## P07 · docs/context-telemetry.md

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/docs/context-telemetry.md) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | LLM Context Size Telemetry (P3.5 Phase A) | By default, per-call sizing observes context composition without itself changing the prompt or compaction policy. |
| P07.002 | M | D | Configuration | Size telemetry and full request-body recording are separate settings; this table contains lengths, counts, usage and metadata, not prompt contents. |
| P07.003 | M | D | Stopping, retention, and write cost | Records accumulate one row per measured call; disabling new writes does not delete existing records. |
| P07.004 | M | D | Measurement Semantics (`llmrec.MeasureContext`) | The system sizes the assembled provider request just before handoff, including its actual static/dynamic boundary, and records completion or error. |
| P07.005 | M | D | Pro-rata token attribution | Token shares are allocated in proportion to bytes using actual total input tokens, not measured per-section tokenizer counts; cached tokens are already included in the denominator. |
| P07.006 | - | N | Querying &amp; Aggregation | Parent for optional aggregate readouts. |
| P07.007 | M | D | Administrator aggregate view | The administrative endpoint groups totals, token percentiles and cache ratio by worker/model, and ranks tasks by input volume rather than quality. |
| P07.008 | M | D | SQL aggregation | The sample SQL derives aggregate shares and percentiles from recorded call rows; it is not an independent measurement stream. |
| P07.009 | M | D | Phase A Baseline Report &amp; Recommendation on Phases B and C | Baseline figures are explicitly from a parameterized local fixture and static review, not a production provider run. |
| P07.010 | M | D | Representative Fixture Breakdown | The fixture has different call counts in the two groups (20 versus 10); message shares differ materially. These are synthetic composition results. |
| P07.011 | - | N | Explicit Recommendations | Parent for proposed changes. |
| P07.012 | M | D | Bounded-context proposal | The suggested input reduction is projected, not measured in production; removing old context can also remove exact evidence needed later. |
| P07.013 | M | D | Cache proposal | The recommendation calls for real telemetry before changing memoization behavior; a measured zero dynamic share depends on how the current boundary is represented. |
| P07.014 | M | D | Opt-in cache split | The documented opt-in split preserves joined prompt text; it changes cache eligibility rather than proving lower cost or better reasoning. |

<a id="p08"></a>
## P08 · db/coverage_ledger.go — selected contracts

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/db/coverage_ledger.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | NormalizeCoverageField | Free-text fields collapse whitespace and control characters before display or later use. |
| P08.002 | M | D | RecordCoverage | Current state and append-only write history update in one transaction per task/surface/category; a change of verdict need not erase its prior record. |
| P08.003 | P | D | BuildCoverageLedger | A negative entry without evidence, an exclusion without a reason, explicit follow-up and a mandatory category with no entry are distinct open gaps; finding counts do not close them. |
| P08.004 | P | D | CoverageCompletenessFor | Budget termination takes precedence over nominal completion; a late completion is timeout, and aborted, paused or running states cannot be reported complete. |

<a id="p09"></a>
## P09 · report/quality.go — selected contracts

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/report/quality.go) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | reportStale | A nonempty report is stale when its recorded evidence version differs from the current one, irrespective of prose quality. |
| P09.002 | M | D | qualityFromRows | Failed lookup, missing standalone finding row, and a present row with an unverified status are three distinguishable inputs. |
| P09.003 | P | D | qualityBullets | Unreadable proof fields are unknown, absent rows are not assessed and zero linked exchanges are explicitly reported, rather than three spellings of failure. |
| P09.004 | M | D | qualityNarrative | Confidence rationale and counterevidence appear only when actually recorded; empty prose is not an assertion. |
| P09.005 | M | D | detailedReport | The task-level embedded detail has an 8 KiB cap, signals truncation and points to the finding record. |
| P09.006 | M | D | detailedReportFull | The per-finding detail path uses the uncapped body; a task report is not the preservation copy of the text. |

<a id="p10"></a>
## P10 · report/findings.go — selected contracts

[Source](https://github.com/BaaRai/ARTEX/blob/fdc6e5a614316193369d54a776c3c1728afe901c/report/findings.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | FindingsCSV | CSV exports the finding status, report stage, task, bound-traffic count and binding identifiers, not raw exchanges. Spreadsheet rows cannot replace underlying messages. |
| P10.002 | M | D | csvCell | A leading formula marker in an exported text cell is escaped for spreadsheets; ordinary CSV quoting alone is not considered sufficient. |
| P10.003 | M | D | findingTrafficMarkdown | The Markdown path states evidence version and binding count, includes the stale-report notice when appropriate, and links request/response attachments only in attachment-capable output. |
| P10.004 | M | D | fencedBlock | Fencing adapts to backticks inside the material, so excerpts stay literal evidence rather than becoming new report structure. |

