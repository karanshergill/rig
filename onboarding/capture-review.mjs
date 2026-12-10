import { createHash } from 'node:crypto';
import { access, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathsFor } from './core.mjs';
import { CaseError, casePaths, getCaseProject, readCaptureReviewFacts, sameCaseProject } from './case-project.mjs';
import { readBeads, validRecordId, withCaseWriter } from './case-db.mjs';
import { openCase } from './case-store.mjs';
import { reviewCapture } from './capture-review-model.mjs';
import { AssignmentStop, CAPTURE_METHOD, preflightSavedAssignment } from './saved-review-assignment.mjs';

const digest = s => createHash('sha256').update(s).digest('hex');
const privateJson = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });

async function exists(file) {
  try { await access(file); return true; } catch (e) { if (e.code === 'ENOENT') return false; throw e; }
}

async function readAssignment(root, project, id, signal) {
  signal.throwIfAborted();
  const note = await openCase(root, project, id);
  signal.throwIfAborted();
  if (note.scopeId !== project.scopeId) throw new CaseError('The saved assignment does not match the selected scope.');
  const facts = await readCaptureReviewFacts(project, note);
  signal.throwIfAborted();
  return { note, facts };
}

// The case store owns the assignment. Selection is by project, scope and this
// single fixed type of receipt audit. The answer never becomes agent input.
export async function reviewAssignedCaptures(root, confirmedProject, signal) {
  if (typeof root !== 'string' || !root.trim() || !(signal instanceof AbortSignal) || signal.aborted ||
      confirmedProject?.state !== 'scope_reviewed' || !['engagement', 'workspace', 'instanceUrl', 'projectId', 'scopeId', 'updatedAt']
        .every(k => typeof confirmedProject[k] === 'string' && confirmedProject[k].trim())) return [];
  const project = { ...confirmedProject }, dir = pathsFor(root);
  const stillCurrent = async () => !signal.aborted && sameCaseProject(project, await getCaseProject(root)) && !signal.aborted;
  if (!await exists(dir.active) || !await stillCurrent() ||
      !await exists(path.join(casePaths(root).store, '.beads', 'metadata.json')) || signal.aborted) return [];
  const selectors = { rig_record_kind: 'task', rig_provenance: 'operator_note', rig_project_id: project.projectId,
    rig_engagement: project.engagement, rig_instance_url: project.instanceUrl, rig_scope_id: project.scopeId,
    rig_capture_review_method: CAPTURE_METHOD.id };
  const rows = await readBeads(root, ['list', '--all', '--type', 'task', '--limit', '0',
    ...Object.entries(selectors).flatMap(([k,v]) => ['--metadata-field', `${k}=${v}`]), '--json']);
  if (!Array.isArray(rows)) throw new CaseError('Invalid saved-capture assignment list.');
  const completed = [], store = path.join(dir.state, 'capture-reviews');
  for (const row of rows) {
    if (signal.aborted) break;
    if (!validRecordId(row?.id) || row.metadata?.rig_task_id !== row.id ||
        !Object.entries(selectors).every(([k,v]) => row.metadata[k] === v)) {
      throw new CaseError('Invalid saved-capture assignment. No unbound record can be submitted.');
    }
    const attempt = path.join(store, row.id);
    if (await exists(attempt)) continue;
    if (!await stillCurrent()) break;
    const { note, facts } = await readAssignment(root, project, row.id, signal);
    if (!await stillCurrent()) break;
    const assignment = { caseId: note.id, method: note.captureReviewMethod, methodSha256: note.captureReviewMethodSha256,
      questionSha256: digest(note.question), receiptSha256: facts.receiptSha256, projectId: project.projectId, scopeId: project.scopeId };
    let ownsClaim = false, released = false, alreadyClaimed = false;
    try {
      const answer = await reviewCapture({ root, assignment, question: note.question, facts, signal,
        // Pi has prepared and verified the wire payload. Serialize this last check
        // with engagement/case writers, never the network request or response.
        prepareDispatch: delivery => withCaseWriter(root, project, async () => {
          const fresh = await readAssignment(root, project, note.id, delivery);
          if (fresh.facts.receiptSha256 !== facts.receiptSha256) throw new CaseError('The enrolled receipt changed before submission.');
          // The case may have changed during Pi setup; never substitute a new
          // question, a different pin, or new file contents for the checked bytes.
          await preflightSavedAssignment(root, { ...assignment, question: fresh.note.question,
            method: fresh.note.captureReviewMethod, methodSha256: fresh.note.captureReviewMethodSha256 }, delivery);
          await mkdir(store, { recursive: true, mode: 0o700 });
          delivery.throwIfAborted();
          try { await mkdir(attempt, { mode: 0o700 }); } catch (error) {
            if (error.code !== 'EEXIST') throw error;
            alreadyClaimed = true;
            throw new CaseError('The case has a previous attempt.');
          }
          ownsClaim = true;
          await privateJson(path.join(attempt, 'attempt.json'), { ...assignment, startedAt: new Date().toISOString() });
          return () => { released = true; };
        }),
      });
      if (!released || answer.assignmentVerified !== true || answer.payloadVerified !== true || answer.toolCount !== 0 || answer.questionSha256 !== assignment.questionSha256 ||
          answer.methodSha256 !== assignment.methodSha256) throw new Error('Unverified archival handoff');
      const result = { ...assignment, ...answer, finishedAt: new Date().toISOString() };
      const staging = path.join(attempt, 'result.tmp');
      await privateJson(staging, result);
      await rename(staging, path.join(attempt, 'result.json'));
      completed.push({ caseId: row.id, answer: answer.result.answer });
    } catch (error) {
      // Before the verified hook returned, no payload was released. Only undo
      // our own reservation. Once released, loss of acknowledgement is ambiguous.
      if (!released) {
        if (ownsClaim) await rm(attempt, { recursive: true });
        if (signal.aborted) break;
        if (alreadyClaimed) continue;
        if (error instanceof AssignmentStop) throw error;
        throw new CaseError(`Review of ${row.id} was not submitted; no delivery attempt was recorded.`);
      }
      await privateJson(path.join(attempt, 'failure.json'), { finishedAt: new Date().toISOString(),
        stage: /^Saved capture review failed at (Pi setup|provider delivery|provider usage|model result)\.$/.test(error?.message)
          ? error.message : 'review-not-confirmed' });
      throw new CaseError(`Review of ${row.id} was not confirmed. Inspect its private attempt; it will not be resent automatically.`);
    }
  }
  return completed;
}
