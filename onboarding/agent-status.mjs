// While a Pi session is open, keeps one small note in state/agents/live/ saying whether its
// agent is working and which tools are running, for the dashboard's Agents page. The note is
// removed when the session closes; the dashboard ignores notes whose process has died.
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const DEFAULT_LIVE_DIR = process.env.RIG_AGENT_LIVE_DIR || '/home/me/rig/state/agents/live';
export const SESSION_ID = /^[A-Za-z0-9_-]{1,128}$/;

const SUMMARY_FIELDS = ['command', 'url', 'path', 'file_path', 'query', 'pattern', 'description', 'prompt'];
const SUMMARY_LIMIT = 300;

function clip(text) {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > SUMMARY_LIMIT ? `${line.slice(0, SUMMARY_LIMIT - 1)}…` : line;
}

/** One line describing a tool call's input, such as the command a bash call runs. */
export function summarizeInput(input) {
  if (input == null) return '';
  if (typeof input !== 'object') return clip(String(input));
  const field = SUMMARY_FIELDS.find((key) => typeof input[key] === 'string' && input[key].trim());
  return clip(field ? input[field] : JSON.stringify(input));
}

/**
 * @typedef {object} StatusNote
 * @property {string} file Where the note is kept.
 * @property {() => void} working The agent started a run.
 * @property {(toolCallId: string, toolName: string, input: unknown) => void} toolStarted
 * @property {(toolCallId: string) => void} toolEnded
 * @property {() => void} waiting The run settled; the agent waits for the operator.
 * @property {() => void} close The session closed; the note is removed.
 */

function processExists(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

// A Pi process that is killed (for example when its shell is terminated) leaves its note
// behind, so each new note first removes the notes of processes that are gone.
function removeNotesOfEndedProcesses(liveDir) {
  let names;
  try {
    names = readdirSync(liveDir);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    const file = path.join(liveDir, name);
    let pid;
    try {
      pid = JSON.parse(readFileSync(file, 'utf8')).pid;
    } catch {
      continue;
    }
    if (!processExists(pid)) rmSync(file, { force: true });
  }
}

/** @returns {StatusNote} */
export function createStatusNote({
  liveDir = DEFAULT_LIVE_DIR,
  sessionId,
  sessionFile = null,
  parentSession = null,
  name = null,
  cwd = null,
  pid = process.pid,
  tmuxPane = process.env.TMUX_PANE ?? null,
  now = () => new Date(),
}) {
  if (!SESSION_ID.test(sessionId)) throw new Error(`Unexpected Pi session id: ${sessionId}`);
  removeNotesOfEndedProcesses(liveDir);
  const file = path.join(liveDir, `${sessionId}.json`);
  const tools = new Map();
  const openedAt = now().toISOString();
  let state = 'waiting';
  let closed = false;

  function write() {
    if (closed) return;
    const note = {
      v: 1, sessionId, sessionFile, parentSession, name, cwd, pid, tmuxPane,
      state, tools: [...tools.values()], openedAt, updatedAt: now().toISOString(),
    };
    mkdirSync(liveDir, { recursive: true, mode: 0o700 });
    const tmp = `${file}.${pid}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(note)}\n`, { mode: 0o600 });
    renameSync(tmp, file);
  }

  write();
  return {
    file,
    working() {
      state = 'working';
      write();
    },
    toolStarted(toolCallId, toolName, input) {
      tools.set(toolCallId, { name: toolName, summary: summarizeInput(input), startedAt: now().toISOString() });
      state = 'working';
      write();
    },
    toolEnded(toolCallId) {
      if (tools.delete(toolCallId)) write();
    },
    waiting() {
      state = 'waiting';
      tools.clear();
      write();
    },
    close() {
      closed = true;
      rmSync(file, { force: true });
    },
  };
}
