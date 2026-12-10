// Reads Pi's saved sessions on Boston (main agents and the subagents they delegated to) and
// the live notes rig-agent-status keeps, for the dashboard's Agents page. Read-only: nothing
// here writes to Pi's sessions or to the notes.
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { DEFAULT_LIVE_DIR, SESSION_ID } from './agent-status.mjs';

const execFileAsync = promisify(execFile);

export const DEFAULT_SESSIONS_DIR = process.env.RIG_AGENT_SESSIONS_DIR
  || path.join(os.homedir(), '.pi', 'agent', 'sessions', '--home-me-rig--');
// pi-subagents names each subagent session "<type>#<first 8 characters of the agent id>".
const SUBAGENT_NAME = /^(.+)#([0-9a-z]{8})$/i;
const RESULT_LIMIT = 20_000;
const TITLE_LIMIT = 120;

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => (part?.type === 'text' ? part.text : part?.type === 'image' ? '[image]' : ''))
    .filter(Boolean)
    .join('\n');
}

// Pi saves a tool call's arguments as a JSON string.
function parseArguments(value) {
  if (typeof value !== 'string') return value ?? {};
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function clipTitle(text) {
  if (typeof text !== 'string') return null;
  const line = text.replace(/\s+/g, ' ').trim();
  if (!line) return null;
  return line.length > TITLE_LIMIT ? `${line.slice(0, TITLE_LIMIT - 1)}…` : line;
}

/** Splits a session file into its header and entries; skips a last line still being written. */
export function parseSession(text) {
  let header = null;
  const entries = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }
    if (!header && record.type === 'session') header = record;
    else entries.push(record);
  }
  return { header, entries };
}

// The conversation as Pi shows it: the path from the newest entry back to the root.
function activeBranch(entries) {
  const byId = new Map(entries.filter((e) => e.id).map((e) => [e.id, e]));
  const branch = [];
  for (let entry = entries.at(-1); entry && branch.length <= entries.length; entry = entry.parentId ? byId.get(entry.parentId) : undefined) {
    branch.push(entry);
  }
  return branch.reverse();
}

export function summarizeSession({ header, entries }, file, mtimeMs) {
  let name = null;
  let engagement = null;
  let model = null;
  let firstUser = null;
  let toolCalls = 0;
  const records = [];
  const agentCalls = [];
  for (const entry of entries) {
    if (entry.type === 'session_info' && typeof entry.name === 'string') name = entry.name;
    else if (entry.type === 'model_change' && entry.modelId) model = entry.modelId;
    else if (entry.type === 'custom' && entry.customType === 'subagents:record' && entry.data) records.push(entry.data);
    else if (entry.type === 'custom_message' && entry.customType === 'rig-onboarding') {
      const selected = entry.details?.engagement;
      if (typeof selected === 'string' && selected) engagement = selected;
    } else if (entry.type === 'message') {
      const message = entry.message ?? {};
      if (message.role === 'user' && firstUser === null) firstUser = textOf(message.content);
      if (message.role !== 'assistant') continue;
      if (message.model) model = message.model;
      for (const part of message.content ?? []) {
        if (part?.type !== 'toolCall') continue;
        toolCalls += 1;
        if (part.name !== 'Agent') continue;
        const args = parseArguments(part.arguments);
        agentCalls.push({ type: args?.subagent_type ?? null, description: args?.description ?? null });
      }
    }
  }
  const subagent = header?.parentSession && name ? SUBAGENT_NAME.exec(name) : null;
  return {
    id: header?.id ?? path.basename(file, '.jsonl'),
    file,
    role: subagent ? 'subagent' : 'main',
    subagentType: subagent ? subagent[1] : null,
    parentSession: header?.parentSession ?? null,
    title: (subagent ? null : clipTitle(name)) ?? clipTitle(firstUser) ?? 'New session',
    engagement,
    model,
    toolCalls,
    startedAt: header?.timestamp ?? null,
    lastActivityAt: entries.at(-1)?.timestamp ?? new Date(mtimeMs).toISOString(),
    records,
    agentCalls,
  };
}

function toolLine(tool) {
  const params = Object.keys(tool?.parameters?.properties ?? {});
  const description = typeof tool?.description === 'string' ? tool.description.replace(/\s+/g, ' ').trim() : '';
  return `- ${tool?.name}(${params.join(', ')})${description ? `: ${description}` : ''}`;
}

// Pi saves the system prompt it composed as a system message: named sections (Pi's preamble and
// rules, RIG's project instructions, skills, …) and the tools given to the agent. Later system
// messages record changes, such as tools added or removed.
function systemPromptText(message, first) {
  const parts = [first ? 'System prompt, as Pi saved it for this session' : 'System prompt changed'];
  if (typeof message.content === 'string' && message.content) parts.push(message.content);
  for (const [name, text] of Object.entries(message.sections ?? {})) {
    if (typeof text === 'string' && text) parts.push(`[${name}]\n${text}`);
  }
  const added = (message.toolsAdded ?? []).map(toolLine);
  if (added.length) parts.push(`[tools given to the agent: ${added.length}]\n${added.join('\n')}`);
  const removed = (message.toolsRemoved ?? []).map((tool) => tool?.name).filter(Boolean);
  if (removed.length) parts.push(`[tools removed]\n${removed.join(', ')}`);
  return parts.join('\n\n');
}

/** The saved conversation as Paperclip transcript entries (see Paperclip's TranscriptEntry). */
export function toTranscript({ header, entries }) {
  const out = [];
  let announced = false;
  let promptShown = false;
  for (const entry of activeBranch(entries)) {
    const ts = entry.timestamp ?? header?.timestamp ?? '';
    if (entry.type === 'model_change' && !announced) {
      announced = true;
      out.push({ kind: 'init', ts, model: entry.modelId ?? '', sessionId: header?.id ?? '' });
    } else if (entry.type === 'custom_message' && entry.display !== false) {
      const text = textOf(entry.content);
      if (text) out.push({ kind: 'system', ts, text });
    } else if (entry.type === 'compaction') {
      out.push({ kind: 'system', ts, text: `Earlier messages were summarized: ${entry.summary ?? ''}` });
    } else if (entry.type === 'message') {
      const message = entry.message ?? {};
      if (message.role === 'system') {
        out.push({ kind: 'system', ts, text: systemPromptText(message, !promptShown) });
        promptShown = true;
      } else if (message.role === 'user') {
        const text = textOf(message.content);
        if (text) out.push({ kind: 'user', ts, text });
      } else if (message.role === 'assistant') {
        for (const part of message.content ?? []) {
          if (part?.type === 'text' && part.text) out.push({ kind: 'assistant', ts, text: part.text });
          else if (part?.type === 'thinking' && part.thinking) out.push({ kind: 'thinking', ts, text: part.thinking });
          else if (part?.type === 'toolCall') {
            out.push({ kind: 'tool_call', ts, name: part.name, input: parseArguments(part.arguments), toolUseId: part.id });
          }
        }
      } else if (message.role === 'toolResult') {
        const text = textOf(message.content);
        out.push({
          kind: 'tool_result',
          ts,
          toolUseId: message.toolCallId,
          toolName: message.toolName,
          content: text.length > RESULT_LIMIT
            ? `${text.slice(0, RESULT_LIMIT)}\n… ${text.length - RESULT_LIMIT} more characters are in the saved session on Boston.`
            : text,
          isError: Boolean(message.isError),
        });
      }
    }
  }
  return out;
}

async function isPiProcess(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  const cmdline = await fs.readFile(`/proc/${pid}/cmdline`, 'utf8').catch(() => '');
  return /(^|[/\0])pi(\0|$)|pi-coding-agent/.test(cmdline);
}

async function tmuxSessionOf(pane) {
  if (typeof pane !== 'string' || !/^%\d+$/.test(pane)) return null;
  const result = await execFileAsync('tmux', ['display-message', '-p', '-t', pane, '#{session_name}'], { timeout: 3000 })
    .catch(() => null);
  return result?.stdout.trim() || null;
}

export function createAgentSessions({
  sessionsDir = DEFAULT_SESSIONS_DIR,
  liveDir = DEFAULT_LIVE_DIR,
  isAlive = isPiProcess,
  shellOf = tmuxSessionOf,
} = {}) {
  const cache = new Map();

  async function loadSessions() {
    const names = await fs.readdir(sessionsDir).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    const seen = new Set();
    const loaded = [];
    for (const base of names) {
      if (!base.endsWith('.jsonl')) continue;
      const file = path.join(sessionsDir, base);
      const stat = await fs.stat(file).catch(() => null);
      if (!stat?.isFile()) continue;
      seen.add(file);
      let cached = cache.get(file);
      if (!cached || cached.mtimeMs !== stat.mtimeMs || cached.size !== stat.size) {
        const parsed = parseSession(await fs.readFile(file, 'utf8'));
        cached = {
          mtimeMs: stat.mtimeMs,
          size: stat.size,
          parsed,
          summary: summarizeSession(parsed, file, stat.mtimeMs),
        };
        cache.set(file, cached);
      }
      loaded.push(cached);
    }
    for (const file of cache.keys()) if (!seen.has(file)) cache.delete(file);
    return loaded;
  }

  async function liveNotes() {
    const names = await fs.readdir(liveDir).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    const notes = [];
    for (const base of names) {
      if (!base.endsWith('.json') || !SESSION_ID.test(base.slice(0, -'.json'.length))) continue;
      const note = await fs.readFile(path.join(liveDir, base), 'utf8').then(JSON.parse).catch(() => null);
      if (!note || !await isAlive(note.pid)) continue;
      notes.push({ ...note, shell: await shellOf(note.tmuxPane) });
    }
    return notes;
  }

  function liveView(note) {
    if (!note) return null;
    return { state: note.state, tools: note.tools ?? [], shell: note.shell, openedAt: note.openedAt, updatedAt: note.updatedAt };
  }

  async function build() {
    const [loaded, notes] = await Promise.all([loadSessions(), liveNotes()]);
    const noteByFile = new Map(notes.filter((n) => n.sessionFile).map((n) => [n.sessionFile, n]));
    const nodes = new Map();
    for (const { summary } of loaded) {
      const { records, agentCalls, ...rest } = summary;
      nodes.set(summary.file, { ...rest, live: liveView(noteByFile.get(summary.file)), children: [] });
    }
    // An open session Pi has not saved yet (no prompt so far) shows from its note alone.
    for (const note of notes) {
      if (note.sessionFile && nodes.has(note.sessionFile)) continue;
      const subagent = note.parentSession && note.name ? SUBAGENT_NAME.exec(note.name) : null;
      const key = note.sessionFile ?? `live:${note.sessionId}`;
      nodes.set(key, {
        id: note.sessionId,
        file: note.sessionFile,
        role: subagent ? 'subagent' : 'main',
        subagentType: subagent ? subagent[1] : null,
        parentSession: note.parentSession,
        title: 'New session',
        engagement: null,
        model: null,
        toolCalls: 0,
        startedAt: note.openedAt,
        lastActivityAt: note.updatedAt,
        live: liveView(note),
        children: [],
      });
    }

    const roots = [];
    for (const node of nodes.values()) {
      const parent = node.role === 'subagent' ? nodes.get(node.parentSession) : undefined;
      if (parent) parent.children.push(node);
      else roots.push(node);
    }
    for (const parent of nodes.values()) {
      if (!parent.children.length) continue;
      const summary = cache.get(parent.file)?.summary;
      parent.children.sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
      const seenOfType = new Map();
      for (const child of parent.children) {
        const record = summary?.records.find((r) => r.sessionFile === child.file);
        // Before it finishes, a subagent is matched to its Agent call by type and order.
        const index = seenOfType.get(child.subagentType) ?? 0;
        seenOfType.set(child.subagentType, index + 1);
        const call = summary?.agentCalls.filter((c) => c.type === child.subagentType)[index];
        child.description = record?.description ?? call?.description ?? child.title;
        child.status = record ? record.status : child.live ? 'running' : 'stopped';
        child.parentId = parent.id;
        // A finished subagent's session can stay open in the main agent's process.
        if (record) child.live = null;
      }
    }

    const order = (a, b) => (Number(Boolean(b.live)) - Number(Boolean(a.live)))
      || String(b.lastActivityAt).localeCompare(String(a.lastActivityAt));
    roots.sort(order);
    const liveMains = roots.filter((node) => node.role === 'main' && node.live);
    return { nodes, roots, liveMains, liveTotal: [...nodes.values()].filter((node) => node.live).length };
  }

  return {
    async list() {
      const { roots, liveMains, liveTotal } = await build();
      return {
        sessions: roots,
        liveMainAgents: liveMains.length,
        liveShells: liveMains.map((node) => node.live.shell).filter(Boolean),
        liveTotal,
      };
    },

    async live() {
      const { liveMains, liveTotal } = await build();
      return { liveMainAgents: liveMains.length, liveTotal };
    },

    /** One session with its transcript; `version` lets a caller skip an unchanged transcript. */
    async session(id, knownVersion) {
      const { nodes } = await build();
      const node = [...nodes.values()].find((candidate) => candidate.id === id);
      if (!node) return null;
      const parent = node.parentId ? [...nodes.values()].find((candidate) => candidate.id === node.parentId) : null;
      const cached = node.file ? cache.get(node.file) : null;
      const version = cached ? `${cached.mtimeMs}:${cached.size}` : 'unsaved';
      const parentView = parent ? { id: parent.id, title: parent.title, engagement: parent.engagement } : null;
      if (knownVersion === version) return { session: node, parent: parentView, version, unchanged: true };
      return { session: node, parent: parentView, version, entries: cached ? toTranscript(cached.parsed) : [] };
    },
  };
}
