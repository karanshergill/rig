import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open, realpath } from 'node:fs/promises';
import path from 'node:path';
import { buffer } from 'node:stream/consumers';
import { CaseError, readEvidenceReceipt } from './case-project.mjs';

const READ_LOCAL = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
const MAX_COLLECTION_BYTES = 4 * 1024 * 1024;
const BAD_COLLECTION = 'No usable verified local collection matches this engagement, Caido instance, project, and scope.';
const BAD_PATH = 'Use a workspace-relative path to a regular file inside this collection’s static_assets directory. Links are not followed.';
const CHANGED = 'The selected file changed. Inspect the saved revision again before linking it.';

// Identity is the original spelling; never trim, URL-decode, fold case, or
// normalize away path segments. In particular, do not accept a URL or drive path.
function validRelative(value) {
  return typeof value === 'string' && !/^[a-z][a-z0-9+.\-]*:/iu.test(value) &&
    !/[\\\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(value) &&
    value.split('/').every(part => part && part !== '.' && part !== '..');
}

// Stored links can be checked lexically without opening the collection or file.
export function validAssetPath(value) {
  return validRelative(value) && value.includes('/static_assets/');
}

function digestOK(value) {
  return typeof value === 'string' && value.length === 64 && /^[a-f0-9]+$/iu.test(value);
}

// Only paths recorded by the collection/receipt may be absolute. Check the
// directory boundary before dropping the prefix, not after path normalization.
function fromWorkspace(absolute, savedWorkspace, workspace) {
  for (const base of [savedWorkspace, workspace]) {
    if (absolute.startsWith(`${base}/`)) return absolute.slice(base.length + 1);
  }
  return null;
}

async function requireDirectory(directory) {
  if (!(await lstat(directory)).isDirectory()) throw new CaseError(BAD_PATH);
}

async function requireParents(root, relativeDirectory) {
  let directory = root;
  for (const part of relativeDirectory.split('/')) {
    directory = path.join(directory, part);
    await requireDirectory(directory);
  }
}

function sameRevision(a, b) {
  return a.dev === b.dev && a.ino === b.ino && a.size === b.size && a.mtimeNs === b.mtimeNs && a.ctimeNs === b.ctimeNs;
}

async function collectionFor(project) {
  try {
    const savedWorkspace = project.workspace;
    if (!path.isAbsolute(savedWorkspace)) throw new CaseError(BAD_COLLECTION);
    await requireDirectory(savedWorkspace);
    // The OS may alias an ancestor of the workspace (for example its temp dir).
    // From the workspace itself down, accept only real directories, not links.
    const workspace = await realpath(savedWorkspace);
    const filename = path.join(workspace, 'collection.json');
    const f = await open(filename, READ_LOCAL);
    let collection, revision;
    try {
      revision = await f.stat({ bigint: true });
      if (!revision.isFile() || revision.size > MAX_COLLECTION_BYTES) throw new CaseError(BAD_COLLECTION);
      const bytes = await buffer(f.createReadStream({ start: 0, end: MAX_COLLECTION_BYTES }));
      if (bytes.length > MAX_COLLECTION_BYTES) throw new CaseError(BAD_COLLECTION);
      collection = JSON.parse(bytes.toString('utf8'));
    } finally {
      await f.close();
    }
    const { caido, jxscout } = collection;
    if (collection.status !== 'ingestion_verified' || collection.engagement !== project.engagement ||
        caido?.instanceUrl !== project.instanceUrl || caido?.projectId !== project.projectId || caido?.reviewedScopeId !== project.scopeId ||
        typeof jxscout?.projectName !== 'string' || !jxscout.projectName.trim() || !path.isAbsolute(jxscout.workingDirectory)) {
      throw new CaseError(BAD_COLLECTION);
    }
    const working = fromWorkspace(jxscout.workingDirectory, savedWorkspace, workspace);
    if (!validRelative(working)) throw new CaseError(BAD_COLLECTION);
    const base = `${working}/static_assets`;
    await requireParents(workspace, base);
    return { savedWorkspace, workspace, base, revision, working, jxscout };
  } catch {
    throw new CaseError(BAD_COLLECTION);
  }
}

async function requireSameCollection({ savedWorkspace, workspace, revision }) {
  await requireDirectory(savedWorkspace);
  if (await realpath(savedWorkspace) !== workspace || !sameRevision(revision, await lstat(path.join(workspace, 'collection.json'), { bigint: true }))) {
    throw new CaseError('The local collection binding changed. Check the active engagement before linking a file.');
  }
}

// Service details are required only for checking new capture readiness, never
// for access to an archived file. Do not forward any other manifest fields.
export async function selectedCollectionBinding(project) {
  try {
    if (![project.engagement, project.instanceUrl, project.projectId, project.scopeId]
      .every(value => typeof value === 'string' && value.trim())) return null;
    const collection = await collectionFor(project);
    const { projectName, service, endpoint } = collection.jxscout;
    if (typeof service !== 'string' || !/^[\w@.:-]+\.service$/u.test(service) ||
        typeof endpoint !== 'string' || !['http:', 'https:'].includes(new URL(endpoint).protocol)) return null;
    const workingDirectory = path.join(collection.workspace, collection.working);
    if (await realpath(workingDirectory) !== workingDirectory) return null;
    await requireSameCollection(collection);
    return { projectName, workingDirectory, service, endpoint };
  } catch {
    return null;
  }
}

async function capturedStat(collection, relativePath) {
  await requireParents(collection.workspace, path.dirname(relativePath));
  const filename = path.join(collection.workspace, relativePath);
  const stat = await lstat(filename, { bigint: true });
  if (!stat.isFile() || await realpath(filename) !== filename) throw new CaseError(BAD_PATH);
  return stat;
}

export async function receiptFileChoices(project, note) {
  if (!note.receipt) return [];
  const collection = await collectionFor(project);
  try {
    const { sha256, included } = await readEvidenceReceipt({ ...project, workspace: collection.workspace }, note.receipt.name, note.requestIds);
    if (sha256 !== note.receipt.sha256) throw new CaseError('The saved evidence receipt changed. Its file list cannot verify a selection.');
    if (!Array.isArray(included)) return [];
    const revisions = new Map();
    for (const entry of included) {
      if (typeof entry?.path !== 'string' || !digestOK(entry.sha256)) continue;
      const relativePath = path.isAbsolute(entry.path) ? fromWorkspace(entry.path, collection.savedWorkspace, collection.workspace) : entry.path;
      if (!validAssetPath(relativePath) || !relativePath.startsWith(`${collection.base}/`)) continue;
      const digest = entry.sha256.toLowerCase();
      // A path with conflicting receipt digests has no unambiguous selection.
      revisions.set(relativePath, !revisions.has(relativePath) || revisions.get(relativePath) === digest ? digest : null);
    }
    const choices = [];
    for (const [relativePath, digest] of revisions) {
      if (!digest) continue;
      // Stat only paths actually named by the bound receipt. Hash only the one
      // explicitly selected later; a suggestion is not proof of current bytes.
      try { await capturedStat(collection, relativePath); } catch { continue; }
      choices.push({ relativePath, sha256: digest });
    }
    await requireSameCollection(collection);
    return choices;
  } catch (error) {
    if (error instanceof CaseError) throw error;
    throw new CaseError('Could not verify the local file choices from the saved evidence receipt.');
  }
}

async function hashRevision(f, size) {
  const hash = createHash('sha256');
  const chunk = Buffer.allocUnsafe(Math.min(size, 64 * 1024));
  for (let remaining = size; remaining > 0;) {
    const { bytesRead } = await f.read(chunk, 0, Math.min(chunk.length, remaining), null);
    if (!bytesRead) throw new CaseError(CHANGED);
    hash.update(bytesRead === chunk.length ? chunk : chunk.subarray(0, bytesRead));
    remaining -= bytesRead;
  }
  return hash.digest('hex');
}

async function capturedRevision(project, relativePath, expectedSha256) {
  if (!validAssetPath(relativePath)) throw new CaseError(BAD_PATH);
  if (expectedSha256 !== undefined && !digestOK(expectedSha256)) throw new CaseError('The expected file SHA-256 is invalid.');
  const collection = await collectionFor(project);
  if (!relativePath.startsWith(`${collection.base}/`)) throw new CaseError(BAD_PATH);
  try {
    const initial = await capturedStat(collection, relativePath);
    const f = await open(path.join(collection.workspace, relativePath), READ_LOCAL);
    try {
      const opened = await f.stat({ bigint: true });
      if (!opened.isFile() || !sameRevision(initial, opened)) throw new CaseError(CHANGED);
      const size = Number(opened.size);
      if (!Number.isSafeInteger(size)) throw new CaseError('The file size cannot be represented exactly.');
      const sha256 = await hashRevision(f, size);
      if (!sameRevision(opened, await capturedStat(collection, relativePath))) throw new CaseError(CHANGED);
      await requireSameCollection(collection);
      if (expectedSha256 !== undefined && sha256 !== expectedSha256.toLowerCase()) {
        throw new CaseError('The file’s SHA-256 does not match the selected revision.');
      }
      return { sha256, size, collection, revision: opened };
    } finally {
      await f.close();
    }
  } catch (error) {
    if (error instanceof CaseError) throw error;
    throw new CaseError(BAD_PATH);
  }
}

export async function inspectCapturedFile(project, relativePath, expectedSha256) {
  const { sha256, size } = await capturedRevision(project, relativePath, expectedSha256);
  return { relativePath, sha256, size };
}

// Private archive views pin both the file revision and the manifest that supplied
// the native project name. Revalidate cheaply between pages; don't rehash every page.
export async function bindIndexedFile(project, { relativePath, sha256: expected }) {
  if (!digestOK(expected)) throw new CaseError('Select a saved case file with a recorded SHA-256.');
  const { sha256, size, collection, revision } = await capturedRevision(project, relativePath, expected);
  return {
    relativePath, sha256, size, filename: path.join(collection.workspace, relativePath),
    projectName: collection.jxscout.projectName, workingDirectory: path.join(collection.workspace, collection.working),
    async recheck() {
      await requireSameCollection(collection);
      if (!sameRevision(revision, await capturedStat(collection, relativePath))) {
        throw new CaseError('The selected file changed. Reopen its saved evidence.');
      }
    },
  };
}
