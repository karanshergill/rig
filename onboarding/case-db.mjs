import { spawn } from 'node:child_process';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { CaseError, caseDbEnv, casePaths, getCaseProject, sameCaseProject } from './case-project.mjs';

export const validRecordId = value => typeof value === 'string' && value.length <= 128 && /^rigcase-[a-z0-9]+(?:[.-][a-z0-9]+)*$/u.test(value) && !/\s/u.test(value);

// The optional fourth fd is the same open lock description held by the writer.
function run(file, args, store, maxBytes, lock) {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, { cwd: store, env: caseDbEnv(store), timeout: 30000,
      killSignal: 'SIGKILL', stdio: ['ignore', 'pipe', 'ignore', ...(lock ? [lock.fd] : [])] });
    const chunks = []; let size = 0;
    child.stdout.on('data', chunk => {
      size += chunk.length;
      if (size <= maxBytes) chunks.push(chunk); else child.kill('SIGKILL');
    });
    child.once('error', reject);
    child.stdout.once('error', () => child.kill('SIGKILL'));
    child.once('close', code => resolve({ code: size <= maxBytes ? code : null, stdout: Buffer.concat(chunks).toString('utf8') }));
  });
}

async function requireEmbedded(store) {
  const md = await fs.readFile(path.join(store, '.beads', 'metadata.json'), 'utf8').then(JSON.parse).catch(() => null);
  if (md?.dolt_mode !== 'embedded') throw new CaseError('The private case database is not configured for embedded use.');
}

export async function readBeads(root, args) {
  const { binary, store } = casePaths(root);
  await requireEmbedded(store);
  try {
    const { code, stdout } = await run(binary, ['--readonly', ...args], store, 4 * 1024 * 1024);
    if (code !== 0) throw new Error('native read failed');
    const data = JSON.parse(stdout);
    if (Array.isArray(data)) for (const row of data) {
      if (typeof row?.metadata === 'string') row.metadata = JSON.parse(row.metadata);
    }
    return data;
  } catch { throw new CaseError('Beads could not read the requested local records.'); }
}

export async function withCaseWriter(root, expectedProject, work) {
  const paths = casePaths(root); let lock;
  try {
    lock = await fs.open(paths.lock, 'a', 0o600);
    const { code } = await run('flock', ['--exclusive', '--nonblock', '--conflict-exit-code', '73', '3'], paths.store, 1024, lock);
    if (code === 73) throw new CaseError('Another engagement or case change is in progress. Nothing was written.');
    if (code !== 0) throw new CaseError('Cannot lock the local case database. Nothing was written.');
    const current = await getCaseProject(root);
    if (!sameCaseProject(expectedProject, current)) throw new CaseError('The engagement binding changed. Confirm the action again in the intended project.');
    if (current.state !== 'scope_reviewed') throw new CaseError('Review the active engagement scope before writing.');
    await requireEmbedded(paths.store);
    return await work(paths, lock, current);
  } catch (e) {
    if (e instanceof CaseError) throw e;
    throw new CaseError('Could not complete the local archive operation. Inspect the stored records before trying again.');
  } finally {
    if (lock) await lock.close().catch(() => { throw new CaseError('The writer lock did not close cleanly. Check the stored records before trying again.'); });
  }
}

// All new nodes, resolved native references, and edges are one Beads graph transaction.
export async function createGraph(paths, lock, graph) {
  const dir = await fs.mkdtemp(path.join(paths.store, '.case-write-'));
  let acknowledged;
  try {
    const filename = path.join(dir, 'graph.json');
    await fs.writeFile(filename, JSON.stringify(graph), { flag: 'wx', mode: 0o600 });
    try {
      const { code, stdout } = await run(paths.binary, ['--dolt-auto-commit', 'on', 'create', '--graph', filename, '--json'], paths.store, 65536, lock);
      const ids = code === 0 && JSON.parse(stdout)?.ids;
      if (!ids || Object.keys(ids).length !== graph.nodes.length || !graph.nodes.every(n => validRecordId(ids[n.key])) ||
          new Set(Object.values(ids)).size !== graph.nodes.length) throw new Error('incomplete acknowledgement');
      acknowledged = ids;
      return ids;
    } catch { throw new CaseError('Beads did not acknowledge the write. It may have been saved. Check the local records before trying again.'); }
  } finally {
    try { await fs.rm(dir, { recursive: true }); }
    catch { throw new CaseError(acknowledged ? `Saved ${Object.values(acknowledged).join(', ')}, but private staging cleanup failed. Do not repeat the write.` : 'Private staging cleanup failed. Check the database before trying again.'); }
  }
}
