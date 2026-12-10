#!/usr/bin/env node
// Offline setup: install the already-tested native binary; never migrate or clear another store.
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { constants, createReadStream } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseDbEnv, casePaths } from '../onboarding/case-project.mjs';

const BD_SHA256 = '9185e9798ba044b288e781f7d57f28a48f558654e94572473e49991826e69930';
const requiredMetadata = '\nvalidation:\n  metadata:\n    mode: error\n    fields:\n      rig_schema_version:\n        type: string\n        required: true\n      rig_scope_id:\n        type: string\n        required: true\n';

async function checksum(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

async function installBinary(root, binary) {
  const existing = await fs.lstat(binary).catch(e => { if (e.code !== 'ENOENT') throw e; });
  if (existing) {
    if (!existing.isFile() || await checksum(binary) !== BD_SHA256) throw new Error('Unknown bin/bd; refusing to replace it.');
    await fs.access(binary, constants.X_OK);
    return;
  }
  const temp = `${binary}.${randomUUID()}.tmp`;
  try {
    await fs.copyFile(path.join(root, 'tests/beads-first-20261202/bin/bd'), temp, constants.COPYFILE_EXCL);
    if (await checksum(temp) !== BD_SHA256) throw new Error('Beads binary does not match the recorded 1.3.4 pilot digest.');
    await fs.chmod(temp, 0o750);
    await fs.link(temp, binary); // Publish without replacing a concurrent installation.
  } finally { await fs.rm(temp, { force: true }); }
}

export async function initializeCaseStore(root) {
  const { store, binary } = casePaths(root);
  const env = caseDbEnv(store);
  const run = (exe, args) => execFileSync(exe, args, { cwd: store, env, encoding: 'utf8', stdio: ['ignore','pipe','pipe'], timeout: 60000 });
  let fresh = true;
  await fs.mkdir(path.dirname(store), { recursive: true, mode: 0o700 });
  try { await fs.mkdir(store, { mode: 0o700 }); } catch (e) { if (e.code !== 'EEXIST') throw e; fresh = false; }
  const st = await fs.lstat(store);
  if (!st.isDirectory() || st.uid !== process.getuid() || (st.mode & 0o077)) throw new Error('Case store must be a private directory owned by the operator.');
  if (fresh) {
    await fs.mkdir(env.HOME, { mode: 0o700 });
    run('git',['init','--quiet']);
    run('git',['config','--local','user.name','RIG case archive']);
    run('git',['config','--local','user.email','rig-cases@localhost']);
    run(binary,['--dolt-auto-commit','on','init','--prefix','rigcase','--skip-hooks','--skip-agents','--non-interactive','--role','maintainer']);
    run(binary,['--dolt-auto-commit','on','config','set','types.custom','observation,asset,anchor']);
    const cfg = path.join(env.BEADS_DIR,'config.yaml');
    const initial = await fs.readFile(cfg,'utf8').catch(e => { if (e.code === 'ENOENT') return ''; throw e; });
    if (/^validation[.:]/m.test(initial)) throw new Error('Unexpected validation configuration in new case store; not overwriting it.');
    await fs.appendFile(cfg, requiredMetadata, { mode: 0o600 });
  }
  const md = JSON.parse(await fs.readFile(path.join(env.BEADS_DIR, 'metadata.json'),'utf8'));
  if (md.backend !== 'dolt' || md.dolt_mode !== 'embedded' || md.dolt_database !== 'rigcase') {
    throw new Error('Existing directory is not the expected embedded rigcase database; no reinitialization attempted.');
  }
  // Append missing types to an existing case store; never reinitialize it or discard other custom types.
  const { value } = JSON.parse(run(binary,['--readonly','config','get','types.custom','--json']));
  const types = typeof value === 'string' ? value.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (!types.includes('observation')) throw new Error('Existing store is not configured for RIG case notes.');
  const missing = ['asset','anchor'].filter(type => !types.includes(type));
  if (missing.length) run(binary,['--dolt-auto-commit','on','config','set','types.custom',[...types,...missing].join(',')]);
  return fresh ? 'initialized' : missing.length ? 'upgraded for file links' : 'already initialized';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.umask(0o077);
  const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  try {
    if ((await fs.stat(root)).uid !== process.getuid()) throw new Error('Run as the owner of the RIG workspace.');
    await installBinary(root, casePaths(root).binary);
    console.log(`Beads 1.3.4 verified. Private manual case store ${await initializeCaseStore(root)}.`);
  } catch (e) {
    // Native errors might include environment-specific details. Never destroy a partial or preexisting store.
    console.error(e.status != null ? 'Native case-store installation failed. Inspect the private store; existing data was not reset.' : e.message);
    process.exitCode = 1;
  }
}
