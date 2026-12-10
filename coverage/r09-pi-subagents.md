# R09 · pi-subagents

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/tintinweb/pi-subagents)

**Corpus.** Captured the supplied repository page and pinned the default-branch source on 2026-12-03. Ordered units are title/opening plus every body heading and meaningful disclosure-panel summary; fenced examples, link menus and banners are not units. Compared parsed CommonMark/HTML heading and summary counts with an independent fence-aware scan of raw source. Empty grouping headings are navigation; examples are not evidence of execution. Revision 3ebbb5ff04600191ed0ce5438a8a2836aca7b36f. Primary README (52 headings including one HTML heading; other language editions deduplicated), package security policy, workflow, event-bus and package guides; previously cited context.ts counted independently by its two exported functions. Restricted worked examples have neutral ordinal labels. Changelog, translations, skill prompts, runnable examples and test files not traversed.

**Accounting.** 6 page/section sets; 124 units. Prior missing → documented: 91; prior partial → documented: 7.

<a id="p01"></a>
## P01 · README.md

[Source](https://github.com/tintinweb/pi-subagents/blob/3ebbb5ff04600191ed0ce5438a8a2836aca7b36f/README.md) · 52 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | - | N | @tintinweb/pi-subagents | Package title and language links; the primary English body follows. |
| P01.002 | P | D | Claude Code-style sub-agents and workflow orchestration for pi. | The extension runs specialized agents in separate sessions, each with its own prompt, tools, and model. Calls run in the background unless made blocking. |
| P01.003 | P | D | Features | The general-purpose agent can delegate, but Explore and Plan cannot. A delegating agent controls only its own children; the default nesting depth is two. |
| P01.004 | M | D | Install | The extension relies on pi’s transcript format for conversation cloning and agent records. It requires pi 1.1.0 or later; npm flags older versions. |
| P01.005 | M | D | Other hosts | A third-party adapter reportedly supports DeepSeek Harness. The project tests only pi and warns that adapter compatibility may change with any release. |
| P01.006 | M | D | Quick Start | A background call returns an identifier immediately and sends a result preview on completion. A blocking call instead returns the full result inline. |
| P01.007 | M | D | Sending a foreground agent to the background | Moving an active foreground call to the background preserves its session and current turn. The handoff is irreversible and unavailable for queued calls or foreground resumes. |
| P01.008 | M | D | Scheduling | Recurring and one-time schedules launch fresh background agents without inherited conversation history. Schedules belong to a session and return when that session resumes. |
| P01.009 | M | D | UI | The widget defaults to background runs. It omits context utilization when the model declares no window size and briefly after compaction. |
| P01.010 | M | D | FleetView | FleetView lists nested agents beneath their parents, showing each agent’s own usage without double counting. A workflow gets one progress row instead of individual agent rows. |
| P01.011 | M | D | Fullscreen conversation observer | Opening the fullscreen observer leaves both sessions running. Scrolling up pauses automatic following; the unread indicator counts new messages, not updates to a streaming response. |
| P01.012 | M | D | Agent mentions | A message can belong to a child rather than the main conversation. The main transcript alone is not a complete communication record. |
| P01.013 | M | D | New-session provenance | The initial text can be supplied directly or derived from a conversation copy. Record which the reviewer received. |
| P01.014 | M | D | Default Agent Types | All three built-ins inherit the parent model by default. The general-purpose agent inherits parent prompt rules, while Explore and Plan use separate prompts for read-only work. |
| P01.015 | M | D | Custom Agents | Agent names resolve first from pi’s project directory, then the shared project directory, global definitions and packages. Malformed files normally trigger warnings; strict mode blocks startup. |
| P01.016 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.017 | P | D | History inheritance | Different child types receive different initial context; scheduled and workflow children do not receive the parent conversation through the history-inheritance feature. |
| P01.018 | M | D | Nested ownership | A parent's ability to delegate and a child's tool permissions are different controls. One does not establish the other. |
| P01.019 | M | D | Tool &amp; extension scoping | Extensions can initialize even when their tools are hidden from a child. Extension loading and tool visibility are separate. |
| P01.020 | M | D | Shipping agents in a pi package | Pi discovers package agents only at explicitly declared locations. Project and global agent files both take precedence over package agents with the same name. |
| P01.021 | - | N | Tools | This heading groups the individual tool descriptions without defining any behavior of its own. |
| P01.022 | P | D | Agent | Agent launches a subagent in the background by default. Resuming grants a fresh turn budget but does not allow the caller to change the agent’s type. |
| P01.023 | M | D | SubagentWorkflow | The workflow returns a task ID immediately. In the same session, replay reuses recorded results for unchanged leading agent calls rather than running them again. |
| P01.024 | M | D | get_subagent_result | The tool retrieves background results by ID or handle. Cancelling a wait leaves the agent running; after memory cleanup, saved results omit statistics and conversation history. |
| P01.025 | M | D | steer_subagent | A steering message interrupts the specified agent after its current tool finishes, without interrupting that tool mid-execution. |
| P01.026 | M | D | Commands | The run inspector separates phase progress from per-child results and shows execution state; the worked inspection example is not reproduced. |
| P01.027 | M | D | Startup and exit | A session's visible completion notification and the lifetime of associated work can differ. |
| P01.028 | M | D | Noninteractive completion | A noninteractive response and the time the host waited for work to settle are separate observations. |
| P01.029 | M | D | Turn accounting | The extension distinguishes a grace period, a termination and a new budget on resume. A configured limit is not an exact count of completed turns. |
| P01.030 | M | D | Resource limits | A refused child and a queued child are different terminal or intermediate states; neither is a successful result. |
| P01.031 | M | D | Join results | A grouped notification can contain partial results. Inspect the recorded completion state rather than treating the first notification as a complete set. |
| P01.032 | M | D | Model scope | The strength of a model-policy check depends on how the profile is defined. Record the effective selection, not merely that the profile contains a list. |
| P01.033 | M | D | Persistent Settings | Project settings override global values field by field across restarts. Saving changes only the selected setting; if the write fails, the change lasts only for that session. |
| P01.034 | M | D | Events | Extensions receive usage events for each assistant message that incurs spend, including nested and workflow agents’ messages. No further usage events follow the disposal event. |
| P01.035 | M | D | Agent fields | Lifecycle events include descendant spending in usage. The ownUsage field counts only the reporting agent’s spend, so summing it across agents avoids double counting. |
| P01.036 | M | D | Workflow fields | A successful workflow’s settlement event carries the full return value when present. The model’s notification truncates it at 4,000 characters, and workflow listings omit it. |
| P01.037 | M | D | Cross-Extension RPC | Other extensions can manage agents through the event bus without importing the package. Successful replies may include data; failures carry an error string. |
| P01.038 | M | D | Discovery | The readiness event signals that RPC handlers are available in the current session. Sessions that exclude the extension neither announce readiness nor answer requests. |
| P01.039 | M | D | Ping | Ping reports the protocol version and supported features. The feature list grows only by addition, and older builds may omit it entirely. |
| P01.040 | M | D | Launch acknowledgement | The returned identifier acknowledges a detached request, not a completed result. Resource accounting differs by execution context. |
| P01.041 | M | D | Stop | Stopping waits for the agent and its descendants to finish, up to five seconds by default. An unsettled reply means work may still be running. |
| P01.042 | M | D | Consume | Consuming a result suppresses the separate completion notification when the caller has already reported the result. Requests for running or unknown agents leave notification behavior unchanged. |
| P01.043 | M | D | Steer | Steering delivers a message only to a running agent spawned by the caller. Successful delivery emits a confirmation event. |
| P01.044 | M | D | Get and list | Queries cover nested and workflow agents across all statuses. Unlike lifecycle events, query results distinguish unfinished cleanup from a completion notice awaiting delivery. |
| P01.045 | M | D | Inspect workflow runs: workflow_get and workflow_list | Listing returns summaries for every run in the session. Individual lookups include agent state and ordered logs; intermediate progress is not broadcast. |
| P01.046 | M | D | Persistent Agent Memory | Memory persists at project, machine-local, or personal scope. Agents can read but not change it when their effective permissions exclude writing and editing. |
| P01.047 | P | D | Worktree Isolation | Temporary worktrees omit uncommitted main-checkout changes and are removed at completion. Changed work survives on a branch; worktrees do not restrict shell access. |
| P01.048 | M | D | Turning worktrees off | Disabling worktrees project-wide blocks creation immediately across invocation paths. The isolation option and its description disappear from the tool at the next session. |
| P01.049 | M | D | Skill Preloading | Named skills enter the system prompt from the first matching location, with project locations searched before user locations. Discovery rejects symbolic links throughout the lookup. |
| P01.050 | M | D | Tool Denylist | The disallowed_tools field excludes named tools even when the agent explicitly lists them or inherits them from an extension. |
| P01.051 | - | N | Architecture | The repository map locates guides, examples, tests, and implementation files by responsibility without defining a separate usage contract. |
| P01.052 | - | N | License | The license entry identifies MIT and credits tintinweb; it adds no software behavior. |

<a id="p02"></a>
## P02 · SECURITY.md

[Source](https://github.com/tintinweb/pi-subagents/blob/3ebbb5ff04600191ed0ce5438a8a2836aca7b36f/SECURITY.md) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Security Policy | Local sub-agents use their granted tools with the user’s privileges. The extension trusts user-writable files and leaves monitoring or isolation to the user. |
| P02.002 | M | D | Reporting a Vulnerability | The project reviews sensitive reports through private draft GitHub advisories rather than public issues. Requested details include impact, reproduction evidence, affected versions and known mitigations. |
| P02.003 | M | D | Scope | The policy covers flaws in the npm package and repository code, including violations of operating-system privilege limits or restrictions the extension claims to enforce. |
| P02.004 | M | D | Out Of Scope | The policy excludes expected unsandboxed execution, untrusted repository content and prompt injection. Reports premised on local write access qualify only if the extension grants that access. |
| P02.005 | M | D | Notes for Reporters | Reports should identify the affected revision and actual violated boundary. Trusted local definitions exercising their intended permissions do not by themselves qualify. |

<a id="p03"></a>
## P03 · Work results and lifecycle

[Source collection](https://github.com/tintinweb/pi-subagents) · 32 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Script and run identity | A reusable definition and a particular execution are different artifacts. Progress from one execution does not establish that the saved definition is unchanged. |
| P03.002 | M | D | Resource and permission boundaries | The coordinator and its children have different resource and permission boundaries. A parent-side restriction does not establish operating-system isolation of a child. |
| P03.003 | - | N | The lifecycle | Groups the steps from requesting a workflow through saving and parameterizing it; the heading introduces no separate behavior. |
| P03.004–006 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.007 | M | D | Reused results | A replay can reuse earlier settled results. Distinguish cached observations from new ones rather than counting them twice. |
| P03.008–011 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.012 | - | N | Reference | Groups reference entries for workflow inputs, child calls and failure reporting; the heading adds no requirements. |
| P03.013 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.014 | M | D | Empty child result | Terminal failure and manual skipping can both yield an empty result. Use the associated status, not a bare null, to interpret it. |
| P03.015 | M | D | Failure records | A bounded per-label error record can be superseded; replay does not restore a complete failure history. |
| P03.016–018 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.019 | M | D | Storage lifetimes | Inline definitions and resume journals can be temporary; saved definitions and the session inspector do not represent the same collection. |
| P03.020 | M | D | Limits and caps | The source distinguishes the size of a work set from the number of active workers. Reaching a limit leaves work unresolved. |
| P03.021–023 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.024 | M | D | Structured output | A return schema constrains an object's shape, not the truth of its contents. |
| P03.025 | M | D | External check | A recorded test outcome is stronger than an agent's self-assessment but supports only what that test exercises. |
| P03.026 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.027 | M | D | Combined review | A synthesis is another interpretation of its inputs, not an additional independent observation. |
| P03.028 | - | X | Operational material | Procedural orchestration is not reproduced in this project context. |
| P03.029 | M | D | Troubleshooting | An invalid or contradictory schema prevents agent startup. A valid schema can still yield null after retries; the labeled error record explains the failure. |
| P03.030 | P | D | What workflows can't do | Scripts lack direct file, network, and module access; child agents retain their usual tools. The documentation explicitly disclaims protection against deliberately hostile scripts. |
| P03.031 | M | D | Coming from Claude Code | The runtime aims for Claude Code compatibility but rejects unknown option keys and effort settings at the call; Claude Code reportedly ignores them. |
| P03.032 | M | D | Examples | The documentation reports that CI runs every example against a stub host. Outside that harness, the repair example needs real tests and composition needs a saved child. |

<a id="p04"></a>
## P04 · Cross-extension state and ownership

[Source collection](https://github.com/tintinweb/pi-subagents) · 16 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Interface boundary | The documented event bus is confined to one process. An event is not a persistent or remote audit record. |
| P04.002 | M | D | The surface at a glance | Agent queries return the same fields as lifecycle events. Workflow events announce start and settlement, but callers must query for current per-agent details. |
| P04.003 | M | D | Detached start | Successful acknowledgement of a launch is not settlement. Report the observed lifecycle event. |
| P04.004 | M | D | Effective options | An unrecognized option may be ignored. Recording a requested isolation setting does not establish that it took effect. |
| P04.005 | M | D | Errors | A successful start does not guarantee that the work took place in a separate checkout. |
| P04.006 | M | D | Stopping | Stopping marks the agent stopped immediately, then waits for it and its descendants. A successful reply with settled false means work may still be running. |
| P04.007 | M | D | Ownership | Reads and lifecycle events include nested and workflow agents. Neither can be stopped or steered over RPC, but workflow results can be marked consumed. |
| P04.008 | M | D | The notification race | Consuming a result during synchronous completion handling prevents notification scheduling. Later consumption can cancel a queued notification, but cannot retract one already sent. |
| P04.009 | M | D | Queued communication | A message can be accepted before its recipient has a session, so acceptance time and delivery time differ. |
| P04.010 | M | D | Reading agent state | State queries expose two independent flags: settling marks work still running after final status; notificationPending marks a top-level completion message still awaiting delivery. |
| P04.011 | M | D | Observing workflow runs | Workflows emit start and settlement events, but not progress events. Individual run queries expose versioned progress, logs and any returned result until session shutdown. |
| P04.012 | M | D | The manager registry | The registry’s shutdown wait covers every running agent, not just the caller’s. Direct record access exposes mutable records only for top-level agents. |
| P04.013 | M | D | Protocol versions | Ping reports protocol version 2, but builds at that version differ. An additive feature list identifies supported additions; older builds may omit it. |
| P04.014 | M | D | Availability | RPC handlers and the readiness signal appear at the first bound session start. A filtered-out extension stays silent, indistinguishable through discovery from an absent installation. |
| P04.015 | M | D | What the tests pin | Tests cover reply formats, workflow fields, session registration and notification delivery. The readiness payload and how consumption resolves handles are documented but not test-backed. |
| P04.016 | M | D | Reference client | The reference client illustrates observable and controllable work; those sets are not identical for every consumer. |

<a id="p05"></a>
## P05 · docs/packages.md

[Source](https://github.com/tintinweb/pi-subagents/blob/3ebbb5ff04600191ed0ce5438a8a2836aca7b36f/docs/packages.md) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Shipping subagents in a pi package | Installing a pi package makes its declared agents and workflows available without per-project file copies, subject to the machine’s package settings. |
| P05.002 | M | D | The idea | Unlike pi’s built-in resource discovery, the extension requires an explicit manifest declaration; a conventional agent directory alone contributes nothing. |
| P05.003 | - | N | Authoring | Groups the sections on declaring paths, preparing files and distributing packages; the heading adds no behavior. |
| P05.004 | M | D | 1. Declare the paths | The pi.subagents field identifies agent and workflow paths. Pi itself ignores that field; neither an extension entry nor the discovery keyword is required. |
| P05.005 | M | D | 2. Put the files there | Packaged Markdown agents use the same frontmatter as local agents. A packaged workflow counts as a saved workflow only if it exports its metadata. |
| P05.006 | M | D | 3. Ship it | Published archives must contain the declared directories. Local installations reference the checkout directly, so agent edits take effect on the next invocation. |
| P05.007 | M | D | Entry syntax | Entries select individual files or scan directories nonrecursively within the resolved package root. Globs are unsupported; exclusions can cover future files in included directories. |
| P05.008 | M | D | Accepted spellings | Both pi.subagents and the compatible top-level pi-subagents field accept an object or an agents-only list. The nested field takes precedence when both appear. |
| P05.009 | M | D | Naming | Frontmatter names share an unprefixed namespace and cannot contain colons. The last package loaded wins a collision with a warning; local definitions override packages. |
| P05.010 | - | N | Operating | Groups package discovery, precedence, agent management and acceptance settings; the heading introduces no additional rule. |
| P05.011 | M | D | Which packages are read | Discovery uses global and trusted-project package lists, not dependency scans. After first-session trust approval, project agents are callable by name before the next session advertises them. |
| P05.012 | M | D | Precedence | Local agents outrank packages, but packages outrank built-ins and can replace the default delegation target. Workflow lookup checks package directories last. |
| P05.013 | M | D | In /agents | The agent view identifies the declaring package. Disabling creates a removable override; ejecting creates an editable local copy, enabled even when the package disabled the original. |
| P05.014 | M | D | Turning it off | The packageAgents and packageWorkflows settings independently accept all, none or allowlisted packages. Both default to all; toggling either in the interface replaces its allowlist. |
| P05.015 | M | D | Why on by default | The extension treats installation as consent because pi already runs installed extensions with system access. Package acceptance settings narrow that consent without a second prompt. |
| P05.016 | M | D | Troubleshooting | Discovery uses saved package settings, so one-run extensions contribute no agents. Malformed package agent files are skipped even in strict mode. |
| P05.017 | M | D | Reference | Package agents override built-ins but yield to local agents. Discovery checks only the declared directory for Markdown files and applies a 1 MiB per-file limit. |

<a id="p06"></a>
## P06 · src/context.ts

[Source](https://github.com/tintinweb/pi-subagents/blob/3ebbb5ff04600191ed0ce5438a8a2836aca7b36f/src/context.ts) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | P | D | Text block selection | Only text-typed blocks are concatenated; other block types, including images, are not copied as inherited evidence. |
| P06.002 | C | D | Parent branch serialization | The builder walks the current parent branch, labels nonblank user and assistant text and compaction summaries, and skips tool-result entries. No eligible text yields no inherited block. |

