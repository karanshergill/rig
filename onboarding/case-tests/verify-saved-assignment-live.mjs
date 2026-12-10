// Opt-in only. One native completion, never a retry or an agent/tool loop.
import { createHash, randomBytes } from 'node:crypto';
import { lstat, mkdir, open, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual as same } from 'node:util';

const method = 'capture-corpus-audit/1';
const filename = 'capture-corpus-audit-v1.txt';
const approved = 'b558854eb0dd16072b2dcba2efd863173373aed33cd4a126e35e5fcc61fdb47a';
const sdk = '/home/me/.local/lib/node_modules/@earendil-works/pi-coding-agent/dist/index.js';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const measure = bytes => ({ sha256: sha(bytes), bytes: Buffer.byteLength(bytes) });
const empty = v => v === undefined || (Array.isArray(v) && !v.length);
const json = async file => JSON.parse(await readFile(file, 'utf8'));
async function entries(dir) {
  try { return await readdir(dir); } catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
function text(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content) && content.length === 1 && ['text', 'input_text'].includes(content[0]?.type)) return content[0].text;
}

async function run(proof) {
  // Import installation-dependent modules only after reserving the output and checking --live.
  const { archiveFixture } = await import('./harness.mjs');
  const { openCase, saveCase } = await import('../case-store.mjs');
  const { reviewAssignedCaptures } = await import('../capture-review.mjs');
  const { AssignmentStop } = await import('../saved-review-assignment.mjs');
  const { ModelRuntime } = await import(sdk);
  const bytes = await readFile(new URL(`../../methods/${filename}`, import.meta.url));
  const checks = (ok, reason) => {
    if (!ok) { proof.reason ??= reason; throw new Error('Private QA check failed'); }
  };
  proof.method = method;
  proof.expectedMethod = measure(bytes);
  checks(proof.expectedMethod.sha256 === approved, 'installed_method_not_approved');
  const counts = proof.counts = { setups: 0, completions: 0, prepared: 0, released: 0, responses: 0,
    http2xx: 0, toolCalls: 0, matchedAssistantResults: 0, attemptDirectories: 0, confirmedResults: 0 };
  const cleanups = [];
  try {
    const { root, select } = await archiveFixture({ after: fn => cleanups.push(fn) });
    const project = await select('qa-archive', 'qa-project');
    const methodDir = path.join(root, 'methods'), methodPath = path.join(methodDir, filename);
    await mkdir(methodDir, { recursive: true, mode: 0o700 });
    checks((await lstat(methodDir)).isDirectory(), 'unsafe_fixture_method_directory');
    // Unlink even if the fixture seeded a symlink to the installed copy.
    await rm(methodPath, { force: true });
    await writeFile(methodPath, bytes, { mode: 0o600, flag: 'wx' });
    const question = `Does the saved “café” sample marked "QA ${randomBytes(12).toString('hex')}" contain a file?`;
    proof.expectedQuestion = measure(question);
    const row = { projectId: project.projectId, requestId: '23' };
    const receiptName = 'capture.json';
    const raw = JSON.stringify({ schemaVersion: 1, projectId: project.projectId, scopeId: project.scopeId,
      engagement: project.engagement, history: { all: [row], inScope: [row] }, corpus: { included: [], excluded: [] } });
    proof.expectedReceipt = measure(raw);
    const privateWrite = (name, data) => writeFile(path.join(project.workspace, name), data, { flag: 'wx', mode: 0o600 });
    await privateWrite(receiptName, raw);
    await privateWrite('saved-capture-review.json', JSON.stringify({ version: 1, projectId: project.projectId,
      scopeId: project.scopeId, receiptName, method }));
    const id = await saveCase(root, project, { question, receiptName, requestIds: ['23'], expected: 'An empty corpus.',
      result: 'An empty corpus was saved.', steps: ['Read the synthetic archive.'] });
    const note = await openCase(root, project, id);
    const assignment = { method: note.captureReviewMethod, methodSha256: note.captureReviewMethodSha256,
      questionSha256: sha(note.question) };
    checks(note.id === id && note.question === question && assignment.method === method && assignment.methodSha256 === approved &&
      note.receipt?.sha256 === proof.expectedReceipt.sha256, 'saved_assignment_mismatch');
    const facts = { savedIds: ['23'], inScopeIds: ['23'], includedFiles: 0, excludedFiles: 0, receiptSha256: note.receipt.sha256 };
    const expectedAnswer = { answer: 'not-established', inScopeIds: ['23'], otherSavedIds: [] };
    const attempts = path.join(root, 'state', 'capture-reviews'), attempt = path.join(attempts, id);
    const review = () => reviewAssignedCaptures(root, project, new AbortController().signal);
    let witness;
    function wire(payload) {
      const messages = payload?.messages ?? payload?.input;
      checks(Array.isArray(messages) && !(payload.messages && payload.input) && messages.every(m =>
        ['system', 'developer', 'user'].includes(m?.role)), 'unexpected_wire_roles');
      const instructions = messages.filter(m => m.role !== 'user').map(m => text(m.content));
      if (payload.instructions !== undefined) instructions.push(text(payload.instructions));
      checks(instructions.length === 1 && instructions[0] === bytes.toString('utf8'), 'wire_method_mismatch');
      proof.wireMethod = measure(instructions[0]);
      const users = messages.filter(m => m.role === 'user');
      const prompt = users.length === 1 && text(users[0].content);
      checks(typeof prompt === 'string', 'unexpected_wire_user');
      const lines = prompt.split('\n');
      const field = prefix => {
        const matches = lines.filter(line => line.startsWith(prefix));
        checks(matches.length === 1, 'wire_field_mismatch');
        return matches[0].slice(prefix.length);
      };
      witness = field('Delivery witness: ');
      checks(/^[a-f0-9]{32}$/u.test(witness), 'bad_witness_shape');
      const begin = `BEGIN QUOTED QUESTION ${witness}`, end = `END QUOTED QUESTION ${witness}`;
      const index = lines.indexOf(begin);
      checks(index >= 0 && lines[index + 1] === note.question && lines[index + 2] === end && lines.length === 6,
        'wire_question_mismatch');
      proof.wireQuestion = measure(lines[index + 1]);
      checks(same(JSON.parse(field('Assignment: ')), assignment) && same(JSON.parse(field('Receipt facts: ')), facts),
        'wire_assignment_mismatch');
      checks(empty(payload.tools) && empty(payload.functions), 'tools_on_wire');
      proof.wirePayload = measure(JSON.stringify(payload));
    }
    // Observe and delegate the real methods, including the native HTTP callbacks. Never synthesize a response.
    const create = ModelRuntime.create;
    ModelRuntime.create = async function (...args) {
      counts.setups++;
      checks(proof.stage === 'approved' && counts.setups === 1, 'unexpected_runtime_setup');
      const runtime = await create.apply(this, args);
      const complete = runtime.completeSimple;
      runtime.completeSimple = async function (model, context, options) {
        counts.completions++;
        checks(counts.completions === 1 && options.maxRetries === 0 && options.disableContinuation === true &&
          empty(context.tools), 'unsafe_completion');
        const msg = await complete.call(this, model, context, { ...options,
          async onPayload(payload, ...rest) {
            checks(++counts.prepared === 1, 'multiple_payloads');
            wire(payload);
            const result = await options.onPayload(payload, ...rest);
            checks(result === undefined && sha(JSON.stringify(payload)) === proof.wirePayload.sha256, 'wire_changed_at_release');
            counts.released++;
            return result;
          },
          onResponse(response, ...rest) {
            checks(Number.isInteger(response?.status) && response.status >= 100 && response.status <= 599, 'no_http_response');
            counts.responses++;
            proof.providerStatus = response.status;
            if (response.status >= 200 && response.status < 300) counts.http2xx++;
            return options.onResponse(response, ...rest);
          },
        });
        checks(msg?.role === 'assistant' && Array.isArray(msg.content), 'no_assistant_response');
        counts.toolCalls += msg.content.filter(part => part.type === 'toolCall').length;
        checks(counts.toolCalls === 0 && msg.stopReason === 'stop' && witness && same(
          JSON.parse(msg.content.filter(part => part.type === 'text').map(part => part.text).join('')),
          { ...expectedAnswer, witness }), 'assistant_answer_mismatch');
        counts.matchedAssistantResults++;
        return msg;
      };
      return runtime;
    };
    try {
      proof.stops = {};
      await rm(methodPath);
      for (const code of ['method_missing', 'method_changed']) {
        proof.stage = code;
        if (code === 'method_changed') {
          const drift = Buffer.concat([bytes, Buffer.from('\n')]);
          proof.driftedMethod = measure(drift);
          await writeFile(methodPath, drift, { mode: 0o600, flag: 'wx' });
        }
        let stopped = false;
        try { await review(); } catch (error) { stopped = error instanceof AssignmentStop && error.code === code; }
        counts.attemptDirectories = (await entries(attempts)).length;
        checks(stopped && Object.values(counts).every(n => n === 0), 'preflight_did_not_stop_cleanly');
        proof.stops[code] = { code, ...counts };
      }
      await writeFile(methodPath, bytes);
      proof.stage = 'approved';
      let completed;
      try { completed = await review(); } finally { counts.attemptDirectories = (await entries(attempts)).length; }
      checks(same(completed, [{ caseId: id, answer: expectedAnswer.answer }]) && counts.attemptDirectories === 1,
        'completion_not_archived');
      const claim = await json(path.join(attempt, 'attempt.json')), result = await json(path.join(attempt, 'result.json'));
      for (const record of [claim, result]) checks(record.caseId === id && record.projectId === project.projectId &&
        record.scopeId === project.scopeId && record.receiptSha256 === facts.receiptSha256 &&
        Object.entries(assignment).every(([k, v]) => record[k] === v), 'archived_assignment_mismatch');
      checks(result.assignmentVerified === true && result.methodRevision === 1 && result.methodSha256 === proof.wireMethod.sha256 &&
        result.questionSha256 === proof.wireQuestion.sha256 && result.payloadVerified === true &&
        result.payloadSha256 === proof.wirePayload?.sha256 && result.toolCount === 0 &&
        result.witnessVerified === true && result.providerStatus === proof.providerStatus && same(result.result, expectedAnswer),
        'archived_result_mismatch');
      counts.confirmedResults++;
      checks(Object.entries(counts).every(([key, n]) => n === (key === 'toolCalls' ? 0 : 1)), 'boundary_counts_mismatch');
      proof.provider = result.provider;
      proof.model = result.model;
      proof.piVersion = result.piVersion;
      proof.methodRevision = result.methodRevision;
      proof.witnessVerified = result.witnessVerified;
      proof.finishedAt = result.finishedAt;
      proof.verdict = result.result.answer;
    } finally { ModelRuntime.create = create; }
  } finally { for (const cleanup of cleanups.reverse()) await cleanup(); }
}

const [opt, destination, ...extra] = process.argv.slice(2);
if (opt !== '--live' || !destination || !path.isAbsolute(destination) || extra.length) {
  console.error('Usage: node verify-saved-assignment-live.mjs --live /absolute/new-proof.json');
  process.exitCode = 2;
} else {
  // Reserve before any work: an ambiguous/partial run cannot be accidentally repeated to this path.
  const output = await open(destination, 'wx', 0o600).catch(() => undefined);
  if (!output) {
    console.error('Cannot reserve exclusive QA receipt. Nothing submitted.');
    process.exitCode = 1;
  } else {
    const proof = { version: 1, ok: false, stage: 'fixture', limitations:
      'Instrumented native SDK boundaries and isolated native archive, not UI, socket tracing, or provider-side logging. A released payload without confirmation is ambiguous; do not resend.' };
    try {
      await output.chmod(0o600);
      await run(proof);
      proof.ok = true;
      proof.stage = 'complete';
    } catch {
      proof.reason ??= 'stage_not_confirmed';
      process.exitCode = 1;
    } finally {
      try { await output.writeFile(JSON.stringify(proof) + '\n'); } finally { await output.close(); }
    }
  }
}
