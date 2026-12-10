# R20 · REA

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/morluto/rea)

**Corpus.** GitHub HEAD resolved to 8cacd2757dfe6da3f92055783b1bbe2024f4ab3a on 2026-12-03. English README plus substantive embedded distribution notice, opening and all three example cards and seven FAQ answers; translation list deduplicated. Also inventoried complete body outlines of the listed first-party evidence, setup, provider, privacy, evaluation and verification references, the pinned HTML sound-pan showcase and its evidence note. Counted ATX headings outside fenced code plus HTML h1–h6 and summary elements; independently matched heading/panel counts using a CommonMark parser and separate HTML parsing. Counted standalone official-distribution panel and untitled introductory prose in README; badges/community table/TOC are chrome. For public showcase, counted main h1–h6 and details summaries, not commands, figures or site chrome. Scope is not all repository files, tool guides, exhibits, translations or external reconstruction materials. Other README cases inventoried as excluded, without operational links or methods. Documentation and dated project claims only, not fresh runs.

**Accounting.** 18 page/section sets; 263 units. Prior missing → documented: 219; prior partial → documented: 13.

<a id="p01"></a>
## P01 · REA: Reverse Engineer Anything

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/README.md) · 29 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | - | N | REA: Reverse Engineer Anything | Project title; translation links are not independent sources. |
| P01.002 | P | D | One MCP for reverse engineering across binaries, applications, and runtime behavior. | Common interface to local analysis engines; returned explanations are not themselves original source. |
| P01.003 | M | D | Official distribution notice | Similar names or copied READMEs do not authenticate a download; the project identifies its repository, site and package as official origins. |
| P01.004 | P | D | Opening overview | The agent receives results and limitations. Static JavaScript has different prerequisites from native analysis; optional provider installation needs approval. |
| P01.005 | - | N | Quick start | Routes readers to operating system, client and provider guides. |
| P01.006 | M | D | Connect your agent (MCP) | Setup previews changes and backs up existing configuration before adding the connection and instructions; restart matters. |
| P01.007 | M | D | Use REA from the terminal (CLI) | A direct CLI can return module relationships with evidence without an agent conversation; native work has additional dependencies. |
| P01.008 | M | D | Update REA | Updating a global installation and refreshing an agent registration are distinct; a running client must reload changes. |
| P01.009 | - | N | Showcases | Three showcase cards are teaching examples, not an evaluation population. |
| P01.010 | C | D | DX-Ball: reconstruct a sound-pan calculation | The reported audio result covers one helper, 3,205 original-code cases and 63 compiled bytes—not the whole game. |
| P01.011–012 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.013 | P | D | How REA works | The agent interprets code, references and unknowns and may write an implementation; the implementation does not become recovered author source. |
| P01.014 | M | D | What you can analyze | Format, requested operation and host constrain provider support. Coverage of a file class does not imply every operation works on every host. |
| P01.015 | M | D | Build RL environments | Recorded sessions can underpin local training environments whose outcomes are checked there; no transfer-to-live-system result is supplied. |
| P01.016 | - | N | FAQ | FAQ container; seven individual answers follow. |
| P01.017 | M | D | Which agents can use REA? | Local MCP support is the client requirement; built-in setup support and manual registration are different. |
| P01.018 | M | D | Do I need a native analysis engine? | Deep native work needs a compatible external engine; static JavaScript and .NET do not. Setup does not install every supported engine. |
| P01.019 | M | D | Do I need to start Hopper first? | Automatic provider launch does not remove a first-run interactive license or demo prompt in the same user session. |
| P01.020 | M | D | What does installing the skill from skills.sh do? | Installing the skill gives instructions, not the server registration or a functioning analysis engine. |
| P01.021 | P | D | What code does REA return? | Native output is pseudocode and assembly; JavaScript output is modules and relationships. Tested implementation is a further step by the caller. |
| P01.022 | C | D | Does REA upload my app? | Local artifact analysis does not keep returned results from the agent or its model provider; the provider's own policy applies. |
| P01.023 | M | D | What should I do if I hit a bug? | The bug FAQ distinguishes updating the package from refreshing the client; a useful report identifies version, input type and error. |
| P01.024 | - | N | Documentation | Links to setup, CLI evidence, MCP contracts and private security reporting. |
| P01.025 | - | N | Community &amp; Support | Community support and feedback links. |
| P01.026 | - | N | Star history | Popularity and contributor display; not verification. |
| P01.027 | - | N | Contributing | Contribution and testing-guide pointers. |
| P01.028 | M | D | Disclaimer | The project limits intended use to lawful, authorized analysis across versions and distributions. |
| P01.029 | M | D | License | MIT covers REA-authored code, not proprietary engine licenses or target redistribution rights; demo output may have its own restrictions. |

<a id="p02"></a>
## P02 · Supported targets and requirements

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/reference/supported-targets.md) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Supported targets and requirements | Built-in static JavaScript and .NET readers do not run the supplied app; a runtime capture is a different permission and effect boundary. Optional engines vary by file type and host. |
| P02.002 | M | D | Choosing a deep analysis provider | Provider choice is format- and OS-dependent. Windows Ghidra is explicitly experimental; the repository can document features newer than the released package. |

<a id="p03"></a>
## P03 · DX-Ball sound-pan evidence

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/website/evidence/dx-ball-sound-pan.md) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | P | D | DX-Ball sound-pan evidence | The evidence note identifies English DX-Ball 1.07 and a dated reconstruction checkpoint, not a new investigation of the current game. |
| P03.002 | M | D | Artifact and provider | The update checked the executable digest and reused saved REA 4.1.0/Ghidra 12.1.4 results. It did not repeat the provider, execution or compiler runs; full artifacts reside with the reconstruction project. |
| P03.003 | P | D | Observations and interpretation | Maintained parameter and scale names are interpretations. The original decompiler omitted the stack input and floating-point expression; recorded instructions and caller context support the reconstruction. |
| P03.004 | M | D | Displayed REA requests | The web page groups compact excerpts by reasoning, not clock order; decoded doubles are interpretations of recorded bytes, not additional provider output. |
| P03.005 | M | D | Complete recorded instruction listing | The visible excerpt selects eight of 23 recorded instructions. The expandable view and the maintained C panel are separate artifacts. |
| P03.006 | P | D | Validation scope | The 3,205 cases cover positions 0–640 at five specified scales. All 63 compiled bytes matched after reviewed relocations and constant checks; game integration is separate. |
| P03.007 | - | N | Public sources | References identify the external evidence ledger, maintained source and compiler method; not followed recursively. |

<a id="p04"></a>
## P04 · Guide example evidence

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/website/evidence/guide-examples.md) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Guide example evidence | The native teaching guide reuses the saved audio observations; publication is not new native-provider evidence. |
| P04.002 | M | D | Notes Electron example | The six-file Notes fixture is source-owned, not an installed distribution. Static graph inference and source reading do not establish that a complete export ran. |
| P04.003 | M | D | First-investigation formatter check | Running the isolated CSV formatter checked quoting, not the inferred export destination or Electron workflow. |
| P04.004 | M | D | Notes browser example | REA observed a local Notes page; a separate controller initiated the click and saved the file. A network response did not by itself establish CSV construction. |
| P04.005 | M | D | SEO metadata check — 9 October 2026 | The website metadata revision and browser download checks were separate from the original recorded analyses; full local outputs were not website assets. |
| P04.006 | M | D | Example source digests | Digests identify the recorded source versions; later navigation markup changed while the browser script and data retained their original versions. |

<a id="p05"></a>
## P05 · DX-Ball showcase

[Source](https://rea.tools/showcase/dx-ball/) · 16 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | P | D | Rebuilding DX-Ball from its executable. | The feature under examination maps position to stereo pan, not complete game behavior. |
| P05.002 | M | D | The project so far | The checkpoint includes analysis utilities and a library; a playable rebuilt game remained separate work. |
| P05.003 | M | D | Finding the sound-pan calculation | A brick-hit sound prompted the question of how a horizontal coordinate maps to a stereo position. |
| P05.004 | M | D | The first decompiler view | The saved pseudocode lacked the meaningful parameter and calculation; a plausible-looking decompiler view was insufficient. |
| P05.005 | M | D | Three questions answered through REA | The showcase separates three questions about the input, caller and constants rather than treating the C text as an observation. |
| P05.006 | M | D | Recover the missing input | The recorded function uses an integer argument absent from the initial decompiler signature. |
| P05.007 | M | D | Follow the caller to understand the input | The caller context supplies the interpretation of that integer as horizontal screen position. |
| P05.008 | M | D | Read the values behind the memory addresses | Decoded data values supply scaling and offset; maintained symbolic names were not recovered from those bytes. |
| P05.009 | P | D | From REA's findings to C | The C function combines evidence and analyst-chosen names; it is maintained reconstruction, not original author source. |
| P05.010 | M | D | Full assembly and supporting evidence | An expandable full listing accompanies the abbreviated calculation and supporting references. |
| P05.011 | M | D | What the caller supplies | The caller transforms a brick coordinate before passing it to the sound helper; this supports the unit interpretation. |
| P05.012 | M | D | What the data reads establish | Two constants and an initially unit-valued stored scale contribute differently to the calculation. |
| P05.013 | C | D | Checking the recovered function | Output comparison and compiled-byte comparison are separate checks. |
| P05.014 | P | D | 3,205 behavior cases | The original x86 and maintained C return values were compared over 641 integer positions and five scales. |
| P05.015 | P | D | 63 matching bytes | Byte comparison uses a pinned compiler and reviewed relocations; the reported match covers 63 bytes of one function. |
| P05.016 | - | N | Continue the investigation | Points to continued project work and external materials, not another validation outcome. |

<a id="p06"></a>
## P06 · Security Policy

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/SECURITY.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | - | N | Security Policy | Security-policy introduction. |
| P06.002 | M | D | Supported versions | Security fixes target the latest published release rather than every checkout. |
| P06.003 | M | D | Security boundary | CLI and MCP inherit host permissions and are neither a general sandbox nor multi-tenant access control. |
| P06.004 | M | D | Threat model | The caller, OS account and configured providers are trusted; data from the examined artifact is not. The client host owns approvals. |
| P06.005 | M | D | Intended security properties | Data-only inspection should not execute input code, but a parser running in a trusted external engine is not isolated from that user's account. |
| P06.006 | M | D | Limits and caller responsibilities | Caches, checkpoints and exports can retain paths, URLs, memory or other private data. Same-user compromise is outside the boundary; an optional cloud decompiler can transmit data independently of the agent host. |
| P06.007 | M | D | Vulnerability scope | The project distinguishes boundary violations warranting private disclosure from unsupported expectations of a general sandbox. |
| P06.008 | M | D | Reporting a vulnerability | Security reports belong in private channels; credentials, private binaries and provider project files should not appear in public issues. |

<a id="p07"></a>
## P07 · Disclaimer

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/DISCLAIMER.md) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | - | N | Disclaimer | Policy title. |
| P07.002 | M | D | Responsible use | Intended uses require authority over the software or permission to examine it; community support does not extend to unauthorized use. |
| P07.003 | M | D | User responsibility | The user is responsible for permissions, data handling and applicable restrictions. |
| P07.004 | M | D | Runtime, network, and device operations | Permission to inspect an artifact need not include permission to execute it, interact with accounts or change state. |
| P07.005 | P | D | Analysis results and generated output | Generated source-like output can be incorrect; evidentiary support and independent verification matter and do not confer reuse rights. |
| P07.006 | M | D | Third-party tools and licenses | External tools and their output retain their own license terms and authorization requirements. |
| P07.007 | M | D | Disclaimer of warranty | Example results and product descriptions are not a warranty of fitness or accuracy. |
| P07.008 | - | N | Limitation of liability | Refers liability questions to the applicable license and law. |
| P07.009 | M | D | Disclaimer of endorsement | Naming another project is not an endorsement or affiliation. |
| P07.010 | M | D | Relationship to software licenses | Intended-use guidance does not amend MIT or grant licenses to the inputs or external tools. |
| P07.011 | M | D | Versions, distribution channels, and platforms | The stated authorization position applies across historical versions, packages, skills and redistributed copies. |

<a id="p08"></a>
## P08 · CLI and Evidence

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/getting-started/cli.md) · 26 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | CLI and Evidence | Each CLI invocation is a separate process. CLI and MCP share evidence contracts; state needed by a later process must be saved. |
| P08.002 | M | D | Run a command | A directory or ASAR can yield a static application graph directly; the contract distinguishes that graph from running the application. |
| P08.003 | M | D | JSON Lines record output | JSON Lines can contain only selected observation identities and provenance; a row stream need not contain property values or the complete report. |
| P08.004 | M | D | Shell completion | Shell completion is optional and shell-specific; it affects command entry, not data collection. |
| P08.005 | M | D | Managed assemblies (.NET) | Static .NET metadata and intermediate instructions are read without loading the assembly or needing a native engine. |
| P08.006 | M | D | SQLite snapshots | A database summary and a bounded row sample are different products; neither requires a native provider. |
| P08.007 | M | D | Native analysis | Embedded compiler and module metadata can be read statically with byte identity; missing or malformed metadata is not proof of a particular build. |
| P08.008 | M | D | Choose a provider | Automatic selection requires a single available compatible provider; multiple candidates require a choice. Readiness rejections and format incompatibility are distinct. |
| P08.009 | M | D | Save and reuse analysis snapshots | Snapshot reuse requires matching bytes, operation, parameters, provider and settings; cursor-dependent calls and mutations are excluded. Malformed snapshots are errors, not cache misses. |
| P08.010 | M | D | Use snapshot Evidence in file-based workflows | A snapshot is not an interchange evidence bundle. A compatible session can export a standalone bundle; recognizing a snapshot in a bundle slot is not a successful import. |
| P08.011 | M | D | Import, export and compare Evidence | Producer identity and fresh selection metadata are distinct. Replay preserves historical provenance (including missing fields); a derived summary cites its source rather than claiming its authority. |
| P08.012 | M | D | Import historical source | Import preserves literal filenames and resolves relative references from the owning source. Malformed encodings remain unresolved, not evidence of a missing file. |
| P08.013 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P08.014 | M | D | Start the MCP server | Server transport is a distinct entry point; an obsolete per-command form reports a migration error rather than performing the request. |
| P08.015 | M | D | Serve MCP over streamable HTTP | The documented HTTP server is for a local client and defaults to loopback with an ephemeral port, unlike client-launched stdio. |
| P08.016 | M | D | Serve an environment manifest | A served manifest is paired with its parent capture evidence; a replay environment is a derivation, not an independent observation. |
| P08.017 | M | D | Build an environment bundle | Environment bundles derive from a recorded capture or capture Evidence; selecting an input does not establish model fidelity. |
| P08.018 | M | D | Export an environment bundle | Export authenticates and cross-checks the capture/manifest pair before packaging it; packaging is separate from recording new behavior. |
| P08.019 | M | D | Compare an environment with its application | Comparison uses separately recorded probe sequences following resets; agreement is bounded by the probes. |
| P08.020 | M | D | Report version and runtime | A version report gives runtime and platform without initializing providers; it cannot establish provider readiness. |
| P08.021 | M | D | Output and exit status | Malformed argument shapes can fail before any provider or registration is touched. An exit result needs its command-specific interpretation. |
| P08.022 | M | D | `inspect-devicetree` | A local device-tree observation reports declared structure and references without executing it; retained pages may be partial views. |
| P08.023 | M | D | PE TLS and load configuration | Reported static fields are limited by declared structure and read budgets, not evidence that callbacks executed. |
| P08.024 | M | D | PE overlay | Appended file bytes and the certificate-table range are distinguished from the on-disk image proper. |
| P08.025 | M | D | Binary hardening | An absent static import is unknown rather than a disabled hardening property. |
| P08.026 | M | D | Release exposure | The severity threshold exit only signals a completed check at that severity. Unknown or unassessed checks remain in the report without changing that exit. |

<a id="p09"></a>
## P09 · MCP runtime contracts

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/reference/mcp-contracts.md) · 33 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | MCP runtime contracts | One connection owns the selected state; retained inventories preserve aliases and unknowns for later comparison. |
| P09.002 | P | D | Tool results | Canonical evidence has an identity and normalized result. Provider-native representations, when present, are distinct from normalized observations. |
| P09.003 | M | D | Caller-selected paths | Exact caller-selected paths are request provenance outside semantic identity; repeated auxiliary choices preserve order and duplicates. |
| P09.004 | M | D | Input validation resource allowance | Admission limits count nested members before tool execution; oversized inputs can receive a nonretryable transport constraint rather than an analysis result. |
| P09.005 | M | D | Error recovery and deadline ownership | A client timeout and a reported provider timeout have different owners. Invalid input should not be treated as a transient provider failure. |
| P09.006 | M | D | Untrusted target content | Strings, pseudocode, pages and logs can contain instructions; analysis content remains untrusted data, not authority over the agent. |
| P09.007 | M | D | Offline API contract declarations | A local API declaration can contain unresolved references; it establishes declared structure, not observed service behavior. |
| P09.008 | M | D | Offline Windows event log records | Offline event-log inventory preserves on-disk record order and distinguishes source header fields; no live service observation is involved. |
| P09.009 | M | D | Retained application Evidence inputs | Summary mode retains complete Evidence in the session and returns a derived view. Session retention and model-visible detail are different. |
| P09.010 | M | D | Selected batch decompile results | Large batch results may be summarized by default while complete bodies remain in-session; the returned summary identifies its source provider. |
| P09.011 | M | D | Identity and discovery | A failure's recorded target/provider state is the state when the open attempt settled, not necessarily the current selection. |
| P09.012 | M | D | Retained cleanup retry | Closing a target can clear engine replay state while retaining Evidence and Unknown history. Retryable cleanup is distinguished from loss of retained data. |
| P09.013 | M | D | Initial target at startup | A connection normally begins without a target; an optional initial selection is session configuration rather than proof of readiness. |
| P09.014 | M | D | Transports | Stdio shutdown owns cleanup of late provider handles, including during initial startup; input arrival alone does not mean a target is ready. |
| P09.015 | M | D | Progress and cancellation | Progress counts status observations, not fraction of analysis completed; no fixed total is promised. |
| P09.016 | M | D | Evidence publication and source recovery | Cancellation before publication preserves the destination; after commit a cleanup failure can coexist with a published artifact. Inspect the receipt before retrying. |
| P09.017 | M | D | Request scope and local effects | Tool requests declare their local effects and selected resources; the client must enforce its user's approval boundary. |
| P09.018 | M | D | Static Ghidra bytes and source mappings | Provider static memory may include loader fixups; partial reads stop at unavailable bytes. Missing bytes must not be supplied as observed zeros. |
| P09.019 | M | D | Editable analysis settings | Some connection settings are mutable within reported bounds; the error owner distinguishes adjustable limits from other failures. |
| P09.020 | M | D | Ghidra first-query deadlines and recovery | A handshake and a selected target do not prove Ghidra has completed first import and analysis. |
| P09.021 | M | D | Aggregate native context | Context can represent a cursor outside any procedure; missing procedure context is not proof the address is invalid. |
| P09.022 | M | D | Integrity attribution and reconstruction claims | Integrity contradictions cite the responsible evidence records when known; aggregate structural claims inherit scoped unknowns even if a separate dimension passes. |
| P09.023 | M | D | Integrity record-and-continue | Integrity checking fails closed by default; the explicit alternative quarantines contradictory bytes and preserves their mismatch while allowing verified siblings to proceed. |
| P09.024 | M | D | Schema advertisement | Advertised schemas are self-contained without reachable recursion; schema projection concerns interface description rather than evidence authority. |
| P09.025 | M | D | Compact input schema profile | Compact input schemas address client size limits. The selected representation matters when interpreting which descriptions the caller received. |
| P09.026 | M | D | Hot/cold catalog discovery | Deferred catalog loading requires a client that refreshes the tool list; the default advertises the full catalog upfront. |
| P09.027 | M | D | Tool family advertising scope | Narrowing tool families changes what is advertised to the client and how much context descriptions consume. |
| P09.028 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P09.029 | M | D | Output schemas | Output schema identity changes with its contents, allowing validation caches to distinguish revisions. |
| P09.030 | M | D | Function comparison limitations | Pseudocode and assembly comparison uses provider text; a changed generated name or address can differ without any behavior change. |
| P09.031 | M | D | Comparison input shapes | Comparison requires compatible inputs: passive observations and recorded scenarios are separate shapes, not interchangeable evidence. |
| P09.032 | - | N | Generated catalog | Describes the generated product catalog and migration pointers, not a count of tested capabilities. |
| P09.033 | M | D | Offline Playwright traces | An offline trace summary links to retained source-located events, bounded previews and diagnostics without reopening recorded URLs. |

<a id="p10"></a>
## P10 · Installation and setup

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/getting-started/installation.md) · 35 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Installation and setup | Setup previews changes and asks before applying them; this is distinct from whether an analysis operation is authorized. |
| P10.002 | M | D | One-off CLI use | A package runner may select a project-local executable before REA starts; the launch directory is part of the trust boundary. |
| P10.003 | M | D | Start setup | Package-download consent and approval of the configuration plan are separate decisions. |
| P10.004 | M | D | Review setup changes | Existing registrations are preselected; newly detected clients are not automatically approved. |
| P10.005 | M | D | Skill destinations | Skill destinations belong to the selected client's personal directories; mixed-client setup may have multiple storage owners. |
| P10.006 | M | D | Limit REA to one project or agent profile | Default client-wide registration may span all its projects; a narrower profile is a separate configuration decision. |
| P10.007 | M | D | Check readiness for your task | Read-only diagnosis can cover all detected registrations and optional engines; aggregate health is not a task-specific readiness verdict. |
| P10.008 | M | D | Linux owned-process prerequisite | Linux ownership checks depend on a compatible system process utility, including for some nominally static workflows. |
| P10.009 | M | D | Diagnose, update, and remove | Diagnosis is read-only; an update changes the installation that owns the CLI, not every checkout or cached copy. |
| P10.010 | M | D | Missing dependencies in an npx installation | A missing module in the package-runner cache can prevent even the diagnostic command from starting. |
| P10.011 | M | D | Update the owning installation | Read-only metadata checks have deadlines independent of an installation already in progress; an unreaped probe can yield cleanup failure. |
| P10.012 | M | D | Released package and main | Main, the published package, installed instructions and the running registered server can have different revisions. |
| P10.013 | M | D | Run REA from a checkout | A built source checkout is not the same artifact as a release; some Windows-native controls require additional build output. |
| P10.014 | M | D | Skill-only installation | The skill package contains instructions and references, not registration or installed engines. |
| P10.015 | M | D | Supported agents | Automatic setup supports a specified set of local clients; other connectors can have different registration paths. |
| P10.016 | - | N | DeepSeek Harness | Pointer to separate client-specific setup notes. |
| P10.017 | M | D | llama.cpp | The local model server can use manual stdio registration but is not an automatic setup client ID. |
| P10.018 | - | N | Other client settings | Pointer to other client-specific settings. |
| P10.019 | M | D | Hopper | Hopper is separately licensed; detection, approved installation, and removal of REA do not transfer ownership of that installation. |
| P10.020 | M | D | Launcher paths and troubleshooting | Multiple launchers may exist; macOS discovery checks canonical locations before alternative bundles. |
| P10.021 | M | D | Hopper in CI | The unattended Linux path is documented against vendor demo mode, not evidence for every paid-license configuration. |
| P10.022 | M | D | Ghidra | Ghidra requires a compatible existing installation and full JDK; Linux/macOS support is distinguished from experimental Windows x64 P0. |
| P10.023 | M | D | Missing macOS native decompiler | On macOS a release archive may lack the native decompiler despite a present Ghidra installation; diagnosis distinguishes that missing component. |
| P10.024 | M | D | macOS arm64 native decompiler | Host architecture matters for the native decompiler; Apple Silicon has its own build considerations rather than proving x64 parity. |
| P10.025 | M | D | Automatically checkpoint an owned Ghidra Program | Optional checkpointing saves an owned complete Program after successful analysis, not merely a portable result summary. |
| P10.026 | M | D | Reuse an existing Ghidra project | Reusing an existing local project requires identifying the selected program; a project can contain more than one. |
| P10.027 | M | D | Ghidra import language and analysis seeds | Explicit language/compiler choices are checked against provider definitions and recorded in the analysis profile. |
| P10.028 | M | D | Ghidra heap and CPU controls | Resource settings are fixed from the launching environment for a new provider session; defaults and precedence affect comparison of runs. |
| P10.029 | M | D | Ghidra diagnostics and verification | Reported nested provider causes are bounded and mark truncation; the original error is not necessarily fully displayed. |
| P10.030 | M | D | Agent plugins and marketplaces | Several plugin manifests use the same npm artifact and canonical bundled skills; their presence is not independent replication. |
| P10.031 | M | D | Cursor Marketplace | The Cursor plugin includes both server and skill, not a server-only install. |
| P10.032 | M | D | MCP Registry | Registry discovery resolves to the existing npm package rather than a second distribution artifact. |
| P10.033 | M | D | Package runners and global installation | Package managers can consult settings in the caller's directory, a separate source of behavior before analysis starts. |
| P10.034 | M | D | npm workspace errors before REA starts | npm workspace conflicts may fail before REA runs even when the desired package is cached. |
| P10.035 | M | D | Global installation wrapper | The optional wrapper only installs the global npm package; selecting a script tag and selecting the package version are distinct. |

<a id="p11"></a>
## P11 · Testing REA

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/development/testing.md) · 16 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Testing REA | The guide separates local feedback, provider-specific verification and installed-client runs; historical records may use older names. |
| P11.002 | M | D | Developer commands | Fast local checks address changed behavior; complete CI evidence is a separate merge criterion. |
| P11.003 | M | D | Verifier scripts | Verifiers manage external tool processes through shared ownership and cleanup rather than assuming that parent exit proves cleanup. |
| P11.004 | M | D | CodeQL production scope | Production CodeQL deliberately excludes fixture and test paths while retaining production boundaries; its result is scoped. |
| P11.005 | M | D | Choose verification for the change | The strongest appropriate public workflow is preferred; a real-provider behavioral claim needs the matching provider lane. |
| P11.006 | M | D | Provider-backed workflow verification | Provider verification starts from the promised facts and analyst question, not whether an upstream command returned successfully. |
| P11.007 | M | D | Public-corpus checks | Synthetic cases cover chosen edge cases; published inert files add parser variation without exercising the downloaded application. |
| P11.008 | M | D | Checking installers and publisher downloads | Installer support on a host, the publisher download and the installed tool's readiness are separate stages to check. |
| P11.009 | M | D | Test design and pruning | Prefer observable consumer behavior over tests that mirror implementation details; a filename or suite name is not test depth. |
| P11.010 | M | D | Boundary regressions | Parser and projection regressions should check meaning at the producer and consumer, not just acceptance of one malformed input. |
| P11.011 | M | D | Lifecycle regressions | Lifecycle coverage checks retained IDs and unknown revisions separately from engine cache clearing, including cleanup failure. |
| P11.012 | M | D | Behavioral depths | Module, composition and end-to-end tests exercise different boundaries and cannot stand in for one another. |
| P11.013 | M | D | End-to-end, integration and golden evidence | An injected provider can validate integration behavior but cannot establish real-provider semantics; real producer goldens are a separate evidence class. |
| P11.014 | M | D | Coverage and timing | Coverage thresholds do not replace named boundary or provider scenarios; percentages are not behavioral verification. |
| P11.015 | M | D | Pull-request test selection | PR selection runs affected checks; scheduled sweeps and release qualification have different coverage populations. |
| P11.016 | M | D | Real-toolchain verification lanes | Record which real-toolchain lane ran and which was unavailable; an unrun engine is not a passing engine. |

<a id="p12"></a>
## P12 · Windows Ghidra P0

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/providers/windows-ghidra-p0.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Windows Ghidra P0 | Windows x64 P0 is explicitly experimental and read-only. Main and older published packages admit different inputs. |
| P12.002 | M | D | Supported boundary | The boundary requires supported Windows x64, fixed local volumes, specific runtime dependencies and admitted target types, not arbitrary Windows configurations. |
| P12.003 | M | D | Database edit boundary | Database edits are unavailable before mutation starts; this is a capability refusal rather than an edit success. |
| P12.004 | M | D | Configuration | Diagnostics distinguish missing native controls, filesystem failures and host incompatibility. Re-registering a client does not install the missing artifact. |
| P12.005 | M | D | Native authority and target identity | Requested paths, opened paths and file identities are distinct; the documented lane excludes changing drive namespaces. |
| P12.006 | M | D | Private runtime, transport, and lifecycle | Access checks limit the private runtime to the current user and SYSTEM but do not sandbox same-user processes or the provider. |
| P12.007 | M | D | Restricted hosts | A child provider may lack write access even when REA can write to a directory; parent readiness is insufficient. |
| P12.008 | M | D | Verification | Hosted package/startup verification is separate from real Ghidra acceptance on a protected host. The latter checks an ordinary user, unchanged source digest and cleanup—not all hostile inputs or concurrent path mutation. |

<a id="p13"></a>
## P13 · IDA provider

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/providers/ida-provider.md) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | IDA provider | REA adapts existing upstream installations; an attached GUI and a headless engine have different ownership and prerequisites. |
| P13.002 | M | D | Supported upstream versions | Compatibility is checked against specific upstream tool/resource profiles, not just an installed product name. |
| P13.003 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P13.004 | M | D | Native IDA MCP bridge | IDA Free's cloud decompiler may require network consent even for a local input. Returned pseudocode has traversal limits; a cloud failure remains an explicit failure. |
| P13.005 | M | D | Migrate a legacy attached registration | A legacy attached registration is refused rather than silently connected using a different protocol. |
| P13.006 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P13.007 | M | D | Use the official Hex-Rays IDA MCP | The official headless adapter needs a compatible upstream IDA/idalib and Python environment; REA does not install them. |
| P13.008 | M | D | Start from an existing IDA database | An existing database starts with saved analyst names, types and comments, not a clean new auto-analysis. |
| P13.009 | M | D | Connect an agent once | The installed adapter must actually support the documented configuration; main can be ahead of the release. |
| P13.010 | M | D | Coverage and evidence | Admission is explicit by input format and CPU family; recognizing a CPU does not imply supported provider analysis. |
| P13.011 | M | D | Verification | Provider verification uses the real configured server, public CLI/MCP, output contracts and source-preservation checks; it is not merely catalog discovery. |

<a id="p14"></a>
## P14 · Kuna provider

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/kuna-provider.md) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Kuna provider | Kuna is a separately supplied executable; the guide identifies a recommended verified release, not all upstream releases. |
| P14.002 | M | D | Configure | Diagnosis uses the selected client's environment; an unresolved setting keeps readiness unknown rather than borrowing a terminal account's setup. |
| P14.003 | M | D | What Kuna answers | The capability table attributes returned fields to distinct provider results rather than a single universal source representation. |
| P14.004 | M | D | How answers are produced | Looking up the selected path can avoid initializing analysis; other operations may reuse retained exports or compute new results. |
| P14.005 | M | D | Mach-O data entries | Mach-O exports can be data; the section table qualifies entries instead of assuming every exported name is a function. |
| P14.006 | M | D | Strings | String results come from a shared bounded-purpose scan of digest-checked input; they are not evidence that a referenced string was used at runtime. |
| P14.007 | M | D | Calls and references | Relationship indexes can be produced without C or assembly bodies. A relationship result does not imply a full decompilation. |
| P14.008 | M | D | Provenance and limitations | Entry/extents and pseudocode are provider derivations; a cold result may differ from an export. Exact text across different providers is not a valid equality test. |
| P14.009 | M | D | Cache ownership | Immutable published exports are digest-manifested and separate from staging, including work awaiting cleanup. |
| P14.010 | M | D | Verify with a real Kuna | The lane uses a compiled source-owned fixture. Incomplete cleanup keeps the workspace and reports failure rather than being counted as a clean pass. |

<a id="p15"></a>
## P15 · Ghidra provider semantics

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/providers/ghidra-provider.md) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | M | D | Ghidra provider semantics | Default import produces an ephemeral database; editing capabilities differ across platforms, with Windows P0 read-only. |
| P15.002 | M | D | Request payload ceiling | The bound applies to encoded UTF-8 request size including escaping, before transport—not just apparent character count. |
| P15.003 | M | D | Admitted inventory semantics | A headless import owns one Program; address spaces and external names are preserved, so bare numeric addresses or symbol counts can mislead. |
| P15.004 | M | D | Decompiler and value-flow budgets | Decompiler and data-flow results have operation, input and edge budgets; a result boundary is not a complete model of all flows. |
| P15.005 | M | D | C text for signatures and type definitions | C-text input is bounded before a parser phase that cannot be cancelled, rather than promising instantaneous cancellation. |
| P15.006 | M | D | PE debug-symbol coverage | Absent debug-symbol metadata remains null; a reference to a symbol file is distinguishable from its being loaded. |
| P15.007 | M | D | Loaded addresses and file offsets | Loaded addresses, file offsets and inventory counts have different semantics; overview counts include external functions and provider-defined strings. |
| P15.008 | M | D | Active request cancellation | Queued cancellation leaves the session untouched; active cancellation depends on the operation. |
| P15.009 | M | D | Admitted function-analysis semantics | Concurrent clients can share startup yet cancel independently. Failed cleanup has its own recorded error. |
| P15.010 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p16"></a>
## P16 · Testing lanes and provider verification

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/testing-lanes.md) · 27 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | - | N | Testing lanes and provider verification | Verification-lane directory; links back to test-design guidance. |
| P16.002 | M | D | Real-toolchain verification lanes | Real-provider verification is version- and capability-specific, including ownership/cleanup checks, not a blanket suite pass. |
| P16.003 | M | D | Android APK analysis | The Windows Android lane requires matching native controls and distinguishes cancellation/disconnect from ordinary successful output. |
| P16.004 | M | D | Apktool resource decoding | Resource-decoding verification identifies a real external launcher, input and recorded package version; no automatic download is part of the check. |
| P16.005 | M | D | Flutter build identification | A real Flutter sample checks positive identification; the optional non-Flutter input is a separate negative control. |
| P16.006 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P16.007 | M | D | Optional NativeAOT Ghidra analysis | A synthetic parser golden is separate from the optional Ghidra annotation component and cannot establish that component's behavior. |
| P16.008 | M | D | IDA MCP adapter | IDA verification depends on an existing configured upstream server; it does not prove an arbitrary fresh installation works. |
| P16.009 | M | D | Kuna lane | Kuna uses a host compiler and source-owned fixtures with and without symbols; both the provider and build dependencies matter. |
| P16.010 | M | D | DOS Ghidra analysis | The DOS lane uses a source-owned fixture without a DOS emulator, so it does not establish game-level runtime behavior. |
| P16.011 | M | D | Apple Interface Builder archives | The Interface Builder lane builds a fixture with the real Apple compiler and checks the production CLI and server, not just an XML parser. |
| P16.012 | M | D | Native platform baseline in CI | Documentation-only changes can select a lighter CI path; a passing PR does not imply all native engines ran. |
| P16.013 | M | D | Termux Android browser smoke test | Termux browser verification is manual while the emulator setup is being validated, not continuously established support. |
| P16.014 | M | D | Packet capture analysis | Packet-summary verification uses a saved capture and separately supplied tools; platform-specific verification must be reported separately. |
| P16.015 | M | D | Apple native metadata and UI | A source-owned Apple fixture checks refusal when its selected path changes state; it is not a claim about every Apple application. |
| P16.016 | M | D | Firmware adapters | Firmware adapter verification depends on host process ownership checks and can return a capability error before the provider starts. |
| P16.017 | M | D | JavaScript source recovery | Source recovery has a pinned external tool and host-specific prerequisites; formatted output is derived material. |
| P16.018 | M | D | Captured website source-map lane | The source-map lane pairs real Chromium export with compiler-produced mappings; it tests source-point tracing rather than every website. |
| P16.019 | M | D | JavaScript large-output lane | A small graph with shared leaves exercises output beyond a single runtime string; the check concerns serialization, not typical target size. |
| P16.020 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P16.021 | M | D | Offline binary layout | Offline layout verification depends on a specified host, cross-toolchains and independent producer outputs; architecture coverage is finite. |
| P16.022 | M | D | Offline EVM interface | The offline interface lane compiles source-owned fixtures with a pinned compiler; declared interface facts are not runtime effects. |
| P16.023 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P16.024 | M | D | Exported environment bundles | Environment-bundle checks depend on a separate container runtime and a pinned external framework; packaging and execution are distinct boundaries. |
| P16.025 | M | D | Agent evaluation and conformance records | Agent conformance and catalog-loading evaluations separate observed usage, advertisement size and known-answer correctness. |
| P16.026 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P16.027 | M | D | Offline WASM artifacts | Offline WASM checks require pinned companion tools; their absence must not be counted as full tool-backed verification. |

<a id="p17"></a>
## P17 · Measure MCP catalog costs in Codex

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/mcp-catalog-evaluation.md) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | Measure MCP catalog costs in Codex | Catalog transport bytes, submitted tokens and whole-task cost measure different things; an empty response cannot establish investigation cost. |
| P17.002 | M | D | Run a controlled loading comparison | The comparison isolates disposable client profiles and keeps execution separate from source and output directories; it makes real model requests. |
| P17.003 | M | D | Read the evidence | Each trial has a same-mode no-server control. Failed pairs remain visible but do not enter the median; small negative differences can be measurement variation. |
| P17.004 | M | D | Evaluate completed investigations too | Completed-task evaluations need a known-answer rubric, matched inputs and authority, not just a cheap response that never requested tools. |

<a id="p18"></a>
## P18 · Codex MCP catalog observations, 2026-11-05

[Source](https://github.com/morluto/rea/blob/8cacd2757dfe6da3f92055783b1bbe2024f4ab3a/docs/verification/mcp-catalog-codex-2026-11-05.md) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | M | D | Codex MCP catalog observations, 2026-11-05 | A dated Codex run reported little empty-response overhead on its supported host but far greater cumulative usage on one completed package question; neither is a universal estimate. |
| P18.002 | M | D | Advertisement and empty-response costs | The reported 234-tool, roughly four-megabyte catalog is serialized advertisement, not model tokens. Repeated paired client runs and a readiness check are separate evidence. |
| P18.003 | M | D | Completed real-package pilot | Both pilot arms checked three package-manifest fields against independent JSON ground truth and cited retained evidence; dependency modules and runtime behavior were unexamined. |
| P18.004 | M | D | Verification and exclusions | Reassessment preserved all 18 control transcripts and kept missing usage unknown. Failed profiles were recorded rather than folded into valid token comparisons. |

