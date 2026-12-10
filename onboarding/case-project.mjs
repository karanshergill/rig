import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import path from 'node:path';
import { buffer } from 'node:stream/consumers';
import { pathsFor, runCommand } from './core.mjs';

export class CaseError extends Error {}

export function casePaths(root) {
  const p = pathsFor(root);
  return { store: path.join(p.state, 'cases'), binary: path.join(p.root, 'bin', 'bd'), lock: p.lock };
}

// Do not inherit another engagement's BEADS_DIR, a configured database server,
// credentials, or a global Git/Dolt setup. This store is local and embedded.
export function caseDbEnv(store) {
  const home = path.join(store, '.home');
  return {
    PATH: process.env.PATH, HOME: home, LANG: 'C.UTF-8', NO_COLOR: '1',
    XDG_CONFIG_HOME: path.join(home, 'config'), XDG_DATA_HOME: path.join(home, 'data'),
    XDG_STATE_HOME: path.join(home, 'state'), XDG_CACHE_HOME: path.join(home, 'cache'),
    BEADS_DIR: path.join(store, '.beads'), BD_NON_INTERACTIVE: '1', DO_NOT_TRACK: '1',
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_TERMINAL_PROMPT: '0',
    GIT_ALLOW_PROTOCOL: 'file', DOLT_DISABLE_TELEMETRY: 'true',
  };
}

export async function getCaseProject(root) {
  // The existing status operation validates the local binding and never connects to Caido.
  const s = await runCommand('status', undefined, { root });
  if (!s.ok) throw new CaseError('No usable active engagement. Check /rig status first.');
  const { instanceUrl, projectId, scopeId } = s.caido;
  if (![projectId, scopeId].every(id => typeof id === 'string' && id.trim() && id.length <= 256 && !/[\p{Cc}\p{Cf}]/u.test(id))) {
    throw new CaseError('The active engagement needs a saved Caido project and scope binding. Check /rig status.');
  }
  if (!(await lstat(s.workspace)).isDirectory()) throw new CaseError('The saved workspace is not a local directory.');
  return { engagement: s.engagement, workspace: s.workspace, instanceUrl, projectId, scopeId, state: s.state, updatedAt: s.updatedAt };
}

export function sameCaseProject(a, b) {
  return ['engagement', 'workspace', 'instanceUrl', 'projectId', 'scopeId', 'state', 'updatedAt'].every(k => a?.[k] === b?.[k]);
}

const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;
async function openEvidenceReceipt(project, receiptName) {
  if (typeof receiptName !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,180}\.json$/.test(receiptName)) {
    throw new CaseError('Use a JSON receipt filename in the active workspace, without a directory or URL.');
  }
  let f, data, bytes;
  try {
    f = await open(path.join(project.workspace, receiptName), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    const st = await f.stat();
    if (!st.isFile() || st.size > MAX_RECEIPT_BYTES) throw new CaseError('The receipt must be a regular JSON file no larger than 4 MiB.');
    bytes = await buffer(f.createReadStream({ start: 0, end: MAX_RECEIPT_BYTES }));
    if (bytes.length > MAX_RECEIPT_BYTES) throw new CaseError('The receipt exceeds 4 MiB.');
    data = JSON.parse(bytes.toString('utf8'));
  } catch (e) {
    if (e instanceof CaseError) throw e;
    throw new CaseError('Could not read that local JSON receipt. Check its filename and contents; links are not followed.');
  } finally {
    await f?.close();
  }
  if (data?.projectId !== project.projectId || (data.scopeId !== undefined && data.scopeId !== project.scopeId)
      || (data.engagement !== undefined && data.engagement !== project.engagement)) {
    throw new CaseError('The receipt does not belong to the selected project and scope.');
  }
  return { data, sha256: createHash('sha256').update(bytes).digest('hex') };
}

export async function readEvidenceReceipt(project, receiptName, requestIds) {
  const { data, sha256 } = await openEvidenceReceipt(project, receiptName);
  if (data.history !== undefined) {
    if (!Array.isArray(data.history?.all)) throw new CaseError('The receipt has no usable native history list.');
    const ids = new Set(data.history.all.filter(r => r?.projectId === project.projectId).map(r => String(r.requestId)));
    if (!requestIds.every(id => ids.has(id))) throw new CaseError('One or more request IDs are absent from this project’s saved receipt.');
  }
  return { sha256, included: data.corpus?.included };
}

const invalidCapture = () => new CaseError('The saved capture receipt does not verify this case.');
const validRequestId = id => typeof id === 'string' && id.length <= 128 && /^[1-9]/u.test(id) && !/[^0-9]/u.test(id);

function captureIds(rows, projectId) {
  if (!Array.isArray(rows)) throw invalidCapture();
  const ids = new Set();
  for (const row of rows) {
    const id = Number.isSafeInteger(row?.requestId) ? String(row.requestId) : row?.requestId;
    if (row?.projectId !== projectId || !validRequestId(id) || ids.has(id)) throw invalidCapture();
    ids.add(id);
  }
  return ids;
}

export async function readCaptureReviewFacts(project, note) {
  if (!['projectId', 'scopeId', 'engagement', 'instanceUrl'].every(k =>
    typeof project?.[k] === 'string' && project[k].trim() && project[k] === note?.[k])
      || !Array.isArray(note.requestIds) || !note.requestIds.length || note.requestIds.length > 512
      || !Array.from(note.requestIds).every(validRequestId) || !note.receipt) throw invalidCapture();
  const { data, sha256 } = await openEvidenceReceipt(project, note.receipt.name);
  if (sha256 !== note.receipt.sha256 || data.schemaVersion !== 1 ||
      data.scopeId !== project.scopeId || data.engagement !== project.engagement) throw invalidCapture();
  const saved = captureIds(data.history?.all, project.projectId);
  const scoped = captureIds(data.history?.inScope, project.projectId);
  const caseIds = new Set(note.requestIds);
  if (caseIds.size !== note.requestIds.length || saved.size !== caseIds.size) throw invalidCapture();
  for (const id of saved) if (!caseIds.has(id)) throw invalidCapture();
  for (const id of scoped) if (!saved.has(id)) throw invalidCapture();

  const paths = new Set();
  for (const files of [data.corpus?.included, data.corpus?.excluded]) {
    if (!Array.isArray(files)) throw invalidCapture();
    for (const file of files) {
      if (typeof file?.path !== 'string' || !file.path.trim() || paths.has(file.path) ||
          typeof file.sha256 !== 'string' || file.sha256.length !== 64 || /[^a-f0-9]/iu.test(file.sha256) ||
          (file.projectId !== undefined && file.projectId !== project.projectId)) throw invalidCapture();
      paths.add(file.path);
    }
  }
  return { savedIds: [...saved], inScopeIds: [...scoped], includedFiles: data.corpus.included.length,
    excludedFiles: data.corpus.excluded.length, receiptSha256: sha256 };
}

export async function resolveEvidenceReceipt(project, receiptName, requestIds) {
  if (!receiptName) return null;
  const { sha256 } = await readEvidenceReceipt(project, receiptName, requestIds);
  return { name: receiptName, sha256 };
}
