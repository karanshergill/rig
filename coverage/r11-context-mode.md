# R11 · context-mode

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/mksglu/context-mode)

**Corpus.** Captured the supplied repository page and pinned the default-branch source on 2026-12-03. Ordered units are title/opening plus every body heading and meaningful disclosure-panel summary; fenced examples, link menus and banners are not units. Compared parsed CommonMark/HTML heading and summary counts with an independent fence-aware scan of raw source. Empty grouping headings are navigation; examples are not evidence of execution. Revision 1b35f94992a8e3f1ccd770a9fdb822b72971c958. README: 16 headings plus 13 disclosure panels (11 host instructions, install evidence, Gateway feature table). Includes cited ADR-0009; installation, performance and privacy/security sources; benchmark overview, historical results, all seven current group descriptions, fixture provenance, current aggregate, two example evidence notes and four machine receipts linked directly by the README. For JSON: one batch receipt; one unit per recorded terminal call; example summary/event-stream pair; aggregate provenance plus each ordered result group, not 66 independent replications. Live Engine security/privacy Markdown captured 2026-12-03; compare its host-prompt claims with R08. These are project-reported results, not reruns. No traversal of other ADRs, executable fixtures, hosted Gateway product documentation tree, star profiles, media or external services.

**Accounting.** 23 page/section sets; 227 units. Prior missing → documented: 203; prior partial → documented: 17.

<a id="p01"></a>
## P01 · README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/README.md) · 29 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | Context Mode | The project describes the local plugin as permanently free for 11 agents; the hosted Gateway offers conversation recall and shared memory under a separate subscription. |
| P01.002 | P | D | Why | After installation, the sandbox and search work offline. A separate SQLite database per project retains full outputs while the agent receives selected results. |
| P01.003 | M | D | Adoption: stars and npm downloads | Charts refresh daily from GitHub star timestamps and npm download counts. The project reports 683,000 cumulative downloads through October 29, 2026. |
| P01.004 | M | D | Install | Installation varies by agent but requires Node 24.15.0 or newer throughout. Windows shell tools use Git Bash, which the diagnostic checks for. |
| P01.005 | M | D | Claude Code | Claude Code receives hooks in its marketplace plugin package alongside MCP support and skills. The documented removal step removes the marketplace. |
| P01.006 | M | D | Codex | Codex installs the marketplace plugin with MCP and skills, but its file-based hooks require a separate, one-time trust step. |
| P01.007 | M | D | Gemini CLI | Gemini CLI manages the plugin as an extension with packaged hooks and skills. The documented MCP check runs with workspace trust enabled. |
| P01.008 | M | D | Qwen Code | Qwen Code installs the named release branch as an extension with packaged hooks, MCP and skills; its extension list shows installation status. |
| P01.009 | M | D | Pi | Pi installs the npm package as an extension. Its event handlers implement hooks, and the plugin itself supplies the context tools and skills. |
| P01.010 | M | D | OMP | OMP manages installation and upgrades through its plugin manager. The plugin supplies its own event handlers and context tools, along with skills. |
| P01.011 | M | D | OpenCode | OpenCode uses plugin event handlers and supports MCP and skills. The option for checking MCP registration differs between versions 1.19 and 2. |
| P01.012 | M | D | Copilot CLI | Copilot CLI setup uses the global npm package and a hook file. Agent-specific diagnostics check setup, while Copilot separately lists MCP registrations. |
| P01.013 | M | D | Kiro | Kiro setup uses the global npm package to configure file-based hooks, MCP and skills. Diagnostics and configuration removal can target Kiro specifically. |
| P01.014 | M | D | VS Code (Copilot) | VS Code’s Copilot integration uses a hook file and supports MCP and skills. Setup, diagnostics and removal target VS Code through the global package. |
| P01.015 | M | D | ZCode | ZCode supports marketplace installation. The npm setup shared by all agents also handles repairs, previewing changes and restoring saved configuration if a step stops early. |
| P01.016 | M | D | How we tested the install | The project reports three-platform package checks for all 11 agents. Agent-specific testing was narrower for VS Code and Kiro, covering hook invocation and loading respectively. |
| P01.017 | M | D | Try it | The project reports one Claude Code run per example with answers compared to source data. These runs are distinct from the five-repeat byte benchmark. |
| P01.018 | M | D | See the saving | Invocation varies by agent, but the stats skill displays the underlying report unchanged. One documented single-call session reported 3.7 KB against 1,015.5 KB raw. |
| P01.019 | P | D | Use cases | Full output remains searchable locally. For the same 191,120-byte commit log, the table reports 204 bytes reaching context through Bash versus 2,842 through a host tool. |
| P01.020 | M | D | Benchmarks | The project reports a 99.4% median reduction across 36 cases with at least 10 KB of raw output, using five-run medians per case. |
| P01.021 | P | D | Longer sessions | After compaction, a snapshot capped at 2,048 bytes restores session state; full tool output remains searchable by keyword in the local project database. |
| P01.022 | M | D | Speed | The benchmark reports 7.5–12.3 ms of added hook startup time across agents; 20 searches over eight indexed files took 1.62 ms at median and 6.70 ms at most. |
| P01.023 | P | D | How it works | On hosts that run tools before hooks, the plugin indexes results over 4,096 bytes and returns matching excerpts. Hook errors are logged and the call is allowed. |
| P01.024 | P | D | Tools | Batch processing combines execution, indexing and search in one call. The purge tool permanently deletes indexed data within the selected session, source or project. |
| P01.025 | M | D | Security and privacy | The plugin documents local storage and no telemetry. Its sandbox limits what reaches the conversation; executed code retains the user’s file and network access. |
| P01.026 | M | D | Context Mode Gateway | The free plugin searches one local project. The optional Gateway routes requests through its server and advertises cross-agent memory under a separate subscription. |
| P01.027 | M | D | Gateway features, from contextmode.ai/docs | Gateway documentation describes archiving tool results over 2,048 bytes and substituting pointers. It reports 37.6% lower mean cost across three paired long-session comparisons. |
| P01.028 | M | D | License | ELv2 permits free workplace use, modification and redistribution but restricts hosted offerings exposing substantial functionality, interference with license-key protections and alteration of licensor notices. |
| P01.029 | - | N | Community | Collects defect-reporting, feedback, contribution and video-listing policies; these community procedures add no software behavior or runtime constraint. |

<a id="p02"></a>
## P02 · docs/architecture/adr/0009-compaction-and-memory.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/docs/architecture/adr/0009-compaction-and-memory.md) · 23 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | - | N | ADR-0009: State after compaction = budgeted greedy selection over the session journal | Records acceptance of the replacement decision and its evidence trail; the opening metadata adds no runtime rule. |
| P02.002 | M | D | Best practice (sources) | Because Claude Code restores recent files itself, the added context carries paths rather than contents. Other adapters may defer delivery until the next prompt. |
| P02.003 | M | D | v1 failures this fixes | Earlier snapshots truncated individual entries without bounding total size. A clock made output unstable, and errors remained listed after resolution. |
| P02.004 | P | D | Decision | Identical session journal rows produce identical state without model calls or regular expressions. Selected entries appear whole or by reference. |
| P02.005 | P | D | 0. Journal write path | The server records its own calls when handlers return; hooks record only other adapters’ host calls. Both use the same project database resolver. |
| P02.006 | P | D | 1. Journal (in context.db ) | Command keys normalize whitespace outside quotation marks. Claude Code needs a failure hook to record failed host calls, but the server records its own failures independently. |
| P02.007 | M | D | 2. Candidates | Selection pins the latest request and allows 85 candidates per section. A matching success clears an error; a missing session identifier suppresses injection. |
| P02.008 | M | D | 3. Score (integers only) | Integer scores combine section weight, age and repetition. Open errors have the highest base weight; successful commands can clear errors but cannot earn a place. |
| P02.009 | P | D | 4. Selection: budgeted lazy greedy (knapsack by score/size) | Within 2,048 bytes, selection favors score per byte and discounts sections already represented. Entries exceeding 640 bytes become references that retrieve the complete row. |
| P02.010 | P | D | 5. Render | Rendering fixes section order and orders entries by sequence. Computing the block once per turn gives every request in that turn identical bytes. |
| P02.011 | P | D | 6. Delivery: one path per agent | Pointer-only delivery requires a per-release adapter check. Claude Code retains full-block delivery: the isolated trial reported no retrieval calls across 50 sessions. Kiro lacks a compaction signal. |
| P02.012 | M | D | 7. Memory | The system retains users’ prompts rather than classifying their intent. Automatic memory remains searchable but is not injected after compaction. |
| P02.013 | M | D | Golden cases (GP6) | The specified golden cases bound a 10,000-row journal’s rendered block to 2,048 bytes and exclude resolved errors. One open error was reportedly skipped for space. |
| P02.014 | M | D | Open | The retrieval evaluation reported 0.04 for every file-by-topic variant. Storing the turn’s prompt terms on each edit record remains untested. |
| P02.015 | M | D | 8. Memory-R6 additions: sort:"timeline" , the decision tag, cross-session ranking | The decision adopts chronological search and decision tagging while excluding embeddings and query-time model calls. |
| P02.016 | M | D | 8.1 ctx_search sort:"timeline" | Timeline search merges three scoped sources by UTC timestamp and extends pages through ties. Its cursor denotes milliseconds since the epoch, not a journal sequence. |
| P02.017 | M | D | 8.2 The decision tag | Structured answers and matching option labels create searchable decision records. Free-form choices remain ordinary prompts, and decision records do not compete for compaction space. |
| P02.018 | M | D | 8.3 Cross-session relevance ranking | Session relevance uses BM25 alone. Broader searches put current-session hits first, then combine text-match and recency ranks rather than sorting solely by text score. |
| P02.019 | M | D | 8.4 Golden cases (GP6 extension) | Acceptance cases require repeatable timeline order, sequence-based tie breaking and rejection of mismatched nonzero cursors. The cross-session ranking case is explicitly unmeasured. |
| P02.020 | M | D | 9. Memory-R7: retrieval ranking, by measurement | The ranking decision cites an evaluation reporting 90 queries from seven projects; reference labels came solely from transcript structure, without model calls. |
| P02.021 | M | D | Measured | The evaluation reports recall@5 of 0.48 for per-scope rank fusion versus 0.27 for v1, with p95 latency rising from 8.6 to 27 ms. |
| P02.022 | M | D | Rule (current) | Search fuses per-scope BM25 rankings at k=60 without MMR. Decision tags filter rather than boost results; the p95 budget is 30 ms through 17,000 journal rows. |
| P02.023 | M | D | Changes | After compaction, prompts trigger recall of whole journal rows ranked by relevance, within a byte budget and without repeats per session. Before compaction, recall adds nothing. |

<a id="p03"></a>
## P03 · docs/performance.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/docs/performance.md) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Performance | The document limits reported figures to measurements traceable to repository sources; performance budgets come from contract constants and the technical specification. |
| P03.002 | M | D | Hook latency (GS6) | The single-machine evaluation reported a GS6 failure: tool-hook p95 reached 41 ms against a 40 ms budget, and 1 MiB benchmarks took roughly twice their budget. |
| P03.003 | M | D | Context bytes | Across 54 sessions, the A/B test reported that the plugin reduced median tool-result bytes from 46.5 to 31, while median session tokens rose from 36,217 to 38,252. |

<a id="p04"></a>
## P04 · bench/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/README.md) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | - | N | bench/ - context-mode benchmark suite and offline replay | Groups the benchmark suite and the offline transcript replay; the heading adds no behavior or measurement rule. |
| P04.002 | M | D | Suite: one folder per use case, one command | By default, the suite runs 66 scenarios three times each offline in fresh workspaces. It reports exact byte counts, estimates tokens and retains negative savings. |
| P04.003 | M | D | Offline replay (method) | Replay applies v2 policy to recorded Claude Code sessions to estimate changes in received bytes without running a model or assessing task success. |
| P04.004 | M | D | Input | Replay streams session files line by line, skips files over 200 MB and records the skip count. Only aggregate results enter the repository. |
| P04.005 | M | D | Pairing | Replay matches tool calls to results by call ID, counts duplicate results once per file and identifies subagent calls from the sidechain flag. |
| P04.006 | M | D | Bytes before (v1 / native reality) | The baseline counts UTF-8 bytes in tool-result text. It excludes image data from the byte total but records the number of image blocks. |
| P04.007 | M | D | Bytes after (v2) | Replay preserves allowed results, substitutes denial text for blocked calls, adds hints according to session throttles and counts only capped selections from oversized subagent results. |
| P04.008 | M | D | Known approximations (they are stated in the results too) | Replay approximates file size from numbered read results. Baselines may include v1 effects; the main estimate excludes follow-up calls, whose cost is bounded separately. |
| P04.009 | M | D | Statistics | Replay reports total byte savings by tool and across the corpus. Each tool’s median and nearest-rank 90th percentile include only sessions that used it. |
| P04.010 | M | D | Run | Replay writes aggregate JSON to a configurable destination and detailed session rows to separate private storage. The published results use aggregate values only. |

<a id="p05"></a>
## P05 · bench/RESULTS.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/RESULTS.md) · 25 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | - | N | v2 benchmarks | Groups the version 2 benchmark results without defining a separate test or behavior. |
| P05.002 | M | D | Summary (2026-10-21, v2-design 980272a5 ) | The final comparison reports 84% fewer median tool-result bytes on large tasks than without the plugin, but no overall reduction in session tokens. |
| P05.003 | M | D | Offline replay | Transcript replay reports 1.1% fewer bytes overall, or 1.5% more under the retry bound; it did not test answer quality or subsequent tool use. |
| P05.004 | M | D | Offline replay after D-M7-RR-1/2 (run-then-replace, no hints) | Replacing oversized results with selected excerpts and removing hints raised reported replay savings from 1.1% to 6.8%; later retrieval of omitted text was not counted. |
| P05.005 | M | D | Live A/B | Both arms reportedly found every expected value, but the plugin used 6.7% more session input at the task median across 20 single-turn tasks. |
| P05.006 | M | D | Quick A/B | Only the task with three consecutive large outputs reportedly used fewer tokens with v2 than without the plugin; each configuration ran each task only once. |
| P05.007 | M | D | Cost per session | Nine plugin tools reportedly added about 1,200 tokens to the initial prompt. Warm-cache sessions cost $0.002–$0.005 more; the proposed cold-cache explanation remained unverified. |
| P05.008 | M | D | Method check | A second reader reportedly reproduced the offline totals and live medians from existing records; the scripted success check assessed expected-value presence, not overall answer quality. |
| P05.009 | M | D | Replace live proof | Six early plugin sessions reportedly delivered essentially complete 20–28 KB results below the native preview threshold; the event stream did not establish whether replacement hooks ran. |
| P05.010 | M | D | Replace live proof (after r1 shape fix) | After the first fix, all six sessions reportedly still delivered full terminal results apart from the trailing newline; only session-start hook events appeared in the stream. |
| P05.011 | M | D | Saving loop | Round 5 used the latest user prompt to rank chunks. Reported savings reached 94.12% offline and 88.90% live; the live shortfall was within two-run variability. |
| P05.012 | M | D | Re-measure after the final push (2026-10-21, 980272a5 ) | Three reruns reported median savings of 94.21% offline and 87.23% live. The same gate check failed each time; neither alternative build improved live savings. |
| P05.013 | M | D | Memory | The reported resume trial recovered testing as the next action; identifying the next step did not show the tests were run. |
| P05.014 | M | D | Numbers | R2 reportedly retrieved a relevant result in the top five for all six synthetic queries, versus 74.3% across 148 earlier real queries and none of 18 file queries. |
| P05.015 | M | D | Open items | Limited vocabulary overlap hindered file retrieval. Private journals prevented rechecking earlier compaction and timeline misses, and single model trials cannot establish pass rates. |
| P05.016 | M | D | Final A/B: off, v1, v2 | Across six tasks, v2 reportedly used fewer tokens than v1 on every task but 5.5% more than disabling the plugin at the median, with three runs per comparison. |
| P05.017 | M | D | Compaction pointer (T-CMP) | Each pointer variant reportedly scored 7/10 without invoking either retrieval tool. All 15 misses came from one case-sensitive fixture, limiting conclusions about other sessions. |
| P05.018 | M | D | Replace live root cause | Claude Code kept the original Bash output when the hook returned plain text. With the expected structured response, the model reportedly saw 187 characters instead of 19,997. |
| P05.019 | M | D | Replace live proof (impl/replace-live) | Outside a Git repository, the model saw the original output and still answered correctly. |
| P05.020 | M | D | Replace live proof, non-git cwd | After the directory fix, both tested output sizes reportedly produced identical replacements inside and outside Git repositories. Trials that shortened output before the hook were excluded. |
| P05.021 | M | D | Replace live proof (final) | All 16 final runs reportedly returned fewer than 200 characters and preserved the correct last number, including 60,090-byte outputs inside and outside Git repositories. |
| P05.022 | M | D | Final A/B (after final push) | Despite smaller tool results, v2 reportedly used 5.7% more tokens on small tasks and 19.6% more on large tasks than disabling the plugin; extra turns counted cached reads again. |
| P05.023 | M | D | Final A/B 3 (after the replace and threshold work) | After threshold changes, reported median per-task token savings versus disabling the plugin were 3.8% on large tasks; small tasks used 5.6% more. All 81 sessions passed. |
| P05.024 | M | D | Compaction push recall | With case-insensitive scoring, both policies reportedly scored 10/10 on Sonnet without retrieval calls. The shipped policy scored 4/5 on Opus; injected context size was not recorded. |
| P05.025 | M | D | No-compaction check (bench/live/ab-quick.mjs, v2 arm, 2 runs, 5 tasks) | Without compaction, both arms reportedly passed 10/10, but v2 used 5.7% more median tokens. The report attributes this to tool definitions without independently isolating their cost. |

<a id="p06"></a>
## P06 · bench/evidence/try-it-2026-11-02/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/evidence/try-it-2026-11-02/README.md) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Try it prompts, live run of 2026-11-02 | Each prompt ran once. The report attributes 95.7–99.96% byte savings to Context Mode tools on four prompts; shell pipelines reduced output on the other four. |
| P06.002 | M | D | Rerun | The rerun uses a separate home directory to preserve existing settings and records tool output for the selected prompt. Counts can change with live data. |

<a id="p07"></a>
## P07 · bench/a-sandbox/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/a-sandbox/README.md) · 29 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | A. Tool output processed in the sandbox (ctx_execute with file ) | Context Mode processes tool output in a sandbox; the chat receives only what the script prints, rather than the full input. |
| P07.002 | M | D | a-context7-react-docs | The React documentation summary identifies APIs and topics such as cleanup and dependencies. The benchmark reports 261 bytes returned from 6,075 bytes. |
| P07.003 | M | D | a-context7-nextjs-docs | The App Router summary identifies fetching and caching patterns and notes Pages Router migration coverage. The benchmark reports 249 bytes returned from 6,658 bytes. |
| P07.004 | M | D | a-context7-tailwind-docs | The Tailwind summary counts CSS classes, responsive variants, and flex or grid classes. The benchmark reports 186 bytes returned from 4,102 bytes. |
| P07.005 | M | D | a-playwright-snapshot | The Hacker News snapshot summary counts page elements and reports 30 stories. Its 299-byte output includes non-title text among the five listed entries. |
| P07.006 | M | D | a-playwright-network | The Playwright summary groups seven requests by address and resource type. The benchmark reports only a 12.7% reduction, from 400 to 349 bytes. |
| P07.007 | M | D | a-github-prs | The reported 719-byte summary covers five Next.js pull requests, retaining titles, authors, line changes, file counts, and labels rather than full descriptions. |
| P07.008 | M | D | a-github-issues | The React issue summary tallies labels and lists recent issues without their full bodies. The benchmark reports 1,139 bytes returned from 60,310 bytes. |
| P07.009 | M | D | a-test-output | The Vitest summary gives pass and failure totals and lists selected failures rather than every result. It reports eight failed tests across four failed suites. |
| P07.010 | M | D | a-tsc-errors | The TypeScript summary groups diagnostics by file and highlights frequent error codes instead of reproducing individual messages. It reports 50 errors across eight files. |
| P07.011 | M | D | a-build-output | The Next.js build summary counts routes, warnings, and errors. Its error excerpts include a successful compilation line for a file named error.tsx. |
| P07.012 | M | D | a-mcp-tools | The MCP catalog summary gives category counts and tool signatures instead of full input schemas. The benchmark reports 742 bytes for a 40-tool catalog. |
| P07.013 | M | D | a-access | The nginx summary replaces individual request records with status counts and average latency. It reports 88 errors among 500 requests and a 300-millisecond average. |
| P07.014 | M | D | a-git-log | The Git summary counts commits by change type rather than listing authors or messages. It reports 153 commits, including 57 features and 28 fixes. |
| P07.015 | M | D | a-analytics | The analytics summary replaces event rows with user counts, action and outcome totals, and mean latency. It reports 500 events across 50 users. |
| P07.016 | M | D | a-github-api-issues-large | The Next.js issue summary ranks labels and lists selected titles, states, and comment counts. The benchmark reports 818 bytes returned for 30 API records. |
| P07.017 | M | D | a-npm-install-log | The reported 435-byte npm summary counts requests, cache misses and non-200 responses, and lists the five slowest downloads instead of every fetch. |
| P07.018 | M | D | a-source-big | For the TypeScript file, the sandbox script reportedly counted 455 exports but listed only the first 25 names rather than returning their definitions. |
| P07.019 | M | D | a-git-log-large | The script groups commits by month and ranks message prefixes. The benchmark reports a 137-byte summary in place of 2,000 individual commit entries. |
| P07.020 | M | D | a-devtools-mcp-snapshot | Instead of the full SQLite page snapshot, the benchmark reports a 463-byte outline with the page root, link and role counts, and selected headings. |
| P07.021 | M | D | a-gh-issue-list-vite | For 40 open Vite issues, the reported summary omits issue bodies but retains their combined size, the oldest timestamp, label frequencies and eight title excerpts. |
| P07.022 | M | D | a-gh-pr-list-vite | Across 25 open Vite pull requests, the reported summary totals additions, deletions, files and check outcomes, with title excerpts and change counts for eight requests. |
| P07.023 | M | D | a-context7-query-docs-vite | The reported Vite documentation summary pairs five section headings with their source files and counts four code blocks without returning the examples themselves. |
| P07.024 | M | D | a-vitest-run-vite | The reported Vitest summary places all 25 failures in one file and includes timing, test totals and the first failure’s cause rather than every trace. |
| P07.025 | M | D | a-biome-lint-vite | The reported Biome summary groups 1,063 diagnostics by severity and ranks the most frequent rules and files rather than listing individual findings. |
| P07.026 | M | D | a-pnpm-install-vite | The pnpm summary counts warnings without listing them and retains the final progress update and exit status; the benchmark reports 40 warnings despite successful completion. |
| P07.027 | M | D | a-docker-logs-mongo | The reported MongoDB summary groups 174 log entries by severity and component, retaining selected warning excerpts rather than all ten warnings in full. |
| P07.028 | M | D | a-terraform-plan | The reported Terraform summary groups 72 planned additions by resource type, shows no changes or deletions, and counts sensitive values without displaying them. |
| P07.029 | M | D | a-git-log-stat-vite | For 300 Vite commits, the reported summary retains the date range, counts 76 authors and ranks frequently touched paths instead of displaying per-commit file statistics. |

<a id="p08"></a>
## P08 · bench/f-hook-redirect/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/f-hook-redirect/README.md) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | F. Hook redirect (flooding calls denied or replaced) | Context Mode limits what enters the conversation either by redirecting a call before it runs or by substituting a summary after it finishes. |
| P08.002 | M | D | f-read-large-file | The benchmark reports a 371-byte denial instead of the 46,216-byte access log. The reply identifies the execution tool because the log exceeds the single-read limit. |
| P08.003 | M | D | f-read-big-source | The hook blocks a direct read when the source file exceeds the single-read limit. The benchmark reports a 374-byte redirect rather than 61,576 bytes of source. |
| P08.004 | M | D | f-read-small-file | The hook permits the small file read without summarizing it. The benchmark reports the same 1,764 bytes with and without Context Mode. |
| P08.005 | M | D | f-webfetch | The hook denies a direct fetch of the SQLite FTS5 manual. The benchmark reports a 435-byte reply pointing to indexing and search for relevant passages. |
| P08.006 | M | D | f-bash-dump-post | The terminal command finishes before the hook replaces its output. The benchmark reports a 204-byte summary in chat; the full 191,120-byte commit log remains searchable. |
| P08.007 | M | D | f-bash-curl-post | The hook allows the GitHub API request to finish. The benchmark reports a 291-byte summary in chat while the full 219,175-byte response remains searchable. |
| P08.008 | M | D | f-read-vite-config | The Vite configuration source exceeds the single-read limit. The benchmark reports a 375-byte denial naming the execution tool instead of returning the 91,362-byte file. |
| P08.009 | M | D | f-webfetch-vite-docs | The benchmark reports a 439-byte redirect instead of the 271,731-byte Vite features guide. The hook denies the fetch and points to indexing and passage search. |

<a id="p09"></a>
## P09 · bench/d-externalize/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/d-externalize/README.md) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | P | D | D. Large output externalization (&gt;100 KB kept whole in FTS5) | Context Mode stores the full output in a local search index. Chat receives the opening excerpt and a pointer for later searches. |
| P09.002 | M | D | d-synth-120k | For the smaller seeded log, the benchmark reports median chat output falling from 80,008 to 2,319 bytes across five runs. Search retrieved all three sampled lines. |
| P09.003 | M | D | d-synth-1m | For the larger seeded log, the benchmark reports median chat output falling from 666,796 to 3,380 bytes across five runs. Search retrieved all three sampled lines. |
| P09.004 | M | D | d-real-github-json | For the 219,175-byte GitHub issues response, the benchmark reports a five-run median of 4,060 bytes in chat. Search found the first, middle and last lines. |
| P09.005 | M | D | d-real-git-log | For the 191,120-byte Git history, the benchmark reports a five-run median of 2,842 bytes in chat. Search found the first, middle and last lines. |

<a id="p10"></a>
## P10 · bench/g-overhead/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/g-overhead/README.md) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | G. Overhead (hook latency, search latency, index time, full session) | The benchmark compares hooks for ten agents against Node startup alone, times search and indexing, and counts tool-output bytes entering chat during one debugging session. |
| P10.002 | M | D | g-hook-claude-code | Claude Code runs its hook after each tool call. For small payloads, the benchmark reports median overhead of about 12.3 ms across five runs. |
| P10.003 | M | D | g-hook-codex | Codex runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 8.1 ms across five runs. |
| P10.004 | M | D | g-hook-gemini | Gemini CLI runs its hook after each tool call. For small payloads, the benchmark reports median overhead of about 9.2 ms across five runs. |
| P10.005 | M | D | g-hook-qwen | Qwen Code runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 8.0 ms across five runs. |
| P10.006 | M | D | g-hook-copilot-cli | Copilot CLI runs its hook after each tool call. For small payloads, the benchmark reports median overhead of about 8.2 ms across five runs. |
| P10.007 | M | D | g-hook-vscode | VS Code runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 8.8 ms across five runs. |
| P10.008 | M | D | g-hook-kiro | Kiro runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 7.5 ms across five runs. |
| P10.009 | M | D | g-hook-zcode | ZCode runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 7.6 ms across five runs. |
| P10.010 | M | D | g-hook-pi | Pi runs its hook when each tool returns a result. For small payloads, the benchmark reports median overhead of about 8.6 ms across five runs. |
| P10.011 | M | D | g-hook-opencode | OpenCode runs its hook before each tool call. For small payloads, the benchmark reports median overhead of about 7.6 ms across five runs. |
| P10.012 | M | D | g-search-latency | For 20 queries against eight locally indexed outputs, the benchmark reports 1.6 ms per search, a 6.7 ms maximum, and replies of roughly 3,664 bytes. |
| P10.013 | M | D | g-index-per-mb | Context Mode indexes three files totaling 625,649 bytes locally in one pass. The reported five-run median is 89 ms, or roughly 150 ms per MB. |
| P10.014 | M | D | g-session-total | Hooks summarized eight tool outputs, and three searches returned excerpts. The benchmark reports 3,266 bytes entering chat instead of 281,261, a 98.8% reduction for this session. |

<a id="p11"></a>
## P11 · bench/e-continuity/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/e-continuity/README.md) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | P | D | E. Session continuity (compaction and resume) | Context Mode hooks record tool activity in a session journal; after chat compaction, ctx_resume returns a summary rather than the full outputs. |
| P11.002 | M | D | e-debug-session | For six debugging outputs totaling 136,223 bytes, the benchmark reports a median resume summary of 522 bytes across five runs, listing sources rather than their contents. |
| P11.003 | M | D | e-long-session | For 40 synthetic outputs generated from a fixed seed, the benchmark reports a median resume summary of 2,019 bytes across five runs, versus 442,893 bytes of output. |

<a id="p12"></a>
## P12 · bench/fixtures/data/SOURCE.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/fixtures/data/SOURCE.md) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Fixture source | The manifest identifies 15 test fixtures from upstream commit 90af14e and five skill documents used by two v1 indexing and search scenarios, not as v2 skills. |
| P12.002 | M | D | Added for the bench suite (2026-10-31) | The manifest records sources, byte counts and SHA-256 hashes for five stored fixtures; the scenarios generate three additional inputs from seed 20261031 without storing them. |

<a id="p13"></a>
## P13 · bench/results/2026-11-01-darwin-arm64.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/results/2026-11-01-darwin-arm64.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | context-mode benchmark tables (2026-11-01-darwin-arm64) | The benchmark reports five-run medians and ranges on an M1 Pro using a locally modified development build. Token counts assume four bytes per token. |
| P13.002 | M | D | A. Tool output processed in the sandbox (ctx_execute with file ) | Only the sandbox script’s printed summary enters context; it need not answer the question. Reported savings were 13% for network requests versus 99% for the page snapshot. |
| P13.003 | M | D | B. Knowledge retrieval (ctx_index + ctx_search) | FTS5 returns matching chunks rather than entire documents. The offline benchmark reports hits for every fixed query, but only two of five Supabase code blocks appeared intact. |
| P13.004 | M | D | C. Batch (ctx_batch_execute equivalent: ctx_batch) | Batch replies group results by query. The benchmark reports 92% and 94% savings on larger workloads, but the fixed header made the smallest reply larger than separate outputs. |
| P13.005 | M | D | D. Large output externalization (&gt;100 KB kept whole in FTS5) | Large outputs remain searchable in full while the immediate reply contains a size-limited excerpt and a reference. The benchmark reports finding all three markers in each fixture. |
| P13.006 | M | D | E. Session continuity (compaction and resume) | After compaction, both tested sessions reportedly returned recall text containing the requested answer. The benchmark checked answer presence and byte counts, not subsequent model performance. |
| P13.007 | M | D | F. Hook redirect (flooding calls denied or replaced) | The adapter redirected large reads and replaced bulky command results, but passed the small file unchanged. Reported hook savings exclude follow-up work; web tests used captured pages. |
| P13.008 | M | D | G. Overhead (hook latency, search latency, index time, full session) | After subtracting Node startup time, the benchmark reports 7.5–12.3 ms of median hook overhead across adapters for an allowed call; each hook used a fresh process. |

<a id="p14"></a>
## P14 · bench/evidence/terminal-calls-2026-11-03/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/evidence/terminal-calls-2026-11-03/README.md) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Terminal calls, 2026-11-03 | The benchmark reports one call per tool across six tools in a fresh temporary project and home directory, recording each input, full reply and byte counts. |

<a id="p15"></a>
## P15 · bench/b-retrieval/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/b-retrieval/README.md) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | P | D | B. Knowledge retrieval (ctx_index + ctx_search) | Context Mode indexes each benchmark document locally and sends matching passages to chat; the baseline sends the entire document. |
| P15.002 | M | D | b-supabase-edge-functions-5-examples | Across five Supabase examples, the benchmark reports hits for all three queries and 12.4% fewer chat bytes. The CORS query surfaced a database driver passage. |
| P15.003 | M | D | b-react-useeffect-docs | The React benchmark reports hits for all three queries, including a useEffect cleanup reference, with 44.8% fewer chat bytes than the full document. |
| P15.004 | M | D | b-next-js-app-router-docs | The App Router benchmark reports hits for all three queries, including a Server Component data-fetching example, with 33.0% fewer chat bytes. |
| P15.005 | M | D | b-tailwind-css-docs | Both Tailwind queries reportedly found matches. The breakpoint query retrieved a responsive grid example, and the combined results used 65.2% fewer chat bytes. |
| P15.006 | M | D | b-skill-context-mode-main-prompt | Searching the main skill prompt surfaced guidance on tool selection for large outputs. The benchmark reports hits for all three queries and 73.1% fewer chat bytes. |
| P15.007 | M | D | b-skill-references-4-files-combined | Searching four skill references surfaced a warning about shell-based JSON parsing. The benchmark reports hits for all three queries and 77.2% fewer chat bytes. |
| P15.008 | M | D | b-mcp-tools-list-40-tools | Searching the 40-tool MCP catalog surfaced both screenshot and browser-opening entries for one query. The benchmark reports 54.0% fewer chat bytes across three queries. |
| P15.009 | M | D | b-html-docs-page-sqlite-org-fts5-215-kb | Searching the SQLite FTS5 page surfaced ranking documentation. The benchmark reports hits for all three queries, returning 14,188 bytes versus 215,354 for the full page. |

<a id="p16"></a>
## P16 · docs/install/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/docs/install/README.md) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Install context-mode v2 | Version 2 supports 11 agents. Agents with native installers use them; those without one rely on a global npm installation followed by setup. |
| P16.002 | M | D | Requirements | Version 2 requires Node 24.15.0 or newer for built-in SQLite and at least one supported agent. Without Git Bash, Windows shell tools and diagnostics fail. |
| P16.003 | M | D | Install | Native installers supply components the host supports. Copilot CLI, Kiro and VS Code require npm and setup; unattended setup exits with status 2 without prior confirmation. |
| P16.004 | M | D | What setup does (fallback and repair) | Setup previews and backs up planned file changes, leaves instruction files untouched, and rolls back changes for any agent that fails verification. |
| P16.005 | M | D | Options | Setup can preview changes, target selected agents or emit JSON. Diagnostics are read-only; status 1 indicates failure, while 2 indicates invalid usage or missing noninteractive confirmation. |
| P16.006 | M | D | Agents | Setup can print agent-specific manual steps with local paths. The macOS checks covered configuration only for Kiro, VS Code and ZCode; none tested Windows or logged-in hooks. |
| P16.007 | M | D | Hooks, skills and saving | Hooks replace large results or deny large calls, depending on the host. Claude Code’s reported reduction from 196,149 to 286 bytes came from payload replay, not a logged-in session. |
| P16.008 | M | D | From source | Only the generated release package supplies the executable; installing the repository root globally does not expose a command because the development package lacks an executable entry. |
| P16.009 | M | D | Updating | Upgrades follow the current release tag by default and repair integrations. Claude Code needs its separate plugin copy refreshed; global 1.0.x installations only display update guidance. |
| P16.010 | M | D | Uninstall | Setup removal restores the files setup changed and reports which ones it restored; removal of the global npm package is a separate step. |
| P16.011 | M | D | Troubleshooting | A missing executable can indicate a PATH issue or installation from the repository root. Diagnostics report agent-specific failures and offer repair interactively rather than changing files automatically. |
| P16.012 | M | D | Verified | On arm64 macOS, the authors report seven CLI installations passed setup and diagnostics, repeat setup changed nothing, and removal restored files. No logged-in session exercised a hook. |

<a id="p17"></a>
## P17 · Engine security

[Source](https://contextmode.ai/docs/engine/security) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | Security: your agent permissions stay in charge | The vendor describes execution as a host tool call in the project with the user’s permissions. Output isolation is not a new OS permission boundary. |
| P17.002 | M | D | Key facts | The guide says host permission settings still apply, and reports unchanged files on a second setup for seven hosts. This is not a per-call approval test. |
| P17.003 | M | D | The question: who runs the code? | The host authorizes ordinary tool calls; the local process that actually executes generated code has the launching user’s permissions. |
| P17.004 | M | D | Your agent asks first, as before | The guide attributes prompting to the host, not to an Engine approval layer. That claim does not establish that Pi prompts on every tool call. |
| P17.005 | M | D | The hook reads your deny rules first | Claude Code’s hook consults project-local, project and user deny settings before its own rules. Malformed settings normally trigger a warning; strict mode blocks calls until corrected. |
| P17.006 | M | D | The code runs as you, in your project | The project process inherits the user’s file and network access. Engine filters preload variables, but API keys can pass through; output isolation does not restrict execution. |
| P17.007 | M | D | URL fetch reaches public addresses only | Indexing checks every resolved address, connects to a checked address and repeats validation across at most five redirects. Executed scripts do not share this network restriction. |
| P17.008 | M | D | Setup backs up what it touches | Setup backs up affected files, limits writes to its plan and preserves agent instruction files. A failed validation triggers rollback for the affected agent. |
| P17.009 | M | D | What you get | Engine retains output locally and returns a short reply to the model; this changes what enters context, not whose permissions govern execution. |
| P17.010 | - | N | Prompts to give your agent | Two sample requests point to existing permission and product distinctions; they add no independent evidence. |
| P17.011 | M | D | For AI agents | Local Engine requires Node 24.15.0 or newer; optional hosted Gateway requires an account. The source reports hook setup checks, not live runs, for Kiro and VS Code. |

<a id="p18"></a>
## P18 · Engine privacy

[Source](https://contextmode.ai/docs/engine/privacy) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | P | D | Privacy: your data stays on your machine | The Engine stores tool output, its search index and session logs locally. The project distributes its source under Elastic License 2.0 and promises continued free use. |
| P18.002 | M | D | Key facts | The guide describes one local database per project and distinguishes telemetry from intended network actions. Its reported code-pattern check is not an execution trace. |
| P18.003 | M | D | The question: where does my code go? | The plugin can see test logs, files and web pages available to the agent; visibility alone does not establish what it stores or transmits. |
| P18.004 | P | D | Where your data lives | Worktrees of one repository share a home-directory database containing retained output, its full-text index and session history. Backups and diagnostic files sit alongside it. |
| P18.005 | - | N | What uses the network | Groups the discussion of network use without specifying any connection or behavior of its own. |
| P18.006 | M | D | Zero usage data, zero model calls | Engine indexing and ranking run locally without model calls. Network use includes package retrieval, version checks, requested pages and user-permission code execution; Gateway processes prompts and output remotely. |
| P18.007 | M | D | How long data stays | When all agents close the project, unread indexed items can age out after 30 days or under a 500 MB cap; whole projects expire after 14 closed days. Logs are separately purgeable. |
| P18.008 | M | D | Delete data now with ctx_purge | Each purge permanently removes exactly one session log, one indexed source or all project records in a single write to the current project database. |
| P18.009 | M | D | What you get | The recap distinguishes per-project storage in the home directory from four network uses and notes that deletion need not wait for automatic cleanup. |
| P18.010 | - | N | Prompts to give your agent | Example prompts and links illustrate the documented retention choices; no separate policy or measurement. |
| P18.011 | M | D | For AI agents | The local Engine requires Node 24.15.0 or newer; the optional hosted Gateway requires an account. Reported Kiro and VS Code checks covered setup, not live operation. |

<a id="p19"></a>
## P19 · bench/c-batch/README.md

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/c-batch/README.md) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P19.001 | M | D | C. Batch (ctx_batch_execute equivalent: ctx_batch) | A single batch call runs several project checks and sends one reply to chat instead of the full output from each check. |
| P19.002 | M | D | c-triage | The batch indexes test, type-check, build, server-log and revision-history output locally. The benchmark reports a median chat payload of 6,222 bytes versus 75,913 bytes unbatched. |
| P19.003 | M | D | c-install-log | One batch answers three queries against locally indexed installation and revision logs. The benchmark reports 94.4% less output in chat than separate calls. |
| P19.004 | M | D | c-small | Fixed batch overhead can outweigh savings: for three tiny outputs totaling 19 bytes, the benchmark reports a median reply of 81 bytes. |

<a id="p20"></a>
## P20 · bench/evidence/code-mode/2026-11-03-ctx-batch.json

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/evidence/code-mode/2026-11-03-ctx-batch.json) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P20.001 | M | D | Combined batch receipt | The project’s single two-file example reports 228,881 input bytes and 8,667 returned; the display shows six lines. This is one saved result, not a runtime distribution. |

<a id="p21"></a>
## P21 · bench/evidence/terminal-calls-2026-11-03/calls.json

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/evidence/terminal-calls-2026-11-03/calls.json) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P21.001 | M | D | ctx_index | The recorded indexing reply counts 17 chunks from one local guide; 64 bytes returned is not the size of the indexed source. |
| P21.002 | M | D | ctx_search | The search reply includes source-labelled matching passages; this call returned 1,268 bytes, not the whole indexed guide. |
| P21.003 | M | D | ctx_resume | A 209-byte state response points back to the indexed source; that is a recovery pointer rather than an independent reading. |
| P21.004 | M | D | ctx_stats | The saved session summary reports 82.5% kept out of context; it is plugin accounting for this session, not provider billing. |
| P21.005 | M | D | ctx_doctor | Diagnostics capture environment and status separately from document search results. This call records 862 returned bytes. |
| P21.006 | M | D | ctx_purge | The saved source-scoped purge reports 18 rows removed and labels the deletion irreversible. |

<a id="p22"></a>
## P22 · bench/evidence/try-it-2026-11-02/04-api-json.json

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/evidence/try-it-2026-11-02/04-api-json.json) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P22.001 | M | D | Scored example | One 5,000-record fixture was graded against a separate count. The receipt records two calls and 393 context bytes for 1,039,898 raw bytes. |
| P22.002 | M | D | Event stream | Fifteen retained events distinguish system, assistant, user and final-result records. Their presence supports tracing this example, not a multi-agent replication. |

<a id="p23"></a>
## P23 · bench/results/2026-11-01-darwin-arm64.json

[Source](https://github.com/mksglu/context-mode/blob/1b35f94992a8e3f1ccd770a9fdb822b72971c958/bench/results/2026-11-01-darwin-arm64.json) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P23.001 | M | D | Run provenance | The machine receipt describes 38 hashed fixtures and 66 result rows, a dirty development tree, five repeats and estimated—not tokenized—token counts. |
| P23.002 | M | D | a-sandbox | In 28 sandbox cases the records separate raw, returned and hook bytes. The snapshot row records 463 returned bytes versus 136,514 raw. |
| P23.003 | M | D | b-retrieval | Eight retrieval rows distinguish fixed-query hits from whole code blocks returned. A hit count is not a semantic correctness score. |
| P23.004 | M | D | c-batch | Three batch rows track command count and query sections alongside returned size; grouping small outputs need not reduce their bytes. |
| P23.005 | M | D | d-externalize | Four externalization rows record markers rediscovered via search as well as the size of the initial excerpt; later retrieval has its own cost. |
| P23.006 | M | D | e-continuity | Two continuity rows distinguish bytes at compaction, resume output and subsequent recall. The long-session recall response is 2,166 bytes, not the size of its initial block. |
| P23.007 | M | D | f-hook-redirect | Eight hook rows record a decision and wall time in addition to bytes. The large-source-file case reports 374 context bytes for 61,576 raw. |
| P23.008 | M | D | g-overhead | Thirteen overhead rows distinguish host startup, bare runtime and search/index workload. The session-total row records 3,266 context bytes against 281,261 raw. |

