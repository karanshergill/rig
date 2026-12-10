import { createHash } from 'node:crypto';
import { createGraph, readBeads, validRecordId, withCaseWriter } from './case-db.mjs';
import { inspectCapturedFile, validAssetPath } from './case-file.mjs';
import { CaseError, getCaseProject, sameCaseProject } from './case-project.mjs';
import { openCase, unpackCase } from './case-store.mjs';

const PROVENANCE = 'operator_file_link';
const unavailable = () => { throw new CaseError('The requested file link is unavailable in the active project, or its records are incomplete or invalid.'); };

// JSON framing preserves component boundaries, case, and exact filename spelling.
// Scope and file bytes describe observations, not the identity of a saved path.
function assetKey(project, relativePath) {
  return createHash('sha256').update(JSON.stringify([
    'rig-asset-v1', project.engagement, project.instanceUrl, project.projectId, relativePath,
  ])).digest('hex');
}

function owned(m, project) {
  return m?.rig_engagement === project.engagement && m.rig_instance_url === project.instanceUrl && m.rig_project_id === project.projectId;
}

function metadata(row, project, type) {
  const m = row?.metadata;
  if (!validRecordId(row?.id) || row.issue_type !== type || !owned(m, project) || m.rig_record_kind !== type ||
      m.rig_provenance !== PROVENANCE || m.rig_schema_version !== '1' || 'rig_case_version' in m ||
      typeof m.rig_scope_id !== 'string' || !m.rig_scope_id.trim() || m.rig_scope_id.length > 256 || /[\p{Cc}\p{Cf}]/u.test(m.rig_scope_id)) unavailable();
  return m;
}

function assetPath(row, project) {
  const m = metadata(row, project, 'asset');
  if (!validAssetPath(m.rig_relative_path) || m.rig_asset_key !== assetKey(project, m.rig_relative_path)) unavailable();
  return m.rig_relative_path;
}

async function matching(root, fields) {
  const entries = Object.entries(fields);
  const args = ['list', '--all', '--limit', '0', '--json'];
  for (const [k, v] of entries) args.push('--metadata-field', `${k}=${v}`);
  const rows = await readBeads(root, args);
  if (!Array.isArray(rows) || !rows.every(row => entries.every(([k, v]) => row?.metadata?.[k] === v))) unavailable();
  return rows;
}

async function anchors(root, project, fields) {
  const rows = await matching(root, { rig_record_kind: 'anchor', rig_provenance: PROVENANCE,
    rig_engagement: project.engagement, rig_instance_url: project.instanceUrl, rig_project_id: project.projectId, ...fields });
  const result = [];
  for (const row of rows) {
    const m = metadata(row, project, 'anchor');
    if (![m.rig_asset_id, m.rig_task_id, m.rig_observation_id].every(validRecordId) ||
        (row.parent != null && row.parent !== m.rig_task_id) || typeof m.rig_sha256 !== 'string' ||
        m.rig_sha256.length !== 64 || /[^a-f0-9]/u.test(m.rig_sha256) || !Number.isSafeInteger(m.rig_size) || m.rig_size < 0) unavailable();
    result.push({ id: row.id, assetId: m.rig_asset_id, caseId: m.rig_task_id, observationId: m.rig_observation_id,
      scopeId: m.rig_scope_id, sha256: m.rig_sha256, size: m.rig_size });
  }
  return result;
}

function requireCaseEndpoint(anchor, note) {
  if (anchor.caseId !== note.id || anchor.observationId !== note.observationId || anchor.scopeId !== note.scopeId) unavailable();
}

// A show result is keyed by its returned ID, never by native output order.
// Batch bounded groups because case rows can contain long operator notes.
async function showRows(root, ids) {
  const rows = new Map();
  for (let i = 0; i < ids.length; i += 8) {
    const batch = ids.slice(i, i + 8);
    const data = await readBeads(root, ['show', ...batch, '--brief-deps', '--json']);
    if (!Array.isArray(data) || data.length !== batch.length) unavailable();
    for (const row of data) {
      if (!batch.includes(row?.id) || rows.has(row.id)) unavailable();
      rows.set(row.id, row);
    }
  }
  return rows;
}

function graph(project, note, file, key, assetId) {
  const shared = { rig_schema_version: '1', rig_scope_id: project.scopeId, rig_engagement: project.engagement,
    rig_instance_url: project.instanceUrl, rig_project_id: project.projectId, rig_provenance: PROVENANCE };
  const nodes = [];
  if (!assetId) nodes.push({ key: 'asset', type: 'asset', status: 'deferred', priority: 2, title: 'Archived collection file',
    metadata: { ...shared, rig_record_kind: 'asset', rig_asset_key: key, rig_relative_path: file.relativePath } });
  nodes.push({ key: 'anchor', type: 'anchor', status: 'deferred', priority: 2, title: 'Operator-linked file revision',
    parent_id: note.id, metadata: { ...shared, rig_record_kind: 'anchor', rig_task_id: note.id,
      rig_observation_id: note.observationId, rig_sha256: file.sha256, rig_size: file.size, ...(assetId && { rig_asset_id: assetId }) },
    ...(!assetId && { metadata_refs: { rig_asset_id: 'asset' } }) });
  return { commit_message: 'Link operator case note to saved file revision', nodes, edges: [
    { from_key: 'anchor', to_id: note.observationId, type: 'anchor-observation' },
    { from_key: 'anchor', ...(assetId ? { to_id: assetId } : { to_key: 'asset' }), type: 'anchor-asset' },
  ] };
}

export async function linkCaseAsset(root, project, caseId, relativePath, expectedSha256) {
  return withCaseWriter(root, project, async (paths, lock, current) => {
    const note = await openCase(root, current, caseId);
    const file = await inspectCapturedFile(current, relativePath, expectedSha256);
    const key = assetKey(current, file.relativePath);
    const matches = await matching(root, { rig_asset_key: key });
    let assetId;
    if (matches.length) {
      if (matches.length !== 1 || assetPath(matches[0], current) !== file.relativePath) unavailable();
      assetId = matches[0].id;
      const links = await anchors(root, current, { rig_task_id: caseId, rig_asset_id: assetId });
      if (links.length) {
        if (links.length !== 1) unavailable();
        const [link] = links;
        requireCaseEndpoint(link, note);
        if (link.sha256 !== file.sha256 || link.size !== file.size) {
          throw new CaseError('This case already links a different revision of this file. Its saved digest and size were not changed.');
        }
        return { assetId, anchorId: link.id, ...file, alreadyLinked: true };
      }
    }
    if (note.scopeId !== current.scopeId) throw new CaseError('This case was saved under a different scope. No new file link was written.');
    const ids = await createGraph(paths, lock, graph(current, note, file, key, assetId));
    return { assetId: assetId ?? ids.asset, anchorId: ids.anchor, ...file, alreadyLinked: false };
  });
}

async function recheck(root, project) {
  let current;
  try { current = await getCaseProject(root); } catch { unavailable(); }
  if (!sameCaseProject(project, current)) throw new CaseError('The active engagement changed. Reopen the records in the intended project.');
}

export async function assetsForCase(root, project, note) {
  if (!validRecordId(note?.id) || !validRecordId(note.observationId) || note.projectId !== project.projectId ||
      note.instanceUrl !== project.instanceUrl || note.engagement !== project.engagement) unavailable();
  const links = await anchors(root, project, { rig_task_id: note.id });
  for (const link of links) requireCaseEndpoint(link, note);
  const assets = await showRows(root, links.map(link => link.assetId));
  const result = links.map(({ assetId, sha256, size }) => ({ assetId, relativePath: assetPath(assets.get(assetId), project), sha256, size }));
  await recheck(root, project);
  return result;
}

export async function openAsset(root, project, assetId) {
  if (!validRecordId(assetId)) throw new CaseError('Supply the complete rigcase- file ID printed by Link.');
  const asset = await showRows(root, [assetId]).catch(unavailable);
  const relativePath = assetPath(asset.get(assetId), project);
  const links = await anchors(root, project, { rig_asset_id: assetId });
  const rows = await showRows(root, links.flatMap(link => [link.caseId, link.observationId]));
  const cases = links.map(link => {
    const note = unpackCase([rows.get(link.caseId), rows.get(link.observationId)], project, link.caseId);
    requireCaseEndpoint(link, note);
    return { id: note.id, question: note.question, sha256: link.sha256, size: link.size };
  });
  await recheck(root, project);
  return { id: assetId, relativePath, engagement: project.engagement, projectId: project.projectId, cases };
}
