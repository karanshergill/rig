import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCommand } from '../core.mjs';
import { createUiServer } from '../ui-server.mjs';
import { syncJxscoutCollection } from '../jxscout-switch.mjs';
import { selectedCollectionBinding } from '../case-file.mjs';
import { createTmux } from '../terminal-ws.mjs';
import WebSocket from 'ws';

const here = path.dirname(fileURLToPath(import.meta.url));

async function makeTempRoot(t, { authenticated = true } = {}) {
  const root = await fs.mkdtemp(path.join(here, '.test-ui-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, 'methods'), { recursive: true });
  await fs.writeFile(path.join(root, 'methods', 'sample-v1.txt'), 'sample method\n');
  if (authenticated) {
    await fs.mkdir(path.join(root, 'config'), { recursive: true });
    await fs.writeFile(path.join(root, 'config', 'caido-sdk-token.json'), JSON.stringify({ accessToken: 'fake-token' }), { mode: 0o600 });
  }
  const projects = [];
  const scopes = new Map();
  let selected = null;
  const native = {
    async connect() {},
    user: { async viewer() { return { kind: 'CloudUser', id: 'u1' }; } },
    project: {
      async list() { return projects.map((p) => ({ ...p })); },
      async create(input) {
        const p = { id: `p${projects.length + 1}`, name: input.name, temporary: input.temporary, status: 'READY', readOnly: false };
        projects.push(p);
        scopes.set(p.id, []);
        return { ...p };
      },
      async select(id) { selected = id; return { ...projects.find((p) => p.id === id) }; },
    },
    scope: {
      async list() { return (scopes.get(selected) ?? []).map((s) => ({ ...s })); },
      async create(input) {
        const list = scopes.get(selected);
        const s = { id: `s${list.length + 1}`, name: input.name, allowlist: input.allowlist, denylist: input.denylist, indexed: true };
        list.push(s);
        return { ...s };
      },
      async get(id) { return (scopes.get(selected) ?? []).find((s) => s.id === id); },
      async update(id, input) {
        const list = scopes.get(selected) ?? [];
        const found = list.find((s) => s.id === id);
        if (!found) throw new Error('missing scope');
        found.name = input.name;
        found.allowlist = [...input.allowlist];
        found.denylist = [...input.denylist];
        return { ...found };
      },
    },
  };
  return { root, createClient: async () => native, getSelected: () => selected };
}

test('core engagement actions: list, switch, clear-active, archive', async (t) => {
  const fx = await makeTempRoot(t);
  const opts = { root: fx.root, createClient: fx.createClient, now: () => '2026-12-09T10:00:00.000Z' };

  const p1 = await runCommand('prepare', 'alpha', opts);
  assert.equal(p1.ok, true);
  const p2 = await runCommand('prepare', 'beta', opts);
  assert.equal(p2.ok, true);

  const listed = await runCommand('list', undefined, opts);
  assert.equal(listed.ok, true);
  assert.equal(listed.active, 'beta');
  assert.deepEqual(listed.engagements.map((e) => [e.engagement, e.active]), [['beta', true], ['alpha', false]]);

  const sw = await runCommand('switch', 'alpha', opts);
  assert.equal(sw.ok, true);
  assert.equal(sw.engagement, 'alpha');
  assert.equal(sw.caidoSelected, true);
  assert.equal(fx.getSelected(), p1.caido.projectId);

  const swMissing = await runCommand('switch', 'missing', opts);
  assert.equal(swMissing.ok, false);
  assert.equal(swMissing.error.code, 'UNKNOWN_ENGAGEMENT');

  const cleared = await runCommand('clear-active', undefined, opts);
  assert.equal(cleared.ok, true);
  assert.equal(cleared.previous, 'alpha');
  const listedAfterClear = await runCommand('list', undefined, opts);
  assert.equal(listedAfterClear.active, null);

  const archived = await runCommand('archive', 'beta', opts);
  assert.equal(archived.ok, true);
  assert.equal(archived.clearedActive, false);
  assert.match(archived.archivedTo, /archived-workspaces\/beta-2026-12-09T10-00-00-000Z$/);

  const listedAfterArchive = await runCommand('list', undefined, opts);
  assert.deepEqual(listedAfterArchive.engagements.map((e) => e.engagement), ['alpha']);
  assert.equal(listedAfterArchive.archived.length, 1);

  await runCommand('switch', 'alpha', opts);
  const archivedActive = await runCommand('archive', 'alpha', opts);
  assert.equal(archivedActive.ok, true);
  assert.equal(archivedActive.clearedActive, true);
  const finalList = await runCommand('list', undefined, opts);
  assert.equal(finalList.active, null);
  assert.equal(finalList.engagements.length, 0);
});

test('ui-server serves static assets, overview, actions, and enforces security boundaries', async (t) => {
  const fx = await makeTempRoot(t);
  const calls = [];
  const server = createUiServer({
    root: fx.root,
    runEngagement: async (args) => {
      calls.push(args);
      return runCommand(args[0], args[1], { root: fx.root, createClient: fx.createClient });
    },
    readCases: async () => ({
      ok: true,
      items: [{
        id: 'rigcase-1nb',
        question: 'Does scope filter work?',
        engagement: 'alpha',
        reviewState: 'awaiting_review',
        savedAt: '2026-12-09T00:00:00.000Z',
        requestIds: ['5'],
        steps: ['Check history'],
        column: 'reviewed',
        review: { method: 'capture-corpus-audit/1', result: 'ok' },
      }],
    }),
    readServices: async () => ({
      units: [{ name: 'rig-caido', status: 'active' }],
      caidoAuthReady: true,
      jxscout: { state: 'matched', message: 'ok' },
    }),
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  // Static files + security headers
  const htmlRes = await fetch(`${base}/`);
  assert.equal(htmlRes.status, 200);
  assert.match(htmlRes.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(htmlRes.headers.get('x-content-type-options'), 'nosniff');
  assert.match(await htmlRes.text(), /RIG Control Plane/);

  // Path traversal blocked
  const trav = await fetch(`${base}/../core.mjs`);
  assert.equal(trav.status, 404);

  // Prepare + overview
  const prep = await fetch(`${base}/api/engagements/prepare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ engagement: 'alpha' }),
  });
  assert.equal(prep.status, 200);
  assert.equal((await prep.json()).ok, true);

  const ov = await (await fetch(`${base}/api/overview`)).json();
  assert.equal(ov.ok, true);
  assert.equal(ov.engagements.active, 'alpha');
  assert.equal(ov.cases.items.length, 1);
  assert.equal(ov.methods.length, 1);
  assert.equal(ov.methods[0].name, 'sample-v1.txt');
  assert.equal(ov.methods[0].sha256.length, 64);

  // Case lookup + invalid ID rejection
  const cOk = await fetch(`${base}/api/cases/rigcase-1nb`);
  assert.equal(cOk.status, 200);
  const cBad = await fetch(`${base}/api/cases/not-a-case`);
  assert.equal(cBad.status, 400);

  // Cross-origin POST rejected
  const csrf = await fetch(`${base}/api/engagements/clear-active`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: '{}',
  });
  assert.equal(csrf.status, 403);

  // Wrong Content-Type rejected
  const ct = await fetch(`${base}/api/engagements/clear-active`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: '{}',
  });
  assert.equal(ct.status, 415);

  // Archive active engagement
  const arch = await fetch(`${base}/api/engagements/archive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ engagement: 'alpha' }),
  });
  assert.equal(arch.status, 200);
  assert.equal((await arch.json()).clearedActive, true);
});

test('set_scope updates Caido scope and UI GET/POST /api/engagements/scope round-trips', async (t) => {
  const fx = await makeTempRoot(t);
  const server = createUiServer({
    root: fx.root,
    runEngagement: async (args, extraEnv = {}) => {
      const scope = extraEnv.RIG_SCOPE_JSON ? JSON.parse(extraEnv.RIG_SCOPE_JSON) : undefined;
      return runCommand(args[0], args[1], { root: fx.root, createClient: fx.createClient, scope });
    },
    readCases: async () => ({ ok: true, items: [] }),
    readServices: async () => ({ units: [], caidoAuthReady: true, jxscout: { state: 'matched', message: 'ok' } }),
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  await fetch(`${base}/api/engagements/prepare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ engagement: 'gamma' }),
  });

  const post = await fetch(`${base}/api/engagements/scope`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      engagement: 'gamma',
      allowlist: ['*.gamma.test', 'api.gamma.test', '*.gamma.test'],
      denylist: ['assets.gamma.test'],
    }),
  });
  assert.equal(post.status, 200);
  const saved = await post.json();
  assert.equal(saved.ok, true);
  assert.equal(saved.state, 'scope_reviewed');
  assert.deepEqual(saved.scope.allowlist, ['*.gamma.test', 'api.gamma.test']);
  assert.deepEqual(saved.scope.denylist, ['assets.gamma.test']);

  const get = await fetch(`${base}/api/engagements/scope?engagement=gamma`);
  assert.equal(get.status, 200);
  const live = await get.json();
  assert.deepEqual(live.scope.allowlist, ['*.gamma.test', 'api.gamma.test']);
  assert.deepEqual(live.scope.denylist, ['assets.gamma.test']);

  // Rejects invalid pattern with whitespace
  const bad = await fetch(`${base}/api/engagements/scope`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ engagement: 'gamma', allowlist: ['bad host'], denylist: [] }),
  });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, 'INVALID_SCOPE');
});

test('syncJxscoutCollection initializes settings, writes env, and restarts user unit when system unit is inactive', async (t) => {
  const fx = await makeTempRoot(t);
  const ws = path.join(fx.root, 'workspaces', 'delta');
  await fs.mkdir(ws, { recursive: true });
  const calls = [];
  const caido = { instanceUrl: 'http://127.0.0.1:8081', projectId: 'p-delta', scopeId: 's-delta' };
  const res1 = await syncJxscoutCollection(fx.root, 'delta', ws, {
    caido,
    runSystemctl: async (args) => {
      calls.push(args);
      if (args[0] === '--system') return { ok: true, stdout: 'active' };
      return { ok: true, stdout: '' };
    },
  });
  assert.equal(res1.ok, true);
  assert.equal(res1.switched, false);
  assert.equal(res1.reason, 'system_unit_active');
  const envText = await fs.readFile(path.join(fx.root, 'state', 'jxscout-active.env'), 'utf8');
  assert.match(envText, /JXSCOUT_PROJECT=delta/);
  const settingsText = await fs.readFile(path.join(ws, 'jxscout', '.jxscout-pro', 'settings.jsonc'), 'utf8');
  assert.match(settingsText, /"in_scope"/);
  const collectionPath = path.join(ws, 'collection.json');
  const collection = JSON.parse(await fs.readFile(collectionPath, 'utf8'));
  assert.equal(collection.engagement, 'delta');
  assert.equal(collection.caido.projectId, 'p-delta');
  assert.equal(collection.caido.reviewedScopeId, 's-delta');
  assert.equal(collection.jxscout.projectName, 'delta');
  const binding = await selectedCollectionBinding({ engagement: 'delta', workspace: ws, ...caido });
  assert.equal(binding?.projectName, 'delta');
  assert.equal(binding?.service, 'rig-jxscout.service');
  const originalCreatedAt = collection.createdAt;

  const res2 = await syncJxscoutCollection(fx.root, 'delta', ws, {
    caido,
    runSystemctl: async (args) => {
      if (args[0] === '--system') return { ok: false, stdout: 'inactive' };
      return { ok: true, stdout: '' };
    },
  });
  assert.equal(res2.ok, true);
  assert.equal(res2.switched, true);
  assert.equal(res2.reason, 'user_unit_restarted');
  const after = JSON.parse(await fs.readFile(collectionPath, 'utf8'));
  assert.equal(after.createdAt, originalCreatedAt);
});

// A stand-in for the tmux and systemd-run commands, so no real shell is started.
function fakeTmux() {
  const sessions = new Map();
  let nextId = 1;
  const add = (name) => sessions.set(name, { id: `$${nextId++}`, created: 1765000000 + sessions.size, attached: 0 });
  const find = (target) => (target.startsWith('$')
    ? [...sessions.values()].find((s) => s.id === target)
    : sessions.get(target.replace(/^=/, '').replace(/:$/, '')));
  const ok = (stdout = '') => ({ code: 0, stdout, stderr: '' });
  const run = async (command, args) => {
    if (command === 'systemd-run') {
      add(args[args.indexOf('-s') + 1]);
      return ok();
    }
    const verb = args[0];
    const target = args[args.indexOf('-t') + 1] ?? '';
    if (verb === 'list-sessions') {
      if (!sessions.size) return { code: 1, stdout: '', stderr: 'no server running on /tmp/tmux-1001/default' };
      return ok([...sessions].map(([n, s]) => `${n}\t${s.created}\t${s.attached}`).join('\n') + '\n');
    }
    if (verb === 'has-session') return find(target) ? ok() : { code: 1, stdout: '', stderr: "can't find session" };
    if (verb === 'display-message') return find(target) ? ok(`${find(target).id}\n`) : { code: 1, stdout: '', stderr: "can't find session" };
    if (verb === 'rename-session') {
      const name = target.replace(/^=/, '');
      sessions.set(args.at(-1), sessions.get(name));
      sessions.delete(name);
      return ok();
    }
    if (verb === 'kill-session') {
      return sessions.delete(target.replace(/^=/, '')) ? ok() : { code: 1, stdout: '', stderr: "can't find session" };
    }
    return { code: 1, stdout: '', stderr: 'unexpected command' };
  };
  return { sessions, add, run, tmux: createTmux({ run }) };
}

async function listen(t, options) {
  const server = createUiServer({
    readCases: async () => ({ ok: true, items: [] }),
    readServices: async () => ({ units: [], caidoAuthReady: true, jxscout: { state: 'matched', message: 'ok' } }),
    ...options,
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `127.0.0.1:${server.address().port}`;
}

test('terminal shells: default names, chosen names, renames, terminations, and refused names', async (t) => {
  const { tmux } = fakeTmux();
  const host = await listen(t, { tmux });
  const post = async (pathname, body) => {
    const res = await fetch(`http://${host}${pathname}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: `http://${host}` },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const names = async () => (await (await fetch(`http://${host}/api/terminal/sessions`)).json()).sessions.map((s) => s.name);

  assert.deepEqual(await names(), []);
  assert.equal((await post('/api/terminal/sessions', { name: '' })).body.session.name, 'shell-1');
  assert.equal((await post('/api/terminal/sessions', {})).body.session.name, 'shell-2');
  assert.equal((await post('/api/terminal/sessions', { name: 'recon' })).body.session.name, 'recon');
  assert.equal((await post('/api/terminal/sessions', { name: 'recon' })).status, 409);
  assert.equal((await post('/api/terminal/sessions', { name: 'bad.name' })).status, 400);

  assert.equal((await post('/api/terminal/sessions/rename', { name: 'shell-1', newName: 'work' })).body.session.name, 'work');
  assert.equal((await post('/api/terminal/sessions/rename', { name: 'work', newName: 'recon' })).status, 409);
  assert.equal((await post('/api/terminal/sessions/rename', { name: 'missing', newName: 'x' })).status, 404);
  // After a rename, the next unnamed shell reuses the free default name.
  assert.equal((await post('/api/terminal/sessions', {})).body.session.name, 'shell-1');
  assert.deepEqual((await names()).sort(), ['recon', 'shell-1', 'shell-2', 'work']);

  // Terminating ends only the named shell, and only from the dashboard page.
  const foreign = await fetch(`http://${host}/api/terminal/sessions/terminate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://evil.example' },
    body: JSON.stringify({ name: 'recon' }),
  });
  assert.equal(foreign.status, 403);
  assert.equal((await post('/api/terminal/sessions/terminate', { name: 'recon' })).body.terminated, 'recon');
  assert.equal((await post('/api/terminal/sessions/terminate', { name: 'recon' })).status, 404);
  assert.equal((await post('/api/terminal/sessions/terminate', { name: 'bad.name' })).status, 400);
  assert.deepEqual((await names()).sort(), ['shell-1', 'shell-2', 'work']);
});

test('terminal connection: only the dashboard page can open a shell, and frames reach it', async (t) => {
  const { sessions, add, run, tmux } = fakeTmux();
  add('work');
  add('other');
  const shells = [];
  const spawnShell = ({ id }) => {
    const shell = { id, written: [], resized: [], dataListeners: [], closeListeners: [], closed: false };
    shells.push(shell);
    return {
      write: (data) => shell.written.push(data),
      resize: (cols, rows) => shell.resized.push([cols, rows]),
      onData: (fn) => shell.dataListeners.push(fn),
      onClose: (fn) => shell.closeListeners.push(fn),
      close: () => { shell.closed = true; },
    };
  };
  const host = await listen(t, { tmux, spawnShell });
  const until = (fn) => new Promise((resolve) => {
    const check = () => { const value = fn(); if (value) resolve(value); else setTimeout(check, 5); };
    check();
  });
  const open = (name) => {
    const ws = new WebSocket(`ws://${host}/api/terminal/ws?session=${name}&cols=90&rows=30`, { origin: `http://${host}` });
    const frames = [];
    ws.on('message', (data) => frames.push(JSON.parse(String(data))));
    return { ws, next: (type) => until(() => frames.find((f) => f.type === type)) };
  };

  const refused = await new Promise((resolve) => {
    const ws = new WebSocket(`ws://${host}/api/terminal/ws?session=work`, { origin: 'https://target.example' });
    ws.on('unexpected-response', (req, res) => { req.destroy(); resolve(res.statusCode); });
    ws.on('error', () => {});
    ws.on('open', () => resolve('opened'));
  });
  assert.equal(refused, 403);

  const work = open('work');
  assert.equal((await work.next('ready')).name, 'work');
  const shell = shells[0];
  assert.equal(shell.id, sessions.get('work').id);

  work.ws.send(JSON.stringify({ type: 'input', data: 'echo hi\r' }));
  work.ws.send(JSON.stringify({ type: 'resize', cols: 120, rows: 40 }));
  await until(() => shell.written.length && shell.resized.length);
  assert.deepEqual(shell.written, ['echo hi\r']);
  assert.deepEqual(shell.resized, [[120, 40]]);
  for (const fn of shell.dataListeners) fn('hi\r\n');
  assert.equal((await work.next('output')).data, 'hi\r\n');

  // Typing exit ends the shell: tmux no longer has the session and the page is told why.
  sessions.delete('work');
  for (const fn of shell.closeListeners) fn();
  assert.equal((await work.next('closed')).reason, 'shell_exited');
  assert.equal(shell.closed, true);

  // A shell renamed while open is still recognised as running when its tab detaches.
  const other = open('other');
  await other.next('ready');
  await run('tmux', ['rename-session', '-t', '=other', 'renamed']);
  for (const fn of shells[1].closeListeners) fn();
  assert.equal((await other.next('closed')).reason, 'detached');
});
