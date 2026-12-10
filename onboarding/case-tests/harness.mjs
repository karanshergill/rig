import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSTANCE_URL } from '../core.mjs';
import { getCaseProject } from '../case-project.mjs';
import { initializeCaseStore } from '../../setup/install-case-store.mjs';

export async function archiveFixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(),'rig-case-test-'));
  t.after(() => fs.rm(root,{ recursive: true, force: true }));
  await fs.mkdir(path.join(root,'bin'));
  await fs.symlink(fileURLToPath(new URL('../../bin/bd',import.meta.url)), path.join(root,'bin','bd'));
  await initializeCaseStore(root);
  async function select(engagement, projectId) {
    const workspace = path.join(root,'workspaces',engagement);
    await fs.mkdir(workspace,{recursive:true});
    await fs.writeFile(path.join(workspace,'engagement.json'), JSON.stringify({schemaVersion:1,engagement,workspace,caido:{instanceUrl:INSTANCE_URL,projectId,scopeId:'scope-'+engagement},state:'scope_reviewed',createdAt:'2026-01-01T00:00:00.000Z',updatedAt:'2026-01-01T00:00:00.000Z'}));
    await fs.writeFile(path.join(root,'state','active-engagement.json'),JSON.stringify({engagement}));
    return getCaseProject(root);
  }
  return { root, select };
}
