import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createUiServer } from '../ui-server.mjs';
import { readPageObservation } from '../page-observation.mjs';
import { MAX_CAPTURE_BYTES } from '../page-document.mjs';

const binding = { engagement: 'fixture', projectId: 'project-a', scopeId: '1', instanceUrl: 'http://127.0.0.1:8081' };
const bytes = Buffer.from('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<!doctype html><title>Example help page</title><nav><a href="help">Help</a></nav>');
const stamp = Date.parse('2026-12-01T12:22:10Z');
const record = { id: '31', method: 'GET', host: 'site.invalid', port: 443, isTls: true, path: '/docs/', query: '', createdAt: stamp,
  response: { id: '86', statusCode: 200, length: bytes.length, createdAt: stamp } };
function native({ bytes: include }, item = record) {
  const node = item && { ...item, response: item.response && { ...item.response, ...(include && { raw: bytes.toString('base64') }) } };
  return { currentProject: { project: { id: binding.projectId } }, scope: { id: binding.scopeId }, requests: { edges: node ? [{ node }] : [] } };
}
async function read(query, readBinding = async () => binding, id = '31') {
  const result = await readPageObservation('/fixture', 'fixture', { requestId: id }, { readBinding,
    openClient: async () => ({ graphql: { query: async (_, variables) => {
      assert.equal(variables.filter.code, 'row.id.eq:31'); assert.equal(variables.scope, binding.scopeId);
      return query(variables);
    } } }),
  });
  return result.observation;
}

test('opens exactly the chosen document with its native identifiers, never the link', async () => {
  const result = await read(native);
  assert.deepEqual(result.citation, { instanceUrl: binding.instanceUrl, projectId: 'project-a', scopeId: '1', requestId: '31', responseId: '86', httpql: 'row.id.eq:31' });
  assert.equal(result.observedAt, '2026-12-01T12:22:10.000Z'); assert.equal(result.url, 'https://site.invalid/docs/');
  assert.equal(result.title, 'Example help page'); assert.deepEqual(result.links, [{ label: 'Help', url: 'https://site.invalid/docs/help' }]);
});

test('rejects unsafe or ambiguous selection without returning someone else’s document', async () => {
  const fail = () => { throw new Error('should not query Caido'); };
  await assert.rejects(read(fail, undefined, '31 or row.id.ne:0'), {status: 400});
  await assert.rejects(read(fail, async () => ({ ...binding, engagement: 'other' })), {status: 409});
  await assert.rejects(read(v => native(v, null)), {status: 404});
  await assert.rejects(read(v => ({ ...native(v), currentProject: { project: { id: 'other' } } })), {status: 409});
  await assert.rejects(read(v => ({ ...native(v), scope: null })), {status: 409});
  await assert.rejects(read(v => native(v, { ...record, method: 'POST' })), {status: 422});
  await assert.rejects(read(v => native(v, { ...record, response: null })), {status: 409});
  await assert.rejects(read(v => native(v, v.bytes ? { ...record, response: { ...record.response, id: '87' } } : record)), {status: 409});
  let n = 0;
  await assert.rejects(read(native, async () => (++n === 1 ? binding : { ...binding, projectId: 'other' })), {status: 409});
});

test('oversize native records retain their citation, not a fabricated successful inspection', async () => {
  const result = await read(v => { assert.equal(v.bytes, false); return native(v, { ...record, response: { ...record.response, length: MAX_CAPTURE_BYTES + 1 } }); });
  assert.equal(result.citation.requestId, '31'); assert.equal(result.title, null); assert.match(result.note, /limit/);
});

test('dashboard exposes only the explicit same-origin single-document action', async t => {
  const server = createUiServer({ runEngagement: async ([cmd, engagement], env) => {
    assert.equal(cmd, 'page_observation'); assert.equal(engagement, 'fixture');
    return { ok: true, ...await recorded(JSON.parse(env.RIG_PAGE_SELECTION), native) };
  } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const endpoint = `${origin}/api/page-observation`;
  const post = (headers, data) => fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) });
  const payload = { engagement: 'fixture', requestId: '31' };
  assert.equal((await fetch(endpoint)).status, 404);
  assert.equal((await post({}, payload)).status, 403);
  assert.equal((await post({ Origin: 'http://unrelated.invalid' }, payload)).status, 403);
  assert.equal((await post({ Origin: origin }, { url: 'https://site.invalid' })).status, 400);
  const result = await post({ Origin: origin }, payload); assert.equal(result.status, 200);
  assert.equal((await result.json()).observation.citation.responseId, '86');
  const automatic = await post({ Origin: origin }, { engagement: 'fixture' });
  assert.equal(automatic.status, 200);
  assert.equal((await automatic.json()).observation.citation.requestId, '31');
  assert.equal((await post({ Origin: origin }, { engagement: 'fixture', url: 'https://site.invalid' })).status, 400);
});

test('a manual receipt lookup and the refreshing overview can read concurrently, but a project change cannot', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'rig-document-lock-'));
  await mkdir(path.join(root, 'state'));
  const lock = path.join(root, 'state', 'engagement-onboarding.lock');
  const holder = spawn('flock', ['--shared', '--no-fork', lock, 'sh', '-c', 'echo ready; cat >/dev/null'], { stdio: ['pipe', 'pipe', 'ignore'] });
  const ended = once(holder, 'exit');
  function invoke(...args) {
    let stdout;
    try {
      stdout = execFileSync(process.execPath, [fileURLToPath(new URL('../cli.mjs', import.meta.url)), ...args],
        { env: { ...process.env, RIG_ROOT: root }, timeout: 8000, encoding: 'utf8' });
    } catch (e) {
      if (!e.stdout) throw e;
      stdout = e.stdout;
    }
    return JSON.parse(stdout);
  }
  try {
    await once(holder.stdout, 'data');
    assert.equal(invoke('list').state, 'listed');
    assert.match(invoke('page_observation', 'fixture', '4').message, /not the active, bound engagement/);
    assert.equal(invoke('prepare', 'fixture').error.code, 'ONBOARDING_BUSY');
  } finally {
    holder.stdin.end();
    await ended;
    await rm(root, { recursive: true, force: true });
  }
});

function recorded(selection, query, readBinding = async () => binding) {
  return readPageObservation('/fixture', 'fixture', selection, { readBinding, openClient: async () => ({
    graphql: { query: async (_doc, variables) => query(variables) },
  }) });
}

test('the selected visit supplies the citation; a later visit cannot take over the body read', async () => {
  const select = ({ bytes: include, filter, ...rest }) => {
    assert.equal(rest.scope, binding.scopeId);
    assert.equal(rest.limit, 1);
    if (include) assert.equal(filter.code, 'row.id.eq:31');
    else assert.match(filter.code, /req\.header\["user-agent"\]\.regex/);
    return native({ bytes: include });
  };
  const result = await recorded({}, select);
  assert.equal(result.state, 'ready');
  assert.equal(result.observation.citation.requestId, '31'); assert.equal(result.observation.citation.responseId, '86');
  const repeat = await recorded({ knownVersion: result.version }, v => { assert.equal(v.bytes, false); return select(v); });
  assert.deepEqual(repeat, { state: 'unchanged', version: result.version });
});

test('an exact visit token never falls back to another visit or chooses between duplicate captures', async () => {
  const visitId = 'a37c9c27-8001-4bcb-9901-c2b0e0a99f35';
  for (const count of [0, 2]) {
    const lookup = recorded({ visitId }, v => {
      assert.equal(v.bytes, false); assert.equal(v.limit, 2);
      assert.equal(v.filter.code, `req.method.eq:"GET" and req.header["user-agent"].eq:"RIG-PageObservation/${visitId}"`);
      const data = native(v); data.requests.edges = Array.from({ length: count }, () => data.requests.edges[0]); return data;
    });
    if (count === 2) await assert.rejects(lookup, { status: 409 });
    else assert.deepEqual(await lookup, { state: 'empty', observation: null });
  }
  const pending = await recorded({}, v => { assert.equal(v.bytes, false); return native(v, { ...record, response: null }); });
  assert.deepEqual(pending, { state: 'pending', observation: null });
  await assert.rejects(recorded({ source: 'browser', visitId }, () => assert.fail()), { status: 400 });
  await assert.rejects(recorded({ visitId: 'not-a-token' }, () => assert.fail()), { status: 400 });
  await assert.rejects(recorded({}, v => ({ ...native(v), currentProject: { project: { id: 'other' } } })), { status: 409 });
});
