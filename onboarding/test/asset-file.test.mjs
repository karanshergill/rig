import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { inspectCapturedFile, receiptFileChoices } from '../case-file.mjs';
import { CaseError, resolveEvidenceReceipt } from '../case-project.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

async function fixture(t) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'rig-asset-file-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const workspace = path.join(temp, 'workspace');
  const project = { workspace, engagement: 'sample', instanceUrl: 'http://127.0.0.1:8081', projectId: 'p1', scopeId: 's1' };
  const working = 'collections/Winter run';
  const base = `${working}/static_assets`;
  const relativePath = `${base}/Styles/Layout.CSS`;
  const filename = path.join(workspace, relativePath);
  const bytes = Buffer.alloc(75_000, 0xa1);
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, bytes);
  const collection = {
    engagement: project.engagement, status: 'ingestion_verified',
    caido: { instanceUrl: project.instanceUrl, projectId: project.projectId, reviewedScopeId: project.scopeId },
    jxscout: { projectName: 'winter', workingDirectory: path.join(workspace, working) },
  };
  const saveCollection = data => writeFile(path.join(workspace, 'collection.json'), JSON.stringify(data));
  await saveCollection(collection);
  async function bind(entries) {
    const name = 'selected-run.json';
    const receipt = {
      projectId: project.projectId, scopeId: project.scopeId, engagement: project.engagement,
      history: { all: [{ projectId: project.projectId, requestId: '12' }] }, corpus: { included: entries },
    };
    const raw = JSON.stringify(receipt);
    await writeFile(path.join(workspace, name), raw);
    const requestIds = ['12'];
    return { raw, note: { requestIds, receipt: await resolveEvidenceReceipt(project, name, requestIds) } };
  }
  return { temp, workspace, project, base, relativePath, filename, bytes, collection, saveCollection, bind };
}

test('a bound receipt offers only its captured workspace paths; manual selection needs no receipt', async t => {
  const { workspace, project, base, relativePath, filename, bytes, bind } = await fixture(t);
  const manualPath = `${base}/manual only.bin`;
  await writeFile(path.join(workspace, manualPath), Buffer.from([0, 0xff]));
  const sha256 = digest(bytes);
  const { note } = await bind([
    { path: filename, sha256 }, { path: relativePath, sha256 },
    { path: path.join(workspace, 'collection.json'), sha256 },
  ]);
  const [choice, ...others] = await receiptFileChoices(project, note);
  assert.deepEqual(others, []);
  assert.deepEqual(choice, { relativePath, sha256 });
  assert.deepEqual(await inspectCapturedFile(project, choice.relativePath, choice.sha256), { relativePath, sha256, size: bytes.length });
  assert.deepEqual(await receiptFileChoices(project, { receipt: null }), []);
  assert.deepEqual(await inspectCapturedFile(project, manualPath), { relativePath: manualPath, sha256: digest(Buffer.from([0, 0xff])), size: 2 });
});

test('a receipt cannot vouch for changed file bytes or supply choices after its own bytes change', async t => {
  const { workspace, project, relativePath, filename, bytes, bind } = await fixture(t);
  const sha256 = digest(bytes);
  const { note, raw } = await bind([{ path: relativePath, sha256 }]);
  await writeFile(filename, Buffer.alloc(bytes.length, 0x7f));
  await assert.rejects(() => inspectCapturedFile(project, relativePath, sha256), e => e instanceof CaseError && /SHA-256 does not match/.test(e.message));
  await writeFile(path.join(workspace, note.receipt.name), raw + '\n');
  await assert.rejects(() => receiptFileChoices(project, note), /saved evidence receipt changed/);
});

test('mismatched native bindings, unverified collections, and working directories outside the workspace are rejected', async t => {
  const { temp, project, relativePath, collection, saveCollection } = await fixture(t);
  for (const field of ['engagement', 'instanceUrl', 'projectId', 'scopeId']) {
    await assert.rejects(() => inspectCapturedFile({ ...project, [field]: 'different' }, relativePath), CaseError);
  }
  await saveCollection({ ...collection, status: 'pending' });
  await assert.rejects(() => inspectCapturedFile(project, relativePath), CaseError);
  const other = path.join(temp, 'workspace-other');
  await mkdir(path.join(other, 'static_assets'), { recursive: true });
  await saveCollection({ ...collection, jxscout: { ...collection.jxscout, workingDirectory: other } });
  await assert.rejects(() => inspectCapturedFile(project, relativePath), CaseError);
});

test('manual and receipt paths cannot escape through links, traversal, absolute paths, or another static_assets tree', async t => {
  const { workspace, project, relativePath, base, filename, bytes, bind } = await fixture(t);
  const other = 'other/static_assets';
  await mkdir(path.join(workspace, other), { recursive: true });
  await writeFile(path.join(workspace, other, 'File'), 'private');
  const leaf = `${base}/leaf`;
  const parent = `${base}/directory`;
  await symlink(path.join(workspace, other, 'File'), path.join(workspace, leaf));
  await symlink(path.join(workspace, other), path.join(workspace, parent));
  const unsafe = [
    leaf, `${parent}/File`, `${other}/File`, `${base}/Styles/../Styles/Layout.CSS`,
    `${base}/Styles/./Layout.CSS`, `${base}/Styles//Layout.CSS`, `${base}/Styles`, `${base}/x\u001b`, `file://${filename}`,
  ];
  for (const value of [...unsafe, filename]) await assert.rejects(() => inspectCapturedFile(project, value), CaseError);
  const sha256 = digest(bytes);
  const { note } = await bind([...unsafe, filename].map(value => ({ path: value, sha256 })));
  assert.deepEqual(await receiptFileChoices(project, note), [{ relativePath, sha256 }]);
});
