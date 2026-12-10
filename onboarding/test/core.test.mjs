import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { runCommand, INSTANCE_URL } from '../core.mjs';

const execFileAsync = promisify(execFile);
const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));

async function fixture(t, { authenticated = true } = {}) {
  const root = await fs.mkdtemp(path.join(path.dirname(cli), '.test-tmp-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  if (authenticated) {
    await fs.mkdir(path.join(root, 'config'), { recursive: true });
    await fs.writeFile(path.join(root, 'config', 'caido-sdk-token.json'), JSON.stringify({ accessToken: 'fake-test-token' }), { mode: 0o600 });
  }
  const projects = [];
  const scopes = new Map();
  const calls = [];
  let selected;
  let failScopeCreate = false;
  const native = {
    async connect() { calls.push(['connect']); },
    user: { async viewer() { return { kind: 'CloudUser', id: 'test-user' }; } },
    project: {
      async list() { calls.push(['project.list']); return projects.map((p) => ({ ...p })); },
      async create(input) {
        calls.push(['project.create', input]);
        const project = { id: `p${projects.length + 1}`, name: input.name, temporary: input.temporary, status: 'READY', readOnly: false };
        projects.push(project);
        scopes.set(project.id, []);
        return { ...project };
      },
      async select(id) { calls.push(['project.select', id]); selected = id; return { ...projects.find((p) => p.id === id) }; },
    },
    scope: {
      async list() { calls.push(['scope.list', selected]); return scopes.get(selected).map((s) => ({ ...s })); },
      async get(id) { calls.push(['scope.get', selected, id]); return scopes.get(selected)?.find((s) => s.id === id); },
      async create(input) {
        calls.push(['scope.create', input]);
        if (failScopeCreate) throw new Error('Simulated failure must not leak fake-test-token');
        const scope = { id: `s${scopes.get(selected).length + 1}`, ...input, indexed: true };
        scopes.get(selected).push(scope);
        return scope;
      },
      async update() { assert.fail('Onboarding must never update existing scope'); },
      async delete() { assert.fail('Onboarding must never delete scope'); },
    },
  };
  let createClientCalls = 0;
  const run = (command, slug) => runCommand(command, slug, { root, createClient: async () => { createClientCalls += 1; return native; } });
  const metadata = () => fs.readFile(path.join(root, 'workspaces', 'clever', 'engagement.json'), 'utf8').then(JSON.parse);
  return { root, projects, scopes, calls, run, metadata, native, createClientCalls: () => createClientCalls, failScopeCreate: (value) => { failScopeCreate = value; } };
}

test('workspace exists before missing auth; no SDK client or native objects are created', async (t) => {
  const f = await fixture(t, { authenticated: false });
  const result = await f.run('prepare', 'clever');
  assert.equal(result.ok, false);
  assert.equal(result.state, 'needs_auth');
  assert.match(result.message, /rig-engagement login/);
  const saved = await f.metadata();
  assert.equal(saved.caido.instanceUrl, INSTANCE_URL);
  assert.equal(saved.caido.projectId, null);
  assert.equal(saved.caido.scopeId, null);
  assert.equal(saved.state, 'needs_auth');
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(f.root, 'state', 'active-engagement.json'), 'utf8')), { engagement: 'clever' });
  assert.equal(f.createClientCalls(), 0);
});

test('prepare is idempotent and preserves existing populated scope after reopen', async (t) => {
  const f = await fixture(t);
  const first = await f.run('prepare', 'clever');
  assert.equal(first.ok, true);
  assert.equal(first.state, 'awaiting_scope');
  assert.deepEqual(f.calls.find(([name]) => name === 'project.create')[1], { name: 'clever', temporary: false });
  assert.deepEqual(f.calls.find(([name]) => name === 'scope.create')[1], { name: 'clever', allowlist: [], denylist: [] });
  const scope = f.scopes.get(first.caido.projectId)[0];
  scope.allowlist.push('*.example.test');
  scope.denylist.push('excluded.example.test');
  const second = await f.run('prepare', 'clever');
  assert.equal(second.ok, true);
  assert.deepEqual(second.caido, first.caido);
  assert.equal(f.calls.filter(([name]) => name === 'project.create').length, 1);
  assert.equal(f.calls.filter(([name]) => name === 'scope.create').length, 1);
  assert.deepEqual(scope.allowlist, ['*.example.test']);
  assert.deepEqual(scope.denylist, ['excluded.example.test']);
  assert.equal('allowlist' in second.scope, false);
});

test('partial scope failure saves project ID and resumes without a second project', async (t) => {
  const f = await fixture(t);
  f.failScopeCreate(true);
  const failed = await f.run('prepare', 'clever');
  assert.equal(failed.ok, false);
  assert.equal(failed.caido.projectId, 'p1');
  assert.equal((await f.metadata()).caido.projectId, 'p1');
  assert.equal((await f.metadata()).caido.scopeId, null);
  assert.equal(JSON.stringify(failed).includes('fake-test-token'), false);
  f.failScopeCreate(false);
  const resumed = await f.run('prepare', 'clever');
  assert.equal(resumed.ok, true);
  assert.equal(f.projects.length, 1);
  assert.equal(resumed.caido.scopeId, 's1');
});

test('missing bound scope or project never silently recreates an object', async (t) => {
  const f = await fixture(t);
  const prepared = await f.run('prepare', 'clever');
  f.scopes.set(prepared.caido.projectId, []);
  const missingScope = await f.run('prepare', 'clever');
  assert.equal(missingScope.error.code, 'MISSING_BOUND_SCOPE');
  assert.equal(f.calls.filter(([name]) => name === 'scope.create').length, 1);
  assert.equal((await f.metadata()).caido.scopeId, prepared.caido.scopeId);
  f.projects.splice(0);
  const missingProject = await f.run('prepare', 'clever');
  assert.equal(missingProject.error.code, 'MISSING_BOUND_PROJECT');
  assert.equal(f.calls.filter(([name]) => name === 'project.create').length, 1);
});

test('duplicate exact scope names are reported after project ID is safely bound', async (t) => {
  const f = await fixture(t);
  f.projects.push({ id: 'existing', name: 'clever', temporary: false, status: 'READY', readOnly: false });
  f.scopes.set('existing', [
    { id: 'one', name: 'clever', allowlist: ['a.example.test'], denylist: [] },
    { id: 'two', name: 'clever', allowlist: ['b.example.test'], denylist: [] },
  ]);
  const result = await f.run('prepare', 'clever');
  assert.equal(result.error.code, 'AMBIGUOUS_NAME');
  assert.equal((await f.metadata()).caido.projectId, 'existing');
  assert.equal((await f.metadata()).caido.scopeId, null);
  assert.equal(f.calls.some(([name]) => name.endsWith('.create')), false);
});

test('read_scope resolves active engagement and reads live changes without persisting host lists', async (t) => {
  const f = await fixture(t);
  const prepared = await f.run('prepare', 'clever');
  const scope = f.scopes.get(prepared.caido.projectId)[0];
  scope.allowlist = ['*.example.test'];
  scope.denylist = ['admin.example.test'];
  f.projects.push({ id: 'other-project', name: 'other', temporary: false, status: 'READY', readOnly: false });
  f.scopes.set('other-project', []);
  await f.native.project.select('other-project');
  let readback = await f.run('read_scope');
  assert.equal(readback.ok, true);
  assert.equal(readback.state, 'scope_reviewed');
  assert.deepEqual(readback.scope.allowlist, ['*.example.test']);
  assert.deepEqual(readback.scope.denylist, ['admin.example.test']);
  const lastGet = f.calls.map(([name]) => name).lastIndexOf('scope.get');
  assert.equal(f.calls[lastGet - 1][0], 'project.select');
  scope.allowlist = ['new.example.test'];
  readback = await f.run('read_scope');
  assert.deepEqual(readback.scope.allowlist, ['new.example.test']);
  const saved = JSON.stringify(await f.metadata());
  assert.equal(/allowlist|denylist|example\.test/.test(saved), false);
  const callsBeforeStatus = f.createClientCalls();
  const status = await f.run('status');
  assert.equal(status.state, 'scope_reviewed');
  assert.equal(f.createClientCalls(), callsBeforeStatus);
});

test('empty inclusion keeps onboarding paused without claiming traffic is blocked', async (t) => {
  const f = await fixture(t);
  await f.run('prepare', 'clever');
  const result = await f.run('read_scope');
  assert.equal(result.ok, true);
  assert.equal(result.state, 'awaiting_scope');
  assert.match(result.message, /no inclusion patterns/);
  assert.match(result.message, /not a traffic-blocking rule/);
});

test('CLI missing-auth path emits exactly one JSON stdout result and nonzero status', async (t) => {
  const f = await fixture(t, { authenticated: false });
  let failure;
  try {
    await execFileAsync(process.execPath, [cli, 'prepare', 'clever'], { env: { ...process.env, RIG_ROOT: f.root } });
  } catch (error) {
    failure = error;
  }
  assert.ok(failure);
  assert.equal(failure.code, 1);
  assert.equal(failure.stdout.trim().split('\n').length, 1);
  assert.equal(JSON.parse(failure.stdout).state, 'needs_auth');
  assert.equal(failure.stderr, '');
});
