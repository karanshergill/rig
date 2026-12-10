import { CaseError, getCaseProject, resolveEvidenceReceipt } from './case-project.mjs';
import { createGraph, readBeads, validRecordId, withCaseWriter } from './case-db.mjs';
import { methodForNewCapture } from './capture-review-policy.mjs';

const REVIEW = 'awaiting_review';
const PROVENANCE = 'operator_note';
const UNAVAILABLE = 'This case is unavailable in the active project, or its records are incomplete or invalid.';
const textOK = (s, max = 4096) => typeof s === 'string' && s.length <= max && !!s.trim() &&
  Buffer.byteLength(s) <= max && !/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(s);
const receiptOK = r => r === null || (r && textOK(r.name, 255) && !/[\\/]/u.test(r.name) &&
  r.name !== '.' && r.name !== '..' && typeof r.sha256 === 'string' && r.sha256.length === 64 && /^[a-f0-9]+$/u.test(r.sha256));

function validateFacts({ question, expected, result, steps, requestIds }) {
  if (!textOK(question, 240)) throw new CaseError('Provide a case question of up to 240 UTF-8 bytes of plain text.');
  if (![expected, result].every(s => textOK(s))) {
    throw new CaseError('Provide an expected result and observed result of up to 4096 UTF-8 bytes of plain text each.');
  }
  if (!Array.isArray(steps) || !steps.length || steps.length > 64 || !Array.from(steps).every(s => textOK(s))) {
    throw new CaseError('Provide 1–64 ordered steps, each up to 4096 UTF-8 bytes of plain text.');
  }
  if (!Array.isArray(requestIds) || !requestIds.length || requestIds.length > 512 ||
      !Array.from(requestIds).every(s => typeof s === 'string' && s.length <= 128 && /^[1-9]/u.test(s) && !/[^0-9]/u.test(s)) ||
      new Set(requestIds).size !== requestIds.length) {
    throw new CaseError('Provide 1–512 distinct positive decimal Caido request IDs without leading zeros.');
  }
}

function plan(project, facts, receipt, captureMethod) {
  const shared = {
    rig_schema_version: '1', rig_case_version: 1, rig_provenance: PROVENANCE, rig_review_state: REVIEW,
    rig_engagement: project.engagement, rig_instance_url: project.instanceUrl,
    rig_project_id: project.projectId, rig_scope_id: project.scopeId, rig_saved_at: new Date().toISOString(),
  };
  function node(key, type, title, data) {
    return { key, type, title, status: 'deferred', priority: 2,
      metadata: { ...shared, rig_record_kind: type, ...data }, metadata_refs: { rig_task_id: 'case' } };
  }
  return { commit_message: 'Archive operator case note for review', nodes: [
    node('case', 'task', facts.question, { expected: facts.expected, steps: facts.steps,
      ...(captureMethod ? { rig_capture_review_method: captureMethod.id, rig_capture_review_sha256: captureMethod.sha256 } : {}) }),
    { ...node('observation', 'observation', 'Operator-reported observation',
      { result: facts.result, requestIds: facts.requestIds, receipt }), parent_key: 'case' },
  ], edges: [] };
}

export async function saveCase(root, project, draft) {
  validateFacts(draft);
  if (typeof draft.receiptName !== 'string') throw new CaseError('Use a workspace receipt filename or leave the receipt blank.');
  const facts = { question: draft.question, expected: draft.expected, result: draft.result,
    steps: [...draft.steps], requestIds: [...draft.requestIds] };
  const { receiptName } = draft;
  return withCaseWriter(root, project, async (paths, lock, current) => {
    const receipt = await resolveEvidenceReceipt(current, receiptName, facts.requestIds);
    if (!receiptOK(receipt)) throw new CaseError('The workspace receipt could not be validated.');
    const captureMethod = await methodForNewCapture(current, receipt);
    const ids = await createGraph(paths, lock, plan(current, facts, receipt, captureMethod));
    return ids.case;
  });
}

function sameBinding(a, b) {
  return a.engagement === b.engagement && a.instanceUrl === b.instanceUrl && a.projectId === b.projectId;
}

export function unpackCase(rows, current, id) {
  const bad = () => { throw new CaseError(UNAVAILABLE); };
  if (!Array.isArray(rows) || rows.length !== 2) bad();
  const task = rows.find(r => r?.id === id && r.issue_type === 'task');
  const obs = rows.find(r => r?.issue_type === 'observation' && r.id !== id && validRecordId(r.id));
  if (!task || !obs || (obs.parent != null && obs.parent !== id)) bad();
  for (const row of [task, obs]) {
    const m = row.metadata;
    if (!m || m.rig_record_kind !== row.issue_type || m.rig_schema_version !== '1' || m.rig_case_version !== 1 ||
        m.rig_task_id !== id || m.rig_review_state !== REVIEW || m.rig_provenance !== PROVENANCE ||
        m.rig_engagement !== current.engagement || m.rig_instance_url !== current.instanceUrl || m.rig_project_id !== current.projectId) bad();
  }
  const a = task.metadata, b = obs.metadata;
  if (!textOK(a.rig_scope_id) || a.rig_scope_id !== b.rig_scope_id || !textOK(a.rig_saved_at, 32) ||
      a.rig_saved_at !== b.rig_saved_at || !Number.isFinite(Date.parse(a.rig_saved_at)) ||
      new Date(a.rig_saved_at).toISOString() !== a.rig_saved_at || !receiptOK(b.receipt)) bad();
  const note = {
    id, observationId: obs.id, engagement: current.engagement, instanceUrl: current.instanceUrl, projectId: current.projectId,
    scopeId: a.rig_scope_id, question: task.title, expected: a.expected, steps: a.steps,
    result: b.result, requestIds: b.requestIds, receipt: b.receipt && { name: b.receipt.name, sha256: b.receipt.sha256 },
    reviewState: REVIEW, savedAt: a.rig_saved_at,
    ...(a.rig_capture_review_method === undefined ? {} :
      { captureReviewMethod: a.rig_capture_review_method, captureReviewMethodSha256: a.rig_capture_review_sha256 }),
  };
  try { validateFacts(note); } catch { bad(); }
  return note;
}

export async function openCase(root, project, id) {
  if (!validRecordId(id)) throw new CaseError('Supply the complete rigcase- ID printed by Save.');
  try {
    // An anchor may reference this task too; it is not a third case-note record.
    const rows = await readBeads(root, ['list', '--all', '--limit', '0', '--metadata-field', `rig_task_id=${id}`,
      '--metadata-field', `rig_provenance=${PROVENANCE}`, '--json']);
    const current = await getCaseProject(root);
    if (!sameBinding(project, current)) throw new CaseError('The active engagement changed. Reopen the case in the intended project.');
    return unpackCase(rows, current, id);
  } catch (e) {
    if (e instanceof CaseError) throw e;
    throw new CaseError(UNAVAILABLE);
  }
}
