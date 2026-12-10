# R21 · oh-my-pi

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/can1357/oh-my-pi)

**Corpus.** Cloned the supplied repository's default branch on 2026-12-08 and pinned revision b78d9fdebf6efb83d9e157bc24f2333d3c09a457 (package version 19.4.9). Unlike the other appendices, units here are not document headings: each row is one behavior of the subagent code, linked to the lines that state or implement it. Every cited range was read and checked against the pinned clone. The README, the changelog and most of the 86 entries under `docs/` were not mapped; two documentation files are cited where they state a boundary directly. Nothing was run: no oh-my-pi session, test or model call. Rows say when a behavior is wording in a prompt rather than a code path. The project describes itself as a fork of Pi; no comparison with upstream Pi was made, so a row does not show which project introduced a behavior.

**Accounting.** 10 page/section sets; 41 units. Prior missing → documented: 0; prior partial → documented: 0. The source was added after the baseline review, so every Prior entry is `-`.

<a id="p01"></a>
## P01 · Agent definitions and discovery

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/discovery/helpers.ts) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | - | D | Where definitions come from | Agents load from the project's `.omp/agents/`, then the user directory, extension packages and marketplace plugins; bundled agents come last. The first definition with a given name wins. [discovery.ts L150–L211](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/discovery.ts#L150-L211) |
| P01.002 | - | D | Required fields | A definition is a Markdown file with YAML frontmatter. It is rejected without a `name` and a `description`, or when the name is the reserved `main` or `sub`. [helpers.ts L284–L300](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/discovery/helpers.ts#L284-L300) |
| P01.003 | - | D | `tools` field | Only an absent or null `tools` field selects the default tools. A restriction that names no tools yields an empty built-in allowlist and a warning rather than wider access. [helpers.ts L302–L312](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/discovery/helpers.ts#L302-L312) |
| P01.004 | - | D | `spawns` field | `spawns` is `*`, a list, or absent. When it is absent and `tools` includes `task`, the parser infers `*` for backward compatibility. [helpers.ts L314–L332](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/discovery/helpers.ts#L314-L332) |
| P01.005 | - | D | `mcp` field | Absent, `*` or `true` grants every MCP server; `none`, `false` or an empty list grants none; a list names servers. Null and malformed values grant none. [helpers.ts L238–L254](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/discovery/helpers.ts#L238-L254) |
| P01.006 | - | D | Unreadable definition | A file that fails to load is logged and skipped, and discovery continues with the rest. Startup does not stop. [discovery.ts L98–L105](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/discovery.ts#L98-L105) |
| P01.007 | - | D | Bundled `scout` | Declares `read, find, grep, glob, ast_grep, web_search`: no shell and no file-writing tool. [scout.md L1–L7](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/prompts/agents/scout.md#L1-L7) |
| P01.008 | - | D | Bundled `reviewer` | Declares `bash` among its tools. “Bash read-only” and “NEVER edit files” are sentences in its prompt, not a restricted shell. [reviewer.md L4](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/prompts/agents/reviewer.md#L4), [reviewer.md L65](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/prompts/agents/reviewer.md#L65) |

<a id="p02"></a>
## P02 · Assignment and child context

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/types.ts) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | - | D | Task input | The spawning model supplies a shared `context` string and, for each child, `name`, `agent`, `task` and `solutionSpace`. The assignment text is therefore written by a model, not fixed by the host. [types.ts L60–L64](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/types.ts#L60-L64), [types.ts L115–L125](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/types.ts#L115-L125) |
| P02.002 | - | D | First message | The child's first user message is the line “Complete assignment thoroughly:” followed by the assignment. [subagent-user-prompt.md L1–L3](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/prompts/system/subagent-user-prompt.md#L1-L3) |
| P02.003 | - | D | Child session | A fresh child opens its own session file, which records the parent session and `forkTrigger: "task"`, or runs in memory when no file is given. [executor.ts L5805–L5812](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L5805-L5812) |
| P02.004 | - | D | Shared credentials | The child is built with the parent's auth storage, model registry, named secrets and MCP manager. A separate conversation is not a separate set of credentials. [structured-subagent.ts L807–L814](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/structured-subagent.ts#L807-L814) |
| P02.005 | - | D | Claims are unverified | The tool's own contract tells the parent that `completed` means the child yielded, with “claimed artifacts unverified”. This is prompt wording; no code checks the claims. [task-async-contract.md L2](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/prompts/tools/task-async-contract.md#L2) |

<a id="p03"></a>
## P03 · Tool grants and spawning

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | - | D | Tool list is computed | The child's tool names start from its definition. `task` is added only when the definition declares `spawns` and the depth cap allows it, and is removed at the cap. [executor.ts L5475–L5493](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L5475-L5493) |
| P03.002 | - | D | No `spawns`, no children | A child whose definition has no `spawns` field gets an empty spawn allowance. [executor.ts L5521–L5527](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L5521-L5527) |
| P03.003 | - | D | Depth | `task.maxRecursionDepth` defaults to 1: the main session can spawn, its children cannot. [settings.ts L540–L550](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L540-L550) |
| P03.004 | - | D | Spawn refusal | A spawn is refused when the depth cap is reached, when the agent is the blocked one, or when the agent is outside the session's allowlist. [spawn-policy.ts L67–L84](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/spawn-policy.ts#L67-L84) |
| P03.005 | - | D | “Read-only” is a label | An agent counts as read-only when every declared tool is in a fixed list. The check classifies a definition; it does not confine a session. [read-only-policy.ts L3–L28](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/read-only-policy.ts#L3-L28) |
| P03.006 | - | D | Ambient tools | Extension tools are admitted unless the session sets `restrictToolNames`. A restricted session also drops SDK-supplied MCP and custom tools unless separately allowed. A tool list alone is not an allowlist. [sdk.ts L2746–L2748](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/sdk.ts#L2746-L2748), [sdk.ts L4300–L4307](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/sdk.ts#L4300-L4307) |
| P03.007 | - | D | MCP narrowing | A child's servers are its declaration intersected with its spawner's, so it never gains a server the spawner lacked. MCP is off for a restricted session or an empty intersection. [server-scope.ts L25–L37](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/mcp/server-scope.ts#L25-L37), [executor.ts L5912–L5927](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L5912-L5927) |

<a id="p04"></a>
## P04 · Approval and limits

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | - | D | Children are not prompted | Subagents run headless with approval mode `yolo`. The source comment states that “the parent task approval is the authorization boundary”; configured per-tool policies still apply. [executor.ts L1476–L1479](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L1476-L1479) |
| P04.002 | - | D | Default mode | `yolo`, which approves read, write and exec tools without asking, is the default approval mode. [approval-mode.md L29](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/docs/approval-mode.md?plain=1#L29) |
| P04.003 | - | D | Approval is not containment | The bash approval policy “is not process or filesystem containment”: an approved command keeps the shell's filesystem, network and subprocess access. [approval-mode.md L121](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/docs/approval-mode.md?plain=1#L121) |
| P04.004 | - | D | Request budget | The soft budget defaults to 200 model requests per child. Crossing it injects a wrap-up notice, and at 1.5 times the budget the run is stopped. [settings.ts L638–L647](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L638-L647) |
| P04.005 | - | D | No time limit by default | `task.maxRuntimeMs` defaults to 0, which disables the wall-clock limit. [settings.ts L561–L572](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L561-L572) |
| P04.006 | - | D | Concurrency | `task.maxConcurrency` defaults to 32 children at once. [settings.ts L445–L448](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L445-L448) |

<a id="p05"></a>
## P05 · Results

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | - | D | Default result is prose | `task.structured` defaults to off. Without an output schema the child has no `yield` tool and its final assistant message is the result. [settings.ts L338–L348](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L338-L348), [executor.ts L825–L832](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L825-L832) |
| P05.002 | - | D | Schema violation fails the run | A result that violates its schema is returned as `schema_violation` with a non-zero exit code, so callers treat it as a failure. [executor.ts L834–L856](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L834-L856) |
| P05.003 | - | D | Missing result fails the run | With a usable schema and no valid submission, an otherwise clean exit becomes exit code 1 with a missing-yield warning. [executor.ts L998–L1008](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/executor.ts#L998-L1008) |

<a id="p06"></a>
## P06 · Lifecycle and transcripts

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/internal-urls/history-protocol.ts) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | - | D | Transcript access | `history://<id>` renders a child's transcript from memory, or read-only from its session file once the live session is gone. The transcript is separate from the child's published answer. [history-protocol.ts L4–L18](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/internal-urls/history-protocol.ts#L4-L18) |
| P06.002 | - | D | Revival after restart | A child is revived only from a persisted contract and an existing workspace. Isolated runs are refused by design. [persisted-revive.ts L184–L200](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/persisted-revive.ts#L184-L200) |

<a id="p07"></a>
## P07 · Isolation

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/docs/tools/task.md?plain=1) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | - | D | Off by default | `task.isolation.enabled` defaults to false. When on, a task opts in with `isolated: true`; the others share the parent's checkout. [settings.ts L29–L39](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L29-L39) |
| P07.002 | - | D | Not a network boundary | The tool reference states that child sessions may use whichever networked tools and models their tool set permits, and that MCP proxy tools reuse the parent's connections. Isolation concerns the checkout, not traffic. [task.md L173–L175](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/docs/tools/task.md?plain=1#L173-L175) |

<a id="p08"></a>
## P08 · Messaging between agents

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/irc/bus.ts) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | - | D | Who can message whom | Any agent can send a direct message to another agent by ID. Sending to itself is refused, and only the main agent can broadcast. [messaging.ts L38–L58](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/irc/messaging.ts#L38-L58) |
| P08.002 | - | D | Delivery | The bus is a process-wide mailbox. A send does not wait for a reply: idle recipients are woken and busy ones receive the message at their next step. Each mailbox holds at most 100 messages. [bus.ts L1–L10](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/irc/bus.ts#L1-L10), [bus.ts L58–L59](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/irc/bus.ts#L58-L59) |
| P08.003 | - | D | Other instances | `task.crossInstance` defaults to true. It lets other oh-my-pi instances on the same machine read agent outputs and send messages that can wake agents. [settings.ts L514–L524](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/settings.ts#L514-L524) |

<a id="p09"></a>
## P09 · Host control points

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/extensibility/extensions/runner.ts) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | - | D | Per-call veto | `tool_call` handlers run before a call. A returned block stops it, and a handler that fails or times out is converted into a block. [runner.ts L2793–L2826](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/extensibility/extensions/runner.ts#L2793-L2826) |
| P09.002 | - | D | Spawn veto | `before_subagent_spawn` fires once per real child dispatch. A returned block aborts the spawn; a returned model replaces the routing. [structured-subagent.ts L632–L667](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/task/structured-subagent.ts#L632-L667) |
| P09.003 | - | D | A failing spawn handler does not block | The spawn emitter passes no failure fallback. A spawn handler that throws or times out is reported and returns nothing, so the spawn proceeds; the `tool_call` path supplies a fallback that blocks. [runner.ts L3169–L3199](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/extensibility/extensions/runner.ts#L3169-L3199), [runner.ts L2422–L2448](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/packages/coding-agent/src/extensibility/extensions/runner.ts#L2422-L2448) |

<a id="p10"></a>
## P10 · Identity and license

[Principal source](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/README.md?plain=1) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | - | D | Relationship to Pi | The README calls the project a fork of Pi (`badlogic/pi-mono`) built by Stencil Labs. This is the project's own attribution. [README.md L26](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/README.md?plain=1#L26) |
| P10.002 | - | D | License | MIT, with copyright lines for Mario Zechner, Can Bölük and Stencil Labs. [LICENSE L1–L5](https://github.com/can1357/oh-my-pi/blob/b78d9fdebf6efb83d9e157bc24f2333d3c09a457/LICENSE#L1-L5) |
