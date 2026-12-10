import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { CaseError, resolveEvidenceReceipt } from '../case-project.mjs';

async function workspace(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'rig-case-evidence-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return { workspace: dir, engagement: 'sample', projectId: 'p1', scopeId: 's1' };
}

test('a receipt binds the exact file revision and both native request IDs, without copying the file', async t => {
  const project = await workspace(t);
  const raw = JSON.stringify({ projectId: 'p1', scopeId: 's1', history: { all: [ { projectId: 'p1', requestId: '5' }, { projectId: 'p1', requestId: '6' } ] }, privateNote: 'not copied' });
  await writeFile(path.join(project.workspace, 'fixture.json'), raw);
  assert.deepEqual(await resolveEvidenceReceipt(project, 'fixture.json', ['5', '6']), { name: 'fixture.json', sha256: createHash('sha256').update(raw).digest('hex') });
  await assert.rejects(() => resolveEvidenceReceipt(project, 'fixture.json', ['7']), /absent/);
  await assert.rejects(() => resolveEvidenceReceipt({ ...project, projectId: 'p2' }, 'fixture.json', ['5']), /does not belong/);
});

test('a workspace link cannot attach another file as case evidence', async t => {
  const project = await workspace(t);
  await writeFile(path.join(project.workspace, 'real.json'), JSON.stringify({ projectId: 'p1' }));
  await symlink('real.json', path.join(project.workspace, 'link.json'));
  await assert.rejects(() => resolveEvidenceReceipt(project, 'link.json', ['5']), CaseError);
});
