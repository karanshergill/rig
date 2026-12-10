import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, appendFile, copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { register } from 'node:module';
import path from 'node:path';
import { archiveFixture } from './harness.mjs';
import { ModelRuntime } from './capture-review-runtime.mjs';
import { getCaseProject } from '../case-project.mjs';
import { openCase, saveCase } from '../case-store.mjs';
import { CAPTURE_METHOD } from '../saved-review-assignment.mjs';
import { reviewAssignedCaptures } from '../capture-review.mjs';

register('./capture-review-runtime.mjs', import.meta.url);

async function fixture(t) {
  const { root, select } = await archiveFixture(t);
  const methodFile = path.join(root, 'methods', CAPTURE_METHOD.file);
  await mkdir(path.dirname(methodFile));
  await copyFile(new URL(`../../methods/${CAPTURE_METHOD.file}`, import.meta.url), methodFile);
  const project = await select('first', 'project-a');
  const name = 'capture.json', filename = path.join(project.workspace, name);
  const draft = { question: 'What did the saved capture retain?', expected: 'Only allowed files.', result: 'Recorded.',
    receiptName: name, requestIds: ['23'], steps: ['Read the saved receipt.'] };
  const historyRow = { projectId: project.projectId, requestId: '23' };
  await writeFile(filename, JSON.stringify({ schemaVersion: 1, projectId: project.projectId, scopeId: project.scopeId,
    engagement: project.engagement, history: { all: [historyRow], inScope: [historyRow] }, corpus: { included: [], excluded: [] } }));
  const enroll = () => writeFile(path.join(project.workspace, 'saved-capture-review.json'), JSON.stringify({ version: 1,
    projectId: project.projectId, scopeId: project.scopeId, receiptName: name, method: CAPTURE_METHOD.id }), { mode: 0o600 });
  const attempt = id => path.join(root, 'state', 'capture-reviews', id);
  return { root, select, project, draft, filename, methodFile, enroll, attempt };
}

// Simulate only the awaitable payload boundary and acknowledgement. The case
// records, final revalidation, claim, and archived result use the real store.
function interceptPi(t) {
  const pi = { setups: 0, completions: 0, sent: [], atSetup() {}, atWire() {}, afterSend() {} };
  t.mock.method(ModelRuntime, 'create', async () => {
    pi.setups++;
    await pi.atSetup();
    return {
      getPhysicalModel: (provider, id) => ({ provider, id }),
      async completeSimple(model, context, options) {
        pi.completions++;
        const payload = { model: model.id, tools: context.tools, instructions: context.systemPrompt, messages: context.messages };
        await pi.atWire(payload, options.signal);
        await options.onPayload(payload);
        pi.sent.push(payload);
        await pi.afterSend(options.signal);
        options.onResponse({ status: 200 });
        const witness = /^Delivery witness: ([0-9a-f]+)\n/u.exec(context.messages[0].content)[1];
        return { role: 'assistant', provider: model.provider, model: model.id, stopReason: 'stop',
          usage: { input: 1, output: 1, cacheRead: 0, cacheWrite: 0, totalTokens: 2 },
          content: [{ type: 'text', text: JSON.stringify({ witness, answer: 'not-established', inScopeIds: ['23'], otherSavedIds: [] }) }] };
      },
    };
  });
  return pi;
}

test('only an enrolled case with its exact saved receipt can reach the reviewer', async t => {
  const { root, project, draft, filename, enroll, attempt } = await fixture(t);
  const { signal } = new AbortController();
  const pi = interceptPi(t);
  const unassigned = await saveCase(root, project, draft);
  assert.equal((await openCase(root, project, unassigned)).captureReviewMethod, undefined);
  assert.deepEqual(await reviewAssignedCaptures(root, project, signal), []);

  await enroll();
  const assigned = await saveCase(root, project, draft), note = await openCase(root, project, assigned);
  assert.equal(note.captureReviewMethod, CAPTURE_METHOD.id);
  assert.equal(note.captureReviewMethodSha256, CAPTURE_METHOD.sha256);
  assert.equal((await openCase(root, project, unassigned)).captureReviewMethod, undefined);
  await appendFile(filename, '\n');
  await assert.rejects(reviewAssignedCaptures(root, project, signal), /saved capture receipt/);
  await assert.rejects(access(attempt(assigned)), { code: 'ENOENT' });
  assert.equal(pi.setups, 0);
  assert.equal((await openCase(root, project, assigned)).reviewState, 'awaiting_review');
});

test('no archive scan without a live grant for the same active scope and revision', async t => {
  const { root, project, select } = await fixture(t);
  const { signal } = new AbortController();
  // If any path consults Beads, even to list zero assignments, the call fails.
  await rename(path.join(root, 'bin', 'bd'), path.join(root, 'bin', 'disabled-bd'));
  for (const args of [[root], [root, project], [root, undefined, signal], [root, project, AbortSignal.abort()],
    [root, { ...project, state: 'prepared' }, signal], [root, { ...project, scopeId: 'other' }, signal],
    [root, { ...project, updatedAt: '2025-12-31T23:59:59.999Z' }, signal]]) {
    assert.deepEqual(await reviewAssignedCaptures(...args), []);
  }
  await select('second', 'project-b');
  assert.deepEqual(await reviewAssignedCaptures(root, project, signal), []);
});

test('revocation during Pi setup or at the wire leaves the case eligible for a fresh grant', async t => {
  const { root, project, draft, enroll, attempt } = await fixture(t);
  await enroll();
  const id = await saveCase(root, project, draft), pi = interceptPi(t);
  let grant = new AbortController();
  pi.atSetup = () => grant.abort();
  assert.deepEqual(await reviewAssignedCaptures(root, project, grant.signal), []);
  assert.equal(pi.completions, 0);
  grant = new AbortController();
  pi.atSetup = () => {};
  let transportAborted;
  pi.atWire = (_payload, signal) => { grant.abort(); transportAborted = signal.aborted; };
  assert.deepEqual(await reviewAssignedCaptures(root, project, grant.signal), []);
  assert.equal(transportAborted, true);
  assert.deepEqual(pi.sent, []);
  await assert.rejects(access(attempt(id)), { code: 'ENOENT' });
  pi.atWire = () => {};
  grant = new AbortController();
  assert.deepEqual(await reviewAssignedCaptures(root, project, grant.signal), [{ caseId: id, answer: 'not-established' }]);
  assert.deepEqual(await reviewAssignedCaptures(root, project, grant.signal), []);
  assert.equal(pi.sent.length, 1);
  const result = JSON.parse(await readFile(path.join(attempt(id), 'result.json'), 'utf8'));
  assert.equal(result.questionSha256, createHash('sha256').update(draft.question).digest('hex'));
  assert.equal(result.payloadSha256, createHash('sha256').update(JSON.stringify(pi.sent[0])).digest('hex'));
  assert.equal(result.assignmentVerified, true);
  assert.equal(result.methodSha256, CAPTURE_METHOD.sha256);
  assert.equal(result.wireUserMessageSha256, createHash('sha256').update(pi.sent[0].messages[0].content).digest('hex'));
});

test('recheck the binding revision and evidence at dispatch; never retry an ambiguous release', async t => {
  const { root, project, draft, filename, enroll, attempt } = await fixture(t);
  await enroll();
  const id = await saveCase(root, project, draft), pi = interceptPi(t);
  const { signal } = new AbortController();
  const metadata = path.join(project.workspace, 'engagement.json');
  pi.atWire = async () => {
    const current = JSON.parse(await readFile(metadata, 'utf8'));
    await writeFile(metadata, JSON.stringify({ ...current, updatedAt: '2026-01-02T00:00:00.000Z' }));
  };
  await assert.rejects(reviewAssignedCaptures(root, project, signal), /not submitted/);
  const fresh = await getCaseProject(root);
  const receipt = await readFile(filename);
  pi.atWire = () => appendFile(filename, '\n');
  await assert.rejects(reviewAssignedCaptures(root, fresh, signal), /not submitted/);
  await writeFile(filename, receipt);
  pi.atWire = payload => { payload.tools = [{ type: 'function' }]; };
  await assert.rejects(reviewAssignedCaptures(root, fresh, signal), { code: 'payload_mismatch' });
  assert.deepEqual(pi.sent, []);
  await assert.rejects(access(attempt(id)), { code: 'ENOENT' });
  pi.atWire = () => {};
  pi.afterSend = () => { throw new Error('Acknowledgement lost'); };
  await assert.rejects(reviewAssignedCaptures(root, fresh, signal), /will not be resent/);
  await access(path.join(attempt(id), 'failure.json'));
  assert.deepEqual(await reviewAssignedCaptures(root, fresh, signal), []);
  assert.equal(pi.sent.length, 1);
});

test('an enrolled case cannot start Pi without the approved bytes, nor release a method changed during setup', async t => {
  const { root, project, draft, methodFile, enroll, attempt } = await fixture(t);
  await enroll();
  const id = await saveCase(root, project, draft), pi = interceptPi(t), { signal } = new AbortController();
  const approved = await readFile(methodFile);
  await rm(methodFile);
  await assert.rejects(reviewAssignedCaptures(root, project, signal), { code: 'method_missing' });
  await writeFile(methodFile, Buffer.concat([approved, Buffer.from(' ')]));
  await assert.rejects(reviewAssignedCaptures(root, project, signal), { code: 'method_changed' });
  assert.equal(pi.setups, 0);
  assert.equal(pi.completions, 0);
  await assert.rejects(access(attempt(id)), { code: 'ENOENT' });
  await writeFile(methodFile, approved);
  pi.atWire = () => appendFile(methodFile, '\n');
  await assert.rejects(reviewAssignedCaptures(root, project, signal), { code: 'method_changed' });
  assert.equal(pi.completions, 1);
  assert.deepEqual(pi.sent, []);
  await assert.rejects(access(attempt(id)), { code: 'ENOENT' });
});

test('the complete, correctly attributed messages must match; containing the expected text is not enough', async t => {
  const { root, project, draft, enroll, attempt } = await fixture(t);
  await enroll();
  const id = await saveCase(root, project, draft), pi = interceptPi(t), { signal } = new AbortController();
  for (const change of [
    p => { p.instructions += ' Extra instructions.'; },
    p => { p.messages[0].content = [ { type: 'input_text', text: p.messages[0].content }, { type: 'text', text: 'An extra question.' } ]; },
    p => { p.messages.unshift({ role: 'system', content: p.instructions }); },
    p => { p.messages[0].role = 'developer'; },
    p => { p.previous_response_id = 'a-different-conversation'; },
  ]) {
    pi.atWire = change;
    await assert.rejects(reviewAssignedCaptures(root, project, signal), { code: 'payload_mismatch' });
    assert.deepEqual(pi.sent, []);
    await assert.rejects(access(attempt(id)), { code: 'ENOENT' });
  }
});
