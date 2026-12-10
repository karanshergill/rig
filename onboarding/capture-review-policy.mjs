import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import path from 'node:path';
import { CaseError } from './case-project.mjs';
import { CAPTURE_METHOD } from './saved-review-assignment.mjs';

// Absence is the default. An engagement may explicitly enroll future cases for
// one named receipt; merely saving a note or viewing it is not consent to share it.
export async function methodForNewCapture(project, receipt) {
  if (!receipt) return null;
  let file;
  try {
    file = await open(path.join(project.workspace, 'saved-capture-review.json'),
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw new CaseError('Cannot read the saved-capture review policy. No case was enrolled.');
  }
  try {
    const st = await file.stat();
    if (!st.isFile() || st.size > 4096 || st.uid !== process.getuid() || (st.mode & 0o022)) throw new Error();
    const buf = Buffer.alloc(4097);
    const { bytesRead } = await file.read(buf, 0, buf.length, 0);
    if (bytesRead !== st.size) throw new Error();
    const cfg = JSON.parse(buf.toString('utf8', 0, bytesRead));
    if (cfg.version !== 1 || cfg.projectId !== project.projectId || cfg.scopeId !== project.scopeId ||
        cfg.method !== CAPTURE_METHOD.id || typeof cfg.receiptName !== 'string' || !cfg.receiptName) throw new Error();
    return cfg.receiptName === receipt.name ? { id: CAPTURE_METHOD.id, sha256: CAPTURE_METHOD.sha256 } : null;
  } catch {
    throw new CaseError('The saved-capture review policy is invalid for this project or scope. Nothing was submitted.');
  } finally { await file.close(); }
}
