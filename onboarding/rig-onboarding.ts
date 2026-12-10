import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { StringEnum } from "@earendil-works/pi-ai";
import { Type } from "typebox";
import { clearTimeout, setTimeout } from "node:timers";
import { DEFAULT_ROOT as RIG_ROOT, INSTANCE_URL, pathsFor } from "./core.mjs";
import { reviewAssignedCaptures } from "./capture-review.mjs";
import { handleCaseCommand } from "./case-ui.mjs";
import { publicJxscoutState, jxscoutDiagnostic } from "./jxscout-selection.mjs";
import { publicAssignmentStop } from "./saved-review-assignment.mjs";

const HELPER = `${RIG_ROOT}/bin/rig-engagement`;
const WORKSPACES = pathsFor(RIG_ROOT).workspaces;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HELP = [
  "Rig commands",
  "",
  "/rig start <engagement> — create or reopen the workspace and Caido project/scope preset.",
  "/rig scope-ready [engagement] — confirm the selected scope and enable review of enrolled saved capture receipts for this session.",
  "/rig status [engagement] — show onboarding status without starting a model turn.",
  "/rig case save — save an operator note and scoped evidence references in the active project.",
  "/rig case open <case-id> — read a saved note from this project in the terminal.",
  "/rig case link <case-id> — connect a case to an already-captured local file.",
  "/rig case asset <asset-id> — show the saved file record and the cases about it.",
  "/rig case evidence <engagement> <case-id> — privately inspect a saved file’s indexed words and matches; no model turn.",
  "",
  "Select an engagement here with /rig start <name>, for example /rig start clever. Status alone does not select one.",
  "After populating scope in Caido, you can also reply exactly: Scope ready",
  "If Caido login is needed, run rig-engagement login in a terminal, then repeat the onboarding command.",
].join("\n");

type Action = "prepare" | "read_scope" | "status";
type Result = {
  ok: boolean;
  state: string;
  message: string;
  engagement?: string;
  workspace?: string;
  updatedAt?: string;
  jxscout?: string;
  caido?: { instanceUrl?: string; projectId?: string; scopeId?: string };
  project?: { id?: string; name?: string };
  scope?: {
    id?: string;
    name?: string;
    allowlist?: string[];
    denylist?: string[];
    indexed?: boolean;
  };
};

const record = (value: unknown): Record<string, unknown> | undefined =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
const string = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;
const strings = (value: unknown): string[] | undefined =>
  Array.isArray(value) && value.every((item) => typeof item === "string") ? value : undefined;

function failure(state: string, message: string): Result {
  return { ok: false, state, message };
}

function parseResult(stdout: string, action: Action): Result {
  const data = record(JSON.parse(stdout));
  if (!data || typeof data.ok !== "boolean" || typeof data.state !== "string" || typeof data.message !== "string") {
    throw new Error("Invalid helper result");
  }
  const caido = record(data.caido);
  const project = record(data.project);
  const scope = record(data.scope);
  const jxscout = action === "prepare" && data.ok ? publicJxscoutState(data.jxscout) : undefined;
  // Render the reserved diagnostic line from the enum, not helper prose.
  const message = jxscout ? `${data.message.replace(/\nJXScout: [^\n]*$/u, "")}\n${jxscoutDiagnostic(jxscout)}` : data.message;
  // Forward only the public helper contract, never arbitrary stdout or stderr.
  return {
    ok: data.ok,
    state: data.state,
    message,
    ...(jxscout && { jxscout }),
    engagement: string(data.engagement),
    workspace: string(data.workspace),
    updatedAt: string(data.updatedAt),
    caido: caido && {
      instanceUrl: string(caido.instanceUrl),
      projectId: string(caido.projectId),
      scopeId: string(caido.scopeId),
    },
    project: project && { id: string(project.id), name: string(project.name) },
    scope: scope && {
      id: string(scope.id),
      name: string(scope.name),
      allowlist: strings(scope.allowlist),
      denylist: strings(scope.denylist),
      indexed: typeof scope.indexed === "boolean" ? scope.indexed : undefined,
    },
  };
}

function formatResult(result: Result): string {
  const lines = [result.message];
  if (result.workspace) lines.push(`Workspace: ${result.workspace}`);
  if (result.project?.name) lines.push(`Caido project: ${result.project.name}`);
  if (result.scope?.name) lines.push(`Scope preset: ${result.scope.name}`);
  for (const [label, values] of [
    ["Included hosts", result.scope?.allowlist],
    ["Excluded hosts", result.scope?.denylist],
  ] as const) {
    if (!values) continue;
    lines.push("", `${label} (${values.length}):`);
    lines.push(...(values.length ? values.slice(0, 20).map((value) => `- ${value}`) : ["- None"]));
    if (values.length > 20) lines.push(`- ${values.length - 20} more; view the complete preset in Caido.`);
  }
  return lines.join("\n");
}

type Binding = { engagement: string; workspace: string; instanceUrl: string; projectId: string; scopeId: string };
type Mutation = "prepare" | "read_scope";

function nativeBinding(result: Result, engagement?: string): Binding | undefined {
  const { workspace, caido, project, scope } = result;
  if (!engagement || result.engagement !== engagement || workspace !== `${WORKSPACES}/${engagement}` ||
      !caido || caido.instanceUrl !== INSTANCE_URL || !caido.projectId?.trim() || !caido.scopeId?.trim() ||
      project?.id !== caido.projectId || scope?.id !== caido.scopeId) return;
  return { engagement, workspace, instanceUrl: caido.instanceUrl, projectId: caido.projectId, scopeId: caido.scopeId };
}

function nativeTimestamp(value?: string): value is string {
  if (!value) return false;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value;
}

export default function (pi: ExtensionAPI) {
  async function run(action: Action, engagement?: string, signal?: AbortSignal): Promise<Result> {
    if (action === "prepare" && !engagement) {
      return failure("invalid_input", "Specify an engagement name, for example: /rig start clever");
    }
    if (engagement !== undefined && (engagement.length > 63 || !SLUG.test(engagement))) {
      return failure("invalid_input", "Use an engagement name of at most 63 lowercase letters, numbers, or single separating hyphens, for example clever.");
    }
    try {
      const args = engagement === undefined ? [action] : [action, engagement];
      const execution = await pi.exec(HELPER, args, {
        cwd: RIG_ROOT,
        signal,
        timeout: 55000,
        maxBuffer: 1024 * 1024,
      });
      if (execution.killed || execution.truncated) {
        return failure("interrupted", "The onboarding helper did not finish. Run /rig status to inspect the current state before repeating the step.");
      }
      let result: Result;
      try {
        result = parseResult(execution.stdout, action);
      } catch {
        return failure("helper_error", "The onboarding helper did not return a valid result. Check the rig-engagement installation in the terminal; no further step was started.");
      }
      if (execution.code !== 0 && result.ok) {
        return failure("helper_error", "The onboarding helper exited unsuccessfully. Run /rig status to inspect the current state before repeating the step.");
      }
      return result;
    } catch {
      return failure("helper_error", `Could not run ${HELPER}. Check that the helper is installed and executable.`);
    }
  }

  function show(result: Result) {
    pi.sendMessage(
      {
        customType: "rig-onboarding",
        content: formatResult(result),
        display: true,
        details: result,
      },
      { triggerTurn: false },
    );
  }

  // Only this Pi session owns the selection, grant and timer. Disk state can
  // veto an audit in the worker; it cannot create any of these.
  let selected: Binding | undefined;
  let current: AbortController | undefined;
  let timer: NodeJS.Timeout | undefined;
  let lastAudit = Promise.resolve();

  function revoke() {
    current?.abort();
    current = undefined;
    clearTimeout(timer);
    timer = undefined;
  }
  function reset() {
    selected = undefined;
    revoke();
  }
  pi.on("session_start", reset);
  pi.on("session_shutdown", reset);

  function begin(action: Mutation) {
    if (action === "prepare") selected = undefined;
    revoke();
    current = new AbortController();
    return current;
  }

  function activate(project: Binding & { state: "scope_reviewed"; updatedAt: string }, signal: AbortSignal) {
    // Serialize even across a switch: let an aborted run unwind before the
    // new one enters the worker. A queued, superseded grant never enters it.
    const tick = () => {
      lastAudit = lastAudit.then(async () => {
        if (signal.aborted) return;
        try {
          await reviewAssignedCaptures(RIG_ROOT, project, signal);
        } catch (error) {
          if (!signal.aborted) {
            revoke();
            const stop = publicAssignmentStop(error);
            show(stop ? failure(stop.state, stop.message) :
              failure("saved_review_paused", "Saved capture review stopped. Check the private review records, then confirm scope again to re-enable it. No live testing was started."));
          }
          return;
        }
        if (!signal.aborted) timer = setTimeout(tick, 120_000).unref();
      });
    };
    tick();
  }

  async function mutate(action: Mutation, name: string | undefined, op: AbortController, operator: boolean, callerSignal?: AbortSignal) {
    const signal = callerSignal ? AbortSignal.any([op.signal, callerSignal]) : op.signal;
    const selection = selected;
    let slug = name;
    if (action === "read_scope") {
      if (!selection || (name !== undefined && name !== selection.engagement)) {
        return failure("selection_required", "Run /rig start <engagement> here first, then confirm scope for that same engagement.");
      }
      slug = selection.engagement;
    }
    const result = signal.aborted ? undefined : await run(action, slug, signal);
    if (!result || signal.aborted) {
      return failure("interrupted", "This onboarding step was interrupted or superseded; it did not enable saved capture review.");
    }
    if (!result.ok) return result;
    if (!operator) {
      return { ...result, message: `${result.message}\nThis tool does not select an engagement or enable saved capture review. Use /rig start <engagement> and confirm its scope in this session.` };
    }
    const binding = nativeBinding(result, slug);
    if (!binding || (action === "prepare" && result.state !== "awaiting_scope") ||
        (action === "read_scope" && (!selection || binding.workspace !== selection.workspace || binding.instanceUrl !== selection.instanceUrl ||
         binding.projectId !== selection.projectId || binding.scopeId !== selection.scopeId))) {
      selected = undefined;
      return failure("binding_mismatch", "The native result did not confirm the selected workspace, project and scope. Saved capture review is off. Run /rig start <engagement> again.");
    }
    if (action === "prepare") {
      selected = binding;
      return { ...result, message: `${result.message}\nConfirming its scope here enables automatic review of this engagement's enrolled saved capture receipts. The saved case question and receipt facts may be sent to the review provider. This does not start live testing.` };
    }
    if (result.state === "awaiting_scope" && result.scope?.allowlist?.length === 0) return result;
    if (result.state !== "scope_reviewed" || !result.scope?.allowlist?.some(pattern => pattern.trim()) || !nativeTimestamp(result.updatedAt)) {
      return failure("unconfirmed_scope", "The native read did not confirm a nonempty saved scope and its update time. Saved capture review is off; check the preset and confirm scope again.");
    }
    activate({ ...binding, state: "scope_reviewed", updatedAt: result.updatedAt }, op.signal);
    return { ...result, message: `${result.message}\nIn this Pi session, enrolled saved capture receipts for ${slug} will now be reviewed automatically. The saved case question and receipt facts may be sent to the review provider. No live testing was started.` };
  }

  pi.registerTool({
    name: "rig_engagement",
    label: "Rig engagement",
    description: "Prepare or reopen an engagement workspace and its Caido project/scope preset, read its live Caido scope after the user says scope is ready, or inspect onboarding status. This tool does not test targets.",
    promptSnippet: "Prepare engagements and read their scope from Caido",
    promptGuidelines: [
      "Use rig_engagement with action prepare when the user starts or reopens an engagement. The user populates scope in Caido.",
      "Call rig_engagement with action read_scope only after the user asks to read scope, and only for an engagement the user selected here with /rig start. Tool calls cannot enable saved capture review.",
      "Call rig_engagement as the only and final tool in its batch. Its result is the user-facing onboarding response; stop after it and wait for the user.",
      "After rig_engagement reads scope, wait for the user's approval of the next step. Do not start target testing, start other agents, or configure a separate scope gate.",
    ],
    parameters: Type.Object({
      action: StringEnum(["prepare", "read_scope", "status"] as const),
      engagement: Type.Optional(Type.String({ description: "Engagement slug; required for prepare. Read_scope uses the operator's current selection; status defaults to the active engagement.", maxLength: 63 })),
    }),
    defaultActive: true,
    exposure: "direct",
    executionMode: "sequential",
    async execute(_toolCallId, params, signal) {
      const result = params.action === "status"
        ? await run("status", params.engagement, signal)
        : await mutate(params.action, params.engagement, begin(params.action), false, signal);
      return {
        content: [{ type: "text", text: formatResult(result) }],
        details: result,
        isError: !result.ok,
        terminate: true,
      };
    },
  });

  pi.registerCommand("rig", {
    description: "Engagement onboarding and manual case notes: start, scope-ready, status, case save/open/link/asset/evidence, help",
    handler: async (args, ctx) => {
      const parts = args.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0 || (parts.length === 1 && ["help", "--help", "-h"].includes(parts[0]))) {
        show({ ok: true, state: "help", message: HELP });
        return;
      }
      if (parts[0] === "case") {
        await handleCaseCommand(parts.slice(1), ctx, RIG_ROOT);
        return;
      }
      const actions: Record<string, Action> = { start: "prepare", "scope-ready": "read_scope", status: "status" };
      const action = Object.hasOwn(actions, parts[0]) ? actions[parts[0]] : undefined;
      const op = action === "prepare" || action === "read_scope" ? begin(action) : undefined;
      if (!action || parts.length > 2) {
        show(failure("invalid_input", HELP));
        return;
      }
      await ctx.waitForIdle();
      if (action === "status") show(await run(action, parts[1], ctx.signal));
      else if (op && !op.signal.aborted) {
        const result = await mutate(action, parts[1], op, true, ctx.signal);
        if (!op.signal.aborted) show(result);
      }
    },
  });

  pi.on("input", async (event, ctx) => {
    if ((event.source !== "interactive" && event.source !== "rpc") || event.text.trim().toLowerCase() !== "scope ready") return;
    const op = begin("read_scope");
    if (!ctx.isIdle()) {
      show(failure("busy", "Pi is still finishing the current step. Reply Scope ready after it pauses."));
      return { action: "handled" };
    }
    const result = await mutate("read_scope", undefined, op, true, ctx.signal);
    if (!op.signal.aborted) show(result);
    return { action: "handled" };
  });
}
