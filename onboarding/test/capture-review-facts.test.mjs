import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { CaseError, readCaptureReviewFacts } from '../case-project.mjs';

async function fixture(t, change = () => {}) {
  const workspace = await mkdtemp(path.join(os.tmpdir(), 'capture-review-'));
  t.after(() => rm(workspace, { recursive: true, force: true }));
  const binding = { projectId: 'p', scopeId: 's', engagement: 'sample' };
  const project = { ...binding, workspace, instanceUrl: 'https://instance.invalid' };
  const all = ['31', '42'].map(requestId => ({ projectId: 'p', requestId, body: 'private' }));
  const file = name => ({ path: `private/${name}`, sha256: 'a'.repeat(64) });
  const data = { ...binding, schemaVersion: 1, history: { all, inScope: [{ ...all[1] }] },
    corpus: { included: ['a', 'b', 'c'].map(file), excluded: [] } };
  change(data);
  const raw = JSON.stringify(data);
  const receipt = { name: 'capture.json', sha256: createHash('sha256').update(raw).digest('hex') };
  const filename = path.join(workspace, receipt.name);
  await writeFile(filename, raw);
  const note = { ...binding, instanceUrl: project.instanceUrl, id: 'note', receipt,
    requestIds: ['42', '31'], question: 'An unrelated question' };
  return { project, note, filename, raw };
}

test('projects capture IDs and independent file counts without disclosing source records', async t => {
  const { project, note } = await fixture(t);
  assert.deepEqual(await readCaptureReviewFacts(project, note), { savedIds: ['31', '42'],
    inScopeIds: ['42'], includedFiles: 3, excludedFiles: 0, receiptSha256: note.receipt.sha256 });
});

test('rejects a byte change even when the saved facts have not changed', async t => {
  const { project, note, filename, raw } = await fixture(t);
  await writeFile(filename, raw + '\n');
  await assert.rejects(readCaptureReviewFacts(project, note), CaseError);
});

for (const [reason, change] of [
  ['foreign history', d => d.history.all.push({ projectId: 'other', requestId: '31' })],
  ['foreign in-scope record', d => { d.history.inScope[0].projectId = 'other'; }],
  ['extra native request', d => d.history.all.push({ projectId: 'p', requestId: '77' })],
  ['in-scope request outside population', d => { d.history.inScope[0].requestId = '77'; }],
  ['missing scope binding', d => { delete d.scopeId; }],
  ['unknown receipt version', d => { d.schemaVersion = 2; }],
  ['unverified corpus file', d => d.corpus.excluded.push({ path: 'private' })],
]) {
  test(`rejects ${reason} even with a matching digest`, async t => {
    const { project, note } = await fixture(t, change);
    await assert.rejects(readCaptureReviewFacts(project, note), CaseError);
  });
}

test('rejects a case from a different instance', async t => {
  const { project, note } = await fixture(t);
  await assert.rejects(readCaptureReviewFacts(project, { ...note, instanceUrl: 'https://other.invalid' }), CaseError);
});
