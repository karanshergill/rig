# R07 · AntiFox

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/AntiFox-AI/antifox)

**Corpus.** Baseline revision deef065c4bff34c564e560ab3a7553316e91a5ab also matched GitHub HEAD at capture. Full pinned raw UTF-8 files, read passively; no software, services, examples or tests run. Markdown units are all body headings in source order (the title owns the opening prose); title from front matter + introduction if no H1. Empty parent headings retained as navigation. Fenced examples are not headings. Cross-checked a fence-aware line scan against an independent CommonMark heading parse after stripping wrapper tags/front matter; panels checked separately in raw body. Chinese canonical README aligned heading-by-heading with linked English translation (19 headings + 5 individually numbered demo panels); translated labels below. Japanese edition not separately counted. Changelog complete; contributor guide deduplicates its bilingual bodies. Selected named code contracts in declaration order, not every function or handler. UI panels read as captions and claims, not observed runs or validation of report contents. Pinned parallel text used by the baseline: https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/README.en.md.

**Accounting.** 14 page/section sets; 75 units. Prior missing → documented: 56; prior partial → documented: 11.

<a id="p01"></a>
## P01 · README.md (Chinese canonical; aligned English labels)

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/README.md) · 24 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | AntiFox | The project describes report delivery and operator review as product objectives; the pictured login does not establish those controls work. |
| P01.002 | P | D | Overview | Positions the human reader of the report as distinct from the source that supplied the finding; explains the delivery focus rather than reporting measured effectiveness. |
| P01.003 | P | D | Evidence-driven delivery: introductory demo | The five panels contrast recording observations during work with later report assembly. The page explicitly labels all displayed UI data as synthetic local demo data. |
| P01.004 | P | D | Panel 1: contemporaneous recording | Claims a stored record of expected versus observed responses and conclusions; contemporaneous structured text still requires verification against source records. |
| P01.005 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.006 | M | D | Panel 3: evidence linkage | The claimed automatic link is inferred from a time window and step ordering, not an independent identity oracle; the viewer can inspect the linked underlying exchange. |
| P01.007 | M | D | Panel 4: source record | An original traffic record can itself contain the sensitive evidence; a screenshot is not required and copying the packet may disclose the data. |
| P01.008 | M | D | Panel 5: report presentation | Report formats cover Simplified Chinese, Traditional Chinese and English; a generated narrative and document layout are not three independent validations. |
| P01.009 | M | D | Quick Start | PostgreSQL is required. The model dependency and the Python plus python-docx rendering dependency serve different purposes. |
| P01.010 | M | D | Option 1: One-command Docker deploy (recommended) | The container distribution bundles the renderer and database service setup; first run provisions the administrator password. |
| P01.011 | M | D | Option 2: Prebuilt binary | Binary releases target named OS/CPU combinations and still need external database configuration. |
| P01.012 | M | D | Option 3: Build from source | Source builds require Go, Node, PostgreSQL and Python. Static UI assets are embedded; in-place binary updates and image refresh are different distribution routes. |
| P01.013 | - | N | More Screens | Dashboard/task gallery is illustrative, not a second evaluation. |
| P01.014 | P | D | Lineage | Credits its fork point as original ARTEX v0.1.1 and emphasizes delivery work, so the two repos do not independently replicate one another. |
| P01.015 | P | D | What AntiFox Adds (vs ARTEX) | Documents task-specific finding subsets, named issuer/personnel templates, resource-scoped roles and global versus per-task retrieval. A report is a selection, not necessarily the task universe. |
| P01.016 | M | D | Architecture | Assets are shared globally while findings/lineage live within the individual task and refer back by anchors; a cross-task asset count is not a task denominator. |
| P01.017 | P | D | Core Capabilities | Summarizes separate data, review and rendering components; the same evidence record can feed the finding view and document without becoming a second observation. |
| P01.018 | - | N | Follow Us | Social updates, not additional source material. |
| P01.019 | - | N | Credits | Credits the original ARTEX project for the technical base. |
| P01.020 | M | D | License &amp; Disclaimer | Distinguishes the AGPL license from its safe-use guidance; written authorization is not conveyed by the license itself. |
| P01.021 | M | D | Permitted use | Permits study and owned or explicitly authorized work; teaching/local study are given as distinct cases. |
| P01.022 | M | D | Prohibited | Forbids unauthorized and destructive activity. |
| P01.023 | M | D | Compliance | The user bears responsibility for authorization and applicable data-protection law. |
| P01.024 | M | D | Disclaimer | The software is offered without warranty; the authors disclaim responsibility for loss, damage and disputes. |

<a id="p02"></a>
## P02 · CHANGELOG.md

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/CHANGELOG.md) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | - | N | 更新日志 · Changelog | Release history uses semantic versions; language is mainly Chinese. |
| P02.002 | M | D | v2.1.0 | Adds uploaded task documents as always-included context with optional semantic indexing; records first-login credential hardening and multi-architecture release images. |
| P02.003 | P | D | v2.0.3 | Says human confirmation starts enrichment, the report UI initially lists confirmed items and stored enrichment can be reused. Task-time filtering and editable captions address attribution, not proof of accurate matching. |
| P02.004 | M | D | v2.0.2 | Describes release checksum verification, atomic executable replacement and rollback; this is an update path, not a data restore test. |
| P02.005 | M | D | v2.0.1 | Says traffic links are attached when structured steps are stored, not only when a report is exported. |
| P02.006 | P | D | v2.0.0 | Introduces contemporaneous recording and trilingual documents, distinct from a benchmark result. |

<a id="p03"></a>
## P03 · CONTRIBUTING.md

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/CONTRIBUTING.md) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | - | N | Contributing to AntiFox | Bilingual contribution guide, not deployment evidence. |
| P03.002 | - | N | English | English edition of the same contribution policy; Chinese duplicate not separately counted. |
| P03.003 | M | D | Build from source | Build guidance distinguishes static frontend embedding, persistent data directory and runtime Python renderer; schema creation/migration occurs on startup. |
| P03.004 | M | D | Conventions | Changing UI or translations calls for rebuilding embedded assets or reconciling language keys; source edits alone do not update a distributed binary. |
| P03.005 | M | D | Workflow | Contributors are asked to keep the build healthy and describe motivation and scope in review. |
| P03.006 | M | D | License | Contributions are offered under the same AGPL license. |

<a id="p04"></a>
## P04 · report/build.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/report/build.go) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | redactInternalPaths | The redactor strips known platform scratch paths from client-facing prose; this is not a general secret, identity or customer-data scrubber. |
| P04.002 | P | D | BuildDoc | Reads editable report templates with per-file defaults, fills missing report-level narrative, and marks remediation pending. A complete-looking cover or conclusion can contain fallback text. |
| P04.003 | P | D | assembleVuln | Prefer usable structured records, then enriched reconstruction, then raw submitted text. Screenshots without a structured placement are appended; none of these render paths by itself verifies the claim. |
| P04.004 | C | D | buildChecklist | Starts each template row at pass and changes it only on a normalized hit-name match; absent coverage and successful testing are indistinguishable in this rendering. |
| P04.005 | M | D | buildOverallConclusion | The overall conclusion counts included input findings and their worst severity, not all work performed or affected systems. |
| P04.006 | M | D | reproToBlocks | Overview or out-of-range screenshots go at the end; a missing/unparseable structured record permits other paragraphs to stand in its place. |
| P04.007 | M | D | loadEvidenceByStep | Empty evidence list and database read failure both result in no image blocks; an absent screenshot in a report is not proof that no screenshot exists. |

<a id="p05"></a>
## P05 · server/report.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/server/report.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | generateReport | Per-task rendering is asynchronous; a DOCX generation failure marks the job failed rather than automatically returning Markdown on this route. Marking it done precedes a best-effort registry write. |
| P05.002 | M | D | reportStatus | No in-memory job is reported as idle; polling job state is not the same as querying the persistent report registry. |
| P05.003 | M | D | buildReportInput | This handler reads up to 500 task finding nodes, optionally filters by supplied IDs and does not itself require a confirmed status. Asset counts come from the shared store; locale governs whether stored enrichment is reused. The confirmed-only UI default is not a universal export guarantee. |
| P05.004 | M | D | parseInt64Set | An empty list or a list with no parseable IDs represents no subset filter, not selection of zero findings. |

<a id="p06"></a>
## P06 · report/docx.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/report/docx.go) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | GenerateDocx | The renderer runs as a timed Python subprocess with a temporary JSON input in the working directory; reported success also requires the output file to exist. Assembly, renderer and filesystem failures are separate. |
| P06.002 | M | D | PythonAvailable | Checks that a usable interpreter can import the rendering dependency; a successful import is not an end-to-end report check. |

<a id="p07"></a>
## P07 · db/report_store.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/report_store.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | GetReportSettings | Missing organization settings return a default personnel list and CVSS version rather than a missing-row error; cover fields are not evidence of reviewer identity. |
| P07.002 | M | D | AddReport | Generated report metadata stores a path, size and company with a nullable task key. The registry row is not the document bytes. |
| P07.003 | M | D | ListReports | Registry ordering is newest first and bounded; a list response is not necessarily all historical reports. |
| P07.004 | M | D | GetReportTemplate | Named templates are separate from the singleton organization settings; template identity affects presentation, not evidence provenance. |

<a id="p08"></a>
## P08 · db/project_docs.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/project_docs.go) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | AddDraftProjectDoc | Stores extracted text capped at 16 KiB, dropping a split UTF-8 tail. A stored project document is not necessarily the complete uploaded file. |
| P08.002 | M | D | BindDraftProjectDocs | Unbound draft documents are attached to one task and their draft association cleared; the optional retrieval marker is separate from ownership. |
| P08.003 | M | D | PurgeStaleDraftProjectDocs | Age-based cleanup removes only unbound drafts, not task-owned documents; a staging cleanup policy does not establish task retention. |

<a id="p09"></a>
## P09 · server/project_docs.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/server/project_docs.go) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | pushProjectDocsToRAG | Semantic indexing is an optional asynchronous copy into task scope, best-effort. Its failure does not prevent task creation or the independent prompt path. |
| P09.002 | M | D | taskProjectDocsBlock | Stored documents are concatenated into model system context regardless of retrieval opt-in. A failed read and no documents both yield no block; an uploaded authorization letter is not a machine-enforced grant. |
| P09.003 | M | D | projectDocCards | UI cards expose name, byte length and a short preview; that preview is not the entire stored text sent to a model. |

<a id="p10"></a>
## P10 · db/finding_traffic.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/finding_traffic.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | LinkFindingTraffic | PostgreSQL stores a manual/automatic link to an exchange whose metadata lives in a separate SQLite traffic store. Duplicate link inserts are ignored, not additional observations. |
| P10.002 | M | D | UnlinkFindingTraffic | Unlinking removes the association, not the exchange or its capture bytes. |
| P10.003 | M | D | ListFindingTrafficIDs | Finding-linked IDs are returned in link-creation order with an ID tiebreaker, not guaranteed event time order. |
| P10.004 | M | D | CountFindingTraffic | A count query failure returns an empty map, so a missing display count is not proof that no traffic exists. |

<a id="p11"></a>
## P11 · db/finding_evidence.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/finding_evidence.go) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | CreateFindingEvidence | Image bytes are stored on disk under the finding node ID; the database stores filename, step, caption and sort metadata after the file exists. |
| P11.002 | M | D | ListFindingEvidence | Display order is step index, explicit sort order and row ID, not capture timestamp. |
| P11.003 | M | D | UpdateFindingEvidence | Caption, step assignment and ordering can change without changing image bytes. |
| P11.004 | M | D | DeleteFindingEvidence | The method deletes the database row; actual file deletion is a separate caller responsibility. |

<a id="p12"></a>
## P12 · db/finding_enrichment.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/finding_enrichment.go) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | GetFindingEnrichments | A bulk lookup can have absent IDs without failure; absence of enrichment is distinct from absence of the underlying finding. |
| P12.002 | M | D | UpsertFindingEnrichment | Upsert replaces structured severity, narrative, remediation, source and update time by finding node ID, with AI the default source. It is a mutable derived record, not immutable evidence. |
| P12.003 | M | D | UpdateFindingEnrichmentFields | Human partial edits keep previously populated fields on blanks but set the row source to manual; that label does not make every retained sentence human-authored. |

<a id="p13"></a>
## P13 · db/rbac.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/rbac.go) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | mergeScope | Multiple role scopes combine by broadest reach: all, then assigned, then own. This stored access profile is not evidence every route enforces it. |
| P13.002 | M | D | BootstrapRBAC | Seeds administrator, operator, auditor and viewer roles and rebuilds their defaults; creates initial administrator only when appropriate. A required password change is a bootstrap choice. |
| P13.003 | M | D | ResolveRBACAccess | Resolves permissions and scope through assigned roles, separately from how reports attribute who authored or reviewed a finding. |

<a id="p14"></a>
## P14 · db/audit.go — selected contracts

[Source](https://github.com/AntiFox-AI/antifox/blob/deef065c4bff34c564e560ab3a7553316e91a5ab/db/audit.go) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | RecordAudit | Missing result defaults to success and insert errors are ignored. The audit is best-effort rather than a complete fail-closed accountability ledger. |
| P14.002 | M | D | ListAuditLogs | Queries filter actor/category/action/result and paginate newest first, keeping count and page rows separate; no statement here authenticates every recorded event. |

