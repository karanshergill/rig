import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createStatusNote, summarizeInput } from '../agent-status.mjs';
import { createAgentSessions } from '../agent-sessions.mjs';
import { createUiServer } from '../ui-server.mjs';

async function tempDir(t, prefix) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  return dir;
}

const lines = (...records) => records.map((r) => JSON.stringify(r)).join('\n') + '\n';
const at = (s) => `2026-12-09T18:${String(s).padStart(2, '0')}:00.000Z`;
const message = (id, parentId, s, body) => ({ type: 'message', id, parentId, timestamp: at(s), message: body });

// Shapes follow a session Pi 1.7.0 and pi-subagents 0.26.3 saved on Boston (9 December).
async function writeSessions(dir) {
  const main = path.join(dir, 'main.jsonl');
  const done = path.join(dir, 'child-done.jsonl');
  const running = path.join(dir, 'child-running.jsonl');
  const fork = path.join(dir, 'fork.jsonl');
  const bigOutput = 'x'.repeat(25_000);
  await fs.writeFile(main, lines(
    { type: 'session', version: 3, id: 'main-1', timestamp: at(1), cwd: '/home/me/rig' },
    { type: 'model_change', id: 'a1', parentId: null, timestamp: at(1), provider: 'github-copilot', modelId: 'gpt-6.1-sol' },
    message('a2', 'a1', 2, { role: 'system', content: '', sections: { preamble: 'You are a coding assistant.', cwd: '<cwd>\n/home/me/rig\n</cwd>' },
      toolsAdded: [{ name: 'bash', description: 'Run a\nshell command', parameters: { properties: { command: {}, timeout: {} } } }] }),
    { type: 'custom_message', id: 'a3', parentId: 'a2', timestamp: at(3), customType: 'rig-onboarding', content: 'Selected column.', display: true, details: { ok: true, engagement: 'column' } },
    message('a4', 'a3', 4, { role: 'user', content: [{ type: 'text', text: 'Summarize the docs folder' }] }),
    message('b1', 'a4', 5, { role: 'assistant', model: 'gpt-6.1-sol', content: [{ type: 'text', text: 'abandoned reply' }] }),
    message('a5', 'a4', 6, { role: 'assistant', model: 'gpt-6.1-sol', content: [
      { type: 'toolCall', id: 'call-1', name: 'Agent', arguments: JSON.stringify({ subagent_type: 'helper', prompt: 'List docs', description: 'List the docs' }) },
      { type: 'toolCall', id: 'call-2', name: 'Agent', arguments: JSON.stringify({ subagent_type: 'helper', prompt: 'Count docs', description: 'Count the docs' }) },
    ] }),
    { type: 'custom', id: 'a6', parentId: 'a5', timestamp: at(7), customType: 'subagents:record', data: { id: '15e80151-6294-49f', type: 'helper', description: 'List the docs', status: 'completed', sessionFile: done } },
    message('a7', 'a6', 8, { role: 'toolResult', toolCallId: 'call-1', toolName: 'Agent', content: [{ type: 'text', text: bigOutput }], isError: false }),
  ));
  await fs.writeFile(done, lines(
    { type: 'session', version: 3, id: 'child-done', timestamp: at(6), cwd: '/home/me/rig', parentSession: main },
    { type: 'session_info', id: 'c1', parentId: null, timestamp: at(6), name: 'helper#15e80151' },
    message('c2', 'c1', 6, { role: 'user', content: [{ type: 'text', text: 'List docs' }] }),
  ));
  await fs.writeFile(running, lines(
    { type: 'session', version: 3, id: 'child-running', timestamp: at(9), cwd: '/home/me/rig', parentSession: main },
    { type: 'session_info', id: 'd1', parentId: null, timestamp: at(9), name: 'helper#27f90262' },
    message('d2', 'd1', 9, { role: 'user', content: [{ type: 'text', text: 'Count docs' }] }),
  ));
  // A /fork also points at its source session, but it is not named like a subagent.
  await fs.writeFile(fork, lines(
    { type: 'session', version: 3, id: 'fork-1', timestamp: at(10), cwd: '/home/me/rig', parentSession: main },
    { type: 'session_info', id: 'e1', parentId: null, timestamp: at(10), name: 'Try another approach' },
  ));
  return { main, done, running, fork };
}

async function writeNote(liveDir, note) {
  await fs.mkdir(liveDir, { recursive: true });
  await fs.writeFile(path.join(liveDir, `${note.sessionId}.json`), JSON.stringify({ v: 1, tools: [], openedAt: at(1), updatedAt: at(11), ...note }));
}

test('a status note follows the session: working, running tools, waiting, and removed on close', async (t) => {
  const liveDir = await tempDir(t, 'rig-live-');
  const note = createStatusNote({ liveDir, sessionId: 'abc-123', sessionFile: '/s/abc.jsonl', name: null, pid: 42, tmuxPane: '%7' });
  const read = async () => JSON.parse(await fs.readFile(note.file, 'utf8'));

  assert.equal((await read()).state, 'waiting');
  note.toolStarted('t1', 'bash', { command: 'sleep  40\n&& ls', timeout: null });
  const working = await read();
  assert.equal(working.state, 'working');
  assert.deepEqual(working.tools.map((tool) => [tool.name, tool.summary]), [['bash', 'sleep 40 && ls']]);
  assert.equal(working.tmuxPane, '%7');
  note.toolEnded('t1');
  assert.deepEqual((await read()).tools, []);
  note.waiting();
  assert.equal((await read()).state, 'waiting');
  note.close();
  await assert.rejects(fs.access(note.file));
  note.working();
  await assert.rejects(fs.access(note.file), 'a closed note is not written again');

  assert.throws(() => createStatusNote({ liveDir, sessionId: '../escape' }));
});

test('a new note removes notes left by Pi processes that were killed', async (t) => {
  const liveDir = await tempDir(t, 'rig-live-');
  const killed = path.join(liveDir, 'killed.json');
  const running = path.join(liveDir, 'running.json');
  await fs.writeFile(killed, JSON.stringify({ pid: 4_194_999 })); // above Linux's highest process id
  await fs.writeFile(running, JSON.stringify({ pid: process.pid }));

  createStatusNote({ liveDir, sessionId: 'new-1' });

  await assert.rejects(fs.access(killed));
  await fs.access(running);
});

test('tool inputs are summarized by their main field and clipped', () => {
  assert.equal(summarizeInput({ url: 'https://example.test/a', method: 'GET' }), 'https://example.test/a');
  assert.equal(summarizeInput({ subagent_type: 'helper', description: 'List the docs', prompt: 'long' }), 'List the docs');
  assert.equal(summarizeInput({ a: 1 }), '{"a":1}');
  assert.equal(summarizeInput('x'.repeat(400)).length, 300);
});

test('sessions form a main-agent tree with live state, and two open main agents are counted', async (t) => {
  const sessionsDir = await tempDir(t, 'rig-sessions-');
  const liveDir = await tempDir(t, 'rig-live-');
  const files = await writeSessions(sessionsDir);
  await writeNote(liveDir, { sessionId: 'main-1', sessionFile: files.main, pid: 101, tmuxPane: '%1', state: 'working', tools: [{ name: 'Agent', summary: 'Count the docs' }] });
  await writeNote(liveDir, { sessionId: 'child-running', sessionFile: files.running, parentSession: files.main, name: 'helper#27f90262', pid: 101, tmuxPane: '%1', state: 'working', tools: [{ name: 'bash', summary: 'sleep 40' }] });
  // A finished subagent's session can stay open in the main agent's process.
  await writeNote(liveDir, { sessionId: 'child-done', sessionFile: files.done, parentSession: files.main, name: 'helper#15e80151', pid: 101, state: 'waiting' });
  // A main agent opened in another shell, before its first prompt (nothing saved yet).
  await writeNote(liveDir, { sessionId: 'main-2', sessionFile: path.join(sessionsDir, 'not-saved-yet.jsonl'), pid: 102, tmuxPane: '%2', state: 'waiting' });
  // A note left behind by a process that died.
  await writeNote(liveDir, { sessionId: 'gone', sessionFile: null, pid: 999, state: 'working' });

  const agents = createAgentSessions({
    sessionsDir,
    liveDir,
    isAlive: async (pid) => pid === 101 || pid === 102,
    shellOf: async (pane) => ({ '%1': 'recon', '%2': 'shell-2' })[pane] ?? null,
  });
  const { sessions, liveMainAgents, liveShells, liveTotal } = await agents.list();

  assert.equal(liveMainAgents, 2);
  assert.deepEqual([...liveShells].sort(), ['recon', 'shell-2']);
  assert.equal(liveTotal, 3, 'main-1, its running subagent, and main-2');
  assert.deepEqual(sessions.map((s) => s.id).sort(), ['fork-1', 'main-1', 'main-2']);
  assert.ok(sessions[0].live && sessions[1].live, 'open main agents come first');

  const main = sessions.find((s) => s.id === 'main-1');
  assert.equal(main.role, 'main');
  assert.equal(main.engagement, 'column');
  assert.equal(main.title, 'Summarize the docs folder');
  assert.equal(main.toolCalls, 2);
  assert.equal(main.live.shell, 'recon');
  assert.deepEqual(main.children.map((c) => [c.id, c.subagentType, c.description, c.status, Boolean(c.live)]), [
    ['child-done', 'helper', 'List the docs', 'completed', false],
    ['child-running', 'helper', 'Count the docs', 'running', true],
  ]);
  assert.equal(main.children[1].live.tools[0].summary, 'sleep 40');
  assert.equal(sessions.find((s) => s.id === 'fork-1').role, 'main', 'a fork is its own main-agent session');
  assert.equal(sessions.find((s) => s.id === 'main-2').title, 'New session');
});

test('a transcript follows the active branch and converts to Paperclip transcript entries', async (t) => {
  const sessionsDir = await tempDir(t, 'rig-sessions-');
  await writeSessions(sessionsDir);
  const agents = createAgentSessions({ sessionsDir, liveDir: path.join(sessionsDir, 'none'), isAlive: async () => false, shellOf: async () => null });

  const found = await agents.session('main-1');
  assert.deepEqual(found.entries.map((e) => e.kind), ['init', 'system', 'system', 'user', 'tool_call', 'tool_call', 'tool_result']);
  assert.equal(found.entries[1].text, [
    'System prompt, as Pi saved it for this session',
    '[preamble]\nYou are a coding assistant.',
    '[cwd]\n<cwd>\n/home/me/rig\n</cwd>',
    '[tools given to the agent: 1]\n- bash(command, timeout): Run a shell command',
  ].join('\n\n'));
  assert.ok(!found.entries.some((e) => e.text === 'abandoned reply'), 'an abandoned branch is not shown');
  assert.deepEqual(found.entries[4].input, { subagent_type: 'helper', prompt: 'List docs', description: 'List the docs' });
  assert.equal(found.entries[6].toolUseId, 'call-1');
  assert.match(found.entries[6].content, /5000 more characters are in the saved session on Boston\.$/);
  assert.equal(found.entries[6].content.length < 25_000, true);

  const again = await agents.session('main-1', found.version);
  assert.equal(again.unchanged, true);
  assert.equal(again.entries, undefined);

  const child = await agents.session('child-done');
  assert.deepEqual(child.parent, { id: 'main-1', title: 'Summarize the docs folder', engagement: 'column' });
  assert.equal(await agents.session('missing'), null);
});

function get(port, pathname, host) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: pathname, headers: { host } }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('agent endpoints answer only the dashboard address and check session ids', async (t) => {
  const agents = {
    list: async () => ({ sessions: [], liveMainAgents: 0, liveShells: [], liveTotal: 0 }),
    live: async () => ({ liveMainAgents: 1, liveTotal: 2 }),
    session: async (id) => (id === 'main-1' ? { session: { id }, parent: null, version: '1:2', entries: [] } : null),
  };
  const server = createUiServer({ agents, readCases: async () => ({ ok: true, items: [] }) });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const own = `127.0.0.1:${port}`;

  assert.equal((await get(port, '/api/agents', `rebound.example:${port}`)).status, 403);
  assert.deepEqual((await get(port, '/api/agents/live', own)).body, { ok: true, liveMainAgents: 1, liveTotal: 2 });
  assert.equal((await get(port, '/api/agents/session?id=..%2Fescape', own)).status, 400);
  assert.equal((await get(port, '/api/agents/session?id=other', own)).status, 404);
  assert.equal((await get(port, '/api/agents/session?id=main-1', own)).body.version, '1:2');
});
