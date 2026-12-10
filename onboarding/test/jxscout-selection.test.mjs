import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { selectedCollectionBinding } from '../case-file.mjs';

test('selection returns only the confined capture identity from the native project and reviewed scope', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'rig-selection-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const workspace = path.join(root, 'clever');
  const project = { engagement: 'clever', workspace, instanceUrl: 'http://127.0.0.1:8081', projectId: 'p1', scopeId: 's1' };
  const jxscout = { projectName: 'clever', workingDirectory: path.join(workspace, 'jxscout'), service: 'rig-jxscout.service', endpoint: 'http://127.0.0.1:3334' };
  const manifest = { engagement: 'clever', status: 'ingestion_verified', caido: { instanceUrl: project.instanceUrl, projectId: 'p1', reviewedScopeId: 's1' }, jxscout };
  const save = value => writeFile(path.join(workspace, 'collection.json'), JSON.stringify(value));
  await mkdir(path.join(jxscout.workingDirectory, 'static_assets'), { recursive: true });
  assert.equal(await selectedCollectionBinding(project), null);
  await save({ ...manifest, jxscout: { ...jxscout, private: 'never forward' } });
  assert.deepEqual(await selectedCollectionBinding(project), { ...jxscout, workingDirectory: await realpath(jxscout.workingDirectory) });
  const elsewhere = path.join(root, 'other');
  await mkdir(path.join(elsewhere, 'static_assets'), { recursive: true });
  const alias = path.join(workspace, 'alias');
  await symlink(elsewhere, alias);
  for (const override of [
    { engagement: 'other' }, { status: 'pending' },
    ...['instanceUrl', 'projectId', 'reviewedScopeId'].map(key => ({ caido: { ...manifest.caido, [key]: 'other' } })),
    ...[elsewhere, alias].map(workingDirectory => ({ jxscout: { ...jxscout, workingDirectory } })),
    { jxscout: { ...jxscout, service: null } }, { jxscout: { ...jxscout, endpoint: 'not an endpoint' } },
  ]) {
    await save({ ...manifest, ...override });
    assert.equal(await selectedCollectionBinding(project), null);
  }
});
