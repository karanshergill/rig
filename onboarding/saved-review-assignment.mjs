import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import path from 'node:path';
import { buffer } from 'node:stream/consumers';
import { CaseError } from './case-project.mjs';

// Application approval, independent of the file being checked. This is the
// exact digest already enrolled in Beads for v1; never derive the pin at load time.
export const CAPTURE_METHOD = Object.freeze({ id: 'capture-corpus-audit/1', revision: 1,
  file: 'capture-corpus-audit-v1.txt', sha256: 'b558854eb0dd16072b2dcba2efd863173373aed33cd4a126e35e5fcc61fdb47a' });

const stops = Object.freeze({
  method_missing: 'The approved saved-review method file is missing. This assignment was not sent. Restore the approved revision, then confirm scope again.',
  method_changed: 'The approved saved-review method file changed (SHA-256 mismatch). This assignment was not sent. Restore the approved revision, then confirm scope again.',
  method_unreadable: 'The approved saved-review method is not a readable local text file. This assignment was not sent. Check its installation, then confirm scope again.',
  method_unapproved: 'The saved assignment does not name the approved method version and SHA-256. This assignment was not sent. Check the case enrollment.',
  question_mismatch: 'The saved question is missing, invalid or no longer matches its assignment. This assignment was not sent. Check the saved case.',
  payload_mismatch: 'Pi did not prepare exactly the approved instructions and quoted question in a tool-free request. This assignment was not sent.',
});
export class AssignmentStop extends CaseError {
  constructor(code) { super(stops[code]); this.code = code; }
}
// Only fixed public text may reach the terminal; never render SDK errors, the
// question, a path supplied by a case, or the contents of a changed method.
export function publicAssignmentStop(error) {
  if (!(error instanceof AssignmentStop) || !Object.hasOwn(stops, error.code)) return;
  return { state: `saved_review_${error.code}`, message: stops[error.code] };
}

const sha = value => createHash('sha256').update(value).digest('hex');
const maxBytes = 64 * 1024;

// Neither the case nor the workspace can select another file or register a method.
export async function preflightSavedAssignment(root, assignment, signal) {
  signal.throwIfAborted();
  const { caseId, question, questionSha256, method, methodSha256 } = assignment;
  if (method !== CAPTURE_METHOD.id || methodSha256 !== CAPTURE_METHOD.sha256) throw new AssignmentStop('method_unapproved');
  if (typeof caseId !== 'string' || !caseId.trim() || typeof question !== 'string' || !question.trim() ||
      Buffer.byteLength(question) > 240 || /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(question) ||
      /(?:[a-z][\w+.-]*:\/\/|\b(?:authorization|cookie|set-cookie|x-api-key)\s*:|\bbearer\s+\S)/iu.test(question) ||
      sha(question) !== questionSha256) throw new AssignmentStop('question_mismatch');
  const dir = path.join(root, 'methods');
  let file;
  try {
    if (!(await lstat(dir)).isDirectory()) throw new AssignmentStop('method_unreadable');
    file = await open(path.join(dir, CAPTURE_METHOD.file), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    const st = await file.stat();
    if (!st.isFile()) throw new AssignmentStop('method_unreadable');
    if (!st.size || st.size > maxBytes) throw new AssignmentStop('method_changed');
    const bytes = await buffer(file.createReadStream({ start: 0, end: maxBytes, signal }));
    signal.throwIfAborted();
    if (bytes.length !== st.size || sha(bytes) !== methodSha256) throw new AssignmentStop('method_changed');
    const methodText = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    return { question, questionSha256, method, methodSha256, methodRevision: CAPTURE_METHOD.revision, methodText };
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof AssignmentStop) throw error;
    throw new AssignmentStop(error.code === 'ENOENT' ? 'method_missing' : 'method_unreadable');
  } finally { await file?.close(); }
}
