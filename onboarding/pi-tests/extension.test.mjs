/**
 * Local boundary test with Pi's host imports stubbed. No provider, Caido,
 * subprocess, or target request is made. This does not replace loading the
 * extension in the installed Pi runtime.
 *
 * Run: node --experimental-vm-modules onboarding/pi-tests/extension.test.mjs
 */
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { SourceTextModule, SyntheticModule } from "node:vm";
import assert from "node:assert/strict";
import { DEFAULT_ROOT, INSTANCE_URL, pathsFor } from "../core.mjs";
import * as selection from "../jxscout-selection.mjs";
import * as assignments from "../saved-review-assignment.mjs";

const source = await readFile(new URL("../rig-onboarding.ts", import.meta.url), "utf8");
const mod = new SourceTextModule(stripTypeScriptTypes(source));
const timers = new Set(), audits = [], viewers = [];
let nextAudit;
const stubs = {
  "./core.mjs": { DEFAULT_ROOT, INSTANCE_URL, pathsFor },
  "./saved-review-assignment.mjs": assignments,
  "./jxscout-selection.mjs": selection,
  "./case-ui.mjs": { handleCaseCommand: async (args) => { viewers.push(args); } },
  "./capture-review.mjs": {
    reviewAssignedCaptures: async (root, project, signal) => {
      audits.push({ root, project, signal });
      return nextAudit;
    },
  },
  "node:timers": {
    setTimeout(callback, delay) {
      const timer = { callback, delay, unref() { this.unreferenced = true; return this; } };
      timers.add(timer);
      return timer;
    },
    clearTimeout(timer) { timers.delete(timer); },
  },
  "@earendil-works/pi-ai": { StringEnum: (values) => ({ enum: values }) },
  typebox: { Type: { Object: (value) => value, String: (value) => value, Optional: (value) => value } },
};
await mod.link((specifier) => {
  const exports = stubs[specifier];
  assert(exports, `Unexpected import ${specifier}`);
  return new SyntheticModule(Object.keys(exports), function () {
    for (const [name, value] of Object.entries(exports)) this.setExport(name, value);
  });
});
await mod.evaluate();

let tool, command, nextResult;
const events = new Map();
const execCalls = [], messages = [];
const pi = {
  registerTool: (value) => { tool = value; },
  registerCommand: (name, value) => {
    assert.equal(name, "rig");
    command = value;
  },
  on: (name, handler) => { events.set(name, handler); },
  sendMessage: (message, options) => messages.push({ message, options }),
  exec: async (path, args, options) => {
    execCalls.push({ path, args, options });
    assert.equal(path, "/home/me/rig/bin/rig-engagement");
    assert.equal(options.cwd, "/home/me/rig");
    assert.equal(options.timeout, 55000);
    return nextResult;
  },
};
mod.namespace.default(pi);
assert.equal(execCalls.length, 0, "Factory must not perform IO");
const ctx = { waitForIdle: async () => {}, isIdle: () => true, signal: undefined };
const success = (payload) => ({ code: 0, stdout: JSON.stringify(payload), stderr: "", killed: false, truncated: false });

const settle = () => new Promise(resolve => setImmediate(resolve));
const prepared = (slug) => ({
  ok: true, state: "awaiting_scope", jxscout: "matched",
  message: `Populate Caido scope, then reply Scope ready.\n${selection.jxscoutDiagnostic("matched")}`,
  engagement: slug, workspace: `${DEFAULT_ROOT}/workspaces/${slug}`,
  caido: { instanceUrl: INSTANCE_URL, projectId: `p-${slug}`, scopeId: `s-${slug}` },
  project: { id: `p-${slug}`, name: slug }, scope: { id: `s-${slug}`, name: slug },
});
const reviewed = slug => ({
  ...prepared(slug), jxscout: undefined, state: "scope_reviewed", updatedAt: "2026-01-02T03:04:05.678Z",
  message: "Scope reviewed. Paused for the next approval.",
  scope: { ...prepared(slug).scope, allowlist: [`*.${slug}.com`], denylist: [`assets.${slug}.com`] },
});
const A = "clever", B = "other";
async function select(slug, payload = prepared(slug)) {
  nextResult = success(payload);
  await command.handler(`start ${slug}`, ctx);
  assert.deepEqual(execCalls.at(-1).args, ["prepare", slug]);
}
const input = (source, text = "Scope ready", context = ctx) => events.get("input")({ source, text }, context);
function armedTimer() {
  assert.equal(timers.size, 1);
  const [timer] = timers;
  assert.equal(timer.delay, 120_000);
  assert.equal(timer.unreferenced, true);
  return timer;
}
function assertOff(count) {
  assert.equal(audits.length, count);
  assert.equal(timers.size, 0);
}

// Simulate a session opened on historical scope_reviewed state. Even explicit
// status, case viewing, or a plausible confirmation cannot adopt that state.
nextResult = success(reviewed(A));
await events.get("session_start")({ reason: "resume" }, ctx);
assert.equal(execCalls.length, 0);
await command.handler("status", ctx);
await command.handler("case open saved-case", ctx);
assert.deepEqual(viewers, [["open", "saved-case"]]);
await command.handler(`scope-ready ${A}`, ctx);
await input("interactive");
assert.deepEqual(execCalls.map(x => x.args), [["status"]]);
assertOff(0);

for (const state of ["not_running", "not_listening", "unbound", "mismatch", "unverified", undefined, "PRIVATE_OTHER"]) {
  await select(A, { ...prepared(A), jxscout: state });
  const { details, content } = messages.at(-1).message;
  assert.equal(details.ok, true);
  assert.equal(details.jxscout, state === undefined || state === "PRIVATE_OTHER" ? "unverified" : state);
  assert.match(content, /new capture destination is not verified/i);
  assert.doesNotMatch(content, /active collection matches this engagement/i);
  assert(!JSON.stringify(details).includes("PRIVATE_OTHER"));
  assertOff(0);
}
await select(A);
assert.equal(messages.at(-1).message.details.jxscout, "matched");
assert.equal(messages.at(-1).message.content.match(/active collection matches this engagement/gi)?.length, 1);
assert.match(messages.at(-1).message.content, /confirming its scope.*enrolled saved capture/i);
assert.equal(await input("extension"), undefined);
assert.equal(await input("interactive", "is the scope ready?"), undefined);
assert.equal(await input("rpc", "Scope ready."), undefined);
assertOff(0);

// Tool read is explicit and non-authorizing; empty native scope preserves the
// selection so the operator can retry after editing Caido.
nextResult = success(reviewed(A));
const toolRead = await tool.execute("read", { action: "read_scope" }, undefined);
assert.equal(toolRead.isError, false);
assert.deepEqual(execCalls.at(-1).args, ["read_scope", A]);
nextResult = success({ ...prepared(A), scope: { ...prepared(A).scope, allowlist: [], denylist: [] } });
await command.handler("scope-ready", ctx);
await settle();
assertOff(0);

nextResult = success(reviewed(A));
assert.deepEqual(await input("interactive", "  scope READY "), { action: "handled" });
assert.deepEqual(execCalls.at(-1).args, ["read_scope", A]);
assert.match(messages.at(-1).message.content, /\*\.clever\.com/);
assert.match(messages.at(-1).message.content, /assets\.clever\.com/);
assert.match(messages.at(-1).message.content, /enrolled saved capture receipts.*automatically.*No live testing/);
await settle();
assert.equal(audits.length, 1);
const grantA = audits[0].signal;
assert.equal(grantA.aborted, false);
assert.equal(audits[0].root, DEFAULT_ROOT);
assert.deepEqual(audits[0].project, {
  engagement: A, workspace: prepared(A).workspace, ...prepared(A).caido,
  state: "scope_reviewed", updatedAt: reviewed(A).updatedAt,
});

// No timer while an audit is still in flight.
const tick = armedTimer();
timers.delete(tick);
const running = Promise.withResolvers();
nextAudit = running.promise;
tick.callback();
await settle();
assert.equal(audits.length, 2);
assert.equal(audits.at(-1).signal, grantA);
assert.equal(timers.size, 0);

// A switch revokes before waitForIdle or any native response. Confirm B
// while the aborted A audit is unwinding: no overlap, no old timer rearm.
const idle = Promise.withResolvers();
// New capture is unbound; B may still review saved evidence after its own confirmation.
nextResult = success({ ...prepared(B), jxscout: "unbound", message: `Workspace selected.\n${selection.jxscoutDiagnostic("unbound")}` });
const switching = command.handler(`start ${B}`, { ...ctx, waitForIdle: () => idle.promise });
assert.equal(grantA.aborted, true);
idle.resolve();
await switching;
const beforeMismatch = execCalls.length;
await command.handler(`scope-ready ${A}`, ctx);
assert.equal(execCalls.length, beforeMismatch);
assertOff(2);
nextResult = success(reviewed(B));
await input("rpc");
await settle();
assertOff(2);
nextAudit = undefined;
running.resolve([{ answer: "PRIVATE_AUDIT" }]);
await settle();
assert.equal(audits.length, 3);
assert.equal(audits.at(-1).project.engagement, B);
const timerB = armedTimer();
const grantB = audits.at(-1).signal;

// A model prepare may mutate the disk binding but cannot select or authorize.
nextResult = success(prepared(A));
const modelSwitch = tool.execute("prepare", { action: "prepare", engagement: A }, undefined);
assert.equal(grantB.aborted, true);
assertOff(3);
await modelSwitch;
const afterModelPrepare = execCalls.length;
await input("rpc");
assert.equal(execCalls.length, afterModelPrepare);
timerB.callback();  // even a callback queued just before cancellation is inert
await settle();
assertOff(3);

// Invalid or incomplete prepare does not select, even if a prior selection
// succeeded. A fabricated read success cannot bypass the missing selection.
for (const invalid of [{ ...prepared(A), ok: false }, { ...prepared(A), caido: undefined },
  { ...prepared(A), project: { id: "wrong-project" } }, { ...prepared(B) }]) {
  await select(A, invalid);
  const count = execCalls.length;
  await input("interactive");
  assert.equal(execCalls.length, count);
  assertOff(3);
}
const a = reviewed(A);
for (const change of [
  { ok: false }, { engagement: B }, { workspace: prepared(B).workspace },
  { caido: { ...a.caido, instanceUrl: "http://different.invalid" } },
  { caido: { ...a.caido, projectId: "new-p" }, project: { id: "new-p" } },
  { caido: { ...a.caido, scopeId: "new-s" }, scope: { ...a.scope, id: "new-s" } },
  { scope: { ...a.scope, id: "wrong-readback" } }, { scope: { ...a.scope, allowlist: [] } },
  { state: "awaiting_scope" }, { updatedAt: undefined }, { updatedAt: "1" }, { updatedAt: "not a timestamp" },
]) {
  await select(A);
  nextResult = success({ ...a, ...change });
  await command.handler(`scope-ready ${A}`, ctx);
  await settle();
  assertOff(3);
}

// A delayed read of A cannot arm after B is selected/confirmed, even if the
// native helper ignores cancellation and returns a completely valid result.
await select(A);
const delayed = Promise.withResolvers();
nextResult = delayed.promise;
const stale = input("interactive");
const staleSignal = execCalls.at(-1).options.signal;
await select(B);
assert.equal(staleSignal.aborted, true);
nextResult = success(reviewed(B));
await command.handler(`scope-ready ${B}`, ctx);
await settle();
assert.equal(audits.length, 4);
const liveB = audits.at(-1).signal;
assert.equal(liveB.aborted, false);
const liveTimer = armedTimer();
delayed.resolve(success(reviewed(A)));
await stale;
await settle();
assert.equal(audits.length, 4);
assert.equal(armedTimer(), liveTimer);

// Revalidation revokes immediately, including invalid input and failed
// reads. A later exact human confirmation is required to re-enable.
const revalidation = Promise.withResolvers();
nextResult = revalidation.promise;
const reread = input("rpc");
assert.equal(liveB.aborted, true);
assertOff(4);
revalidation.resolve(success({ ...reviewed(B), ok: false }));
await reread;
await settle();
assertOff(4);
nextResult = success(reviewed(B));
await input("rpc");
await settle();
assert.equal(audits.length, 5);
const busyGrant = audits.at(-1).signal;
await input("interactive", "Scope ready", { ...ctx, isIdle: () => false });
assert.equal(busyGrant.aborted, true);
assertOff(5);

// A late prepare response cannot roll the operator's selection back either.
const oldPrepare = Promise.withResolvers();
nextResult = oldPrepare.promise;
const oldStart = command.handler(`start ${A}`, ctx);
await settle();
await select(B);
oldPrepare.resolve(success(prepared(A)));
await oldStart;
nextResult = success(reviewed(B));
await input("interactive");
await settle();
assert.equal(audits.at(-1).project.engagement, B);
assert.equal(audits.length, 6);
const invalidated = audits.at(-1).signal;
const count = execCalls.length;
await command.handler("start ../escape", ctx);
assert.equal(execCalls.length, count);
assert.equal(invalidated.aborted, true);
assertOff(6);

// Reload/start and shutdown both discard selection, timers and in-flight
// native reads without consulting historical status on the next launch.
for (const event of ["session_shutdown", "session_start"]) {
  await select(A);
  nextResult = success(reviewed(A));
  await input("interactive");
  await settle();
  const grant = audits.at(-1).signal, n = audits.length, timer = armedTimer();
  events.get(event)({ reason: "reload" }, ctx);
  assert.equal(grant.aborted, true);
  timer.callback();
  const before = execCalls.length;
  await input("interactive");
  await settle();
  assert.equal(execCalls.length, before);
  assertOff(n);

  await select(B);
  const native = Promise.withResolvers();
  nextResult = native.promise;
  const pending = input("rpc");
  events.get(event)({ reason: "reload" }, ctx);
  native.resolve(success(reviewed(B)));
  await pending;
  await settle();
  assertOff(n);
}

// An audit failure revokes the grant instead of looping, and its data (or
// diagnostic) never gets added to the interactive transcript.
await select(A);
const failed = Promise.withResolvers();
nextAudit = failed.promise;
nextResult = success(reviewed(A));
await input("interactive");
await settle();
const failedGrant = audits.at(-1).signal;
failed.reject(new Error("PRIVATE_AUDIT"));
await settle();
assert.equal(failedGrant.aborted, true);
assert.equal(timers.size, 0);
assert.match(messages.at(-1).message.content, /Saved capture review stopped/);
assert(!JSON.stringify(messages).includes("PRIVATE_AUDIT"));
assert(messages.every(m => m.options.triggerTurn === false));

for (const code of ["method_missing", "method_changed"]) {
  await select(A);
  const broken = Promise.withResolvers();
  nextAudit = broken.promise;
  nextResult = success(reviewed(A));
  await input("interactive");
  await settle();
  broken.reject(new assignments.AssignmentStop(code));
  await settle();
  assert.equal(timers.size, 0);
  assert.equal(audits.at(-1).signal.aborted, true);
  const { message, options } = messages.at(-1);
  assert.equal(message.details.state, `saved_review_${code}`);
  assert.match(message.content, /not sent/i);
  assert.equal(options.triggerTurn, false);
}

nextResult = {
  code: 1,
  stdout: JSON.stringify({ ok: false, state: "needs_auth", message: "Run rig-engagement login in a terminal.", accessToken: "SENTINEL_SECRET" }),
  stderr: "SENTINEL_SECRET",
  killed: false,
  truncated: false,
};
const error = await tool.execute("test", { action: "status" }, undefined);
assert.equal(error.isError, true);
assert.equal(error.terminate, true);
assert.equal(error.details.state, "needs_auth");
assert(!JSON.stringify(error).includes("SENTINEL_SECRET"));

nextResult = { ...nextResult, stdout: "SENTINEL_SECRET not-json" };
const malformed = await tool.execute("test", { action: "status" }, undefined);
assert.equal(malformed.isError, true);
assert(!JSON.stringify(malformed).includes("SENTINEL_SECRET"));

console.log("PASS: operator-only selection and fresh confirmation, explicit native binding, session revocation, serial timers and private failure handling.");
console.log("LIMIT: Pi host imports and live Caido must still be verified on the VPS.");
