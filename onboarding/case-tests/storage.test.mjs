import test from 'node:test';
import assert from 'node:assert/strict';
import { CaseError, getCaseProject } from '../case-project.mjs';
import { saveCase, openCase } from '../case-store.mjs';
import { archiveFixture } from './harness.mjs';

// Uses the real installed native binary, but never the operator's database or live services.
test('persist a manual case with ordered evidence and prevent disclosure in a different active project', async t => {
  const { root, select } = await archiveFixture(t);
  const project = await select('a','project-a');
  const draft = { question:'Did only the included fixture appear?',expected:'Only A appears.',steps:['Read native evidence.','Compare the saved result.'],result:'Only A appeared.',requestIds:['5','6'],receiptName:'' };
  const id = await saveCase(root,project,draft);
  const stored = await openCase(root,await getCaseProject(root),id);
  assert.equal(stored.question,draft.question); assert.equal(stored.expected,draft.expected);
  assert.deepEqual(stored.steps,draft.steps); assert.equal(stored.result,draft.result);
  assert.equal(stored.projectId,'project-a'); assert.deepEqual(stored.requestIds,['5','6']);
  assert.equal(stored.reviewState,'awaiting_review'); assert.equal(stored.receipt,null);
  const other = await select('b','project-b');
  await assert.rejects(() => openCase(root,other,id),e => e instanceof CaseError && !e.message.includes(draft.question));
});
