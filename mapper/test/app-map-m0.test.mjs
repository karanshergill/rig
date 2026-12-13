import test from 'node:test';
import assert from 'node:assert/strict';
import { createUiServer } from '../../onboarding/ui-server.mjs';
import { classifyScopePattern, readScopeBaseline, syncScopeBaseline } from '../app-map-m0.mjs';

function makeFakeHydra() {
  const nodes = [];
  const calls = [];
  return {
    nodes,
    calls,
    async query(cypher) {
      calls.push({ op: 'query', cypher });
      const m = /engagement:\s*"([^"]+)"/.exec(cypher);
      const engagement = m ? m[1] : null;
      const records = nodes
        .filter((n) => !engagement || n.engagement === engagement)
        .map((n) => ({ ...n }));
      return { columns: [], rows: [], records, readEpoch: calls.length, bookmark: `b-${calls.length}` };
    },
    async deleteByEngagement(label, engagement) {
      calls.push({ op: 'deleteByEngagement', label, engagement });
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        if (nodes[i].engagement === engagement) nodes.splice(i, 1);
      }
      return { bookmark: `b-${calls.length}` };
    },
    async createNode(label, input) {
      calls.push({ op: 'createNode', label, key: input.key });
      nodes.push({ ...input });
      return { node: input, bookmark: `b-${calls.length}` };
    },
  };
}

test('classifyScopePattern distinguishes host, wildcard, and blocked denylist rules', () => {
  assert.deepEqual(classifyScopePattern('app.example.com', 'allow'), {
    kind: 'host', status: 'unobserved', provenance: 'unobserved',
  });
  assert.deepEqual(classifyScopePattern('*.example.com', 'allow'), {
    kind: 'wildcard', status: 'wildcard_unexpanded', provenance: 'unobserved',
  });
  assert.deepEqual(classifyScopePattern('logout.example.com', 'deny'), {
    kind: 'host', status: 'blocked', provenance: 'unobserved',
  });
  assert.deepEqual(classifyScopePattern('*.cdn.example.com', 'deny'), {
    kind: 'wildcard', status: 'blocked', provenance: 'unobserved',
  });
});

test('M0 pauses at awaiting_scope with zero HydraDB writes when binding is invalid or allowlist is empty', async () => {
  const hydra = makeFakeHydra();

  const invalid = await syncScopeBaseline({
    engagement: 'column',
    hydra,
    readScope: async () => ({ ok: false, state: 'error', message: 'Missing Caido project binding.' }),
  });
  assert.equal(invalid.ok, false);
  assert.equal(invalid.state, 'awaiting_scope');
  assert.equal(invalid.wrote, false);
  assert.equal(invalid.reason, 'invalid_binding');
  assert.equal(hydra.calls.length, 0);

  const empty = await syncScopeBaseline({
    engagement: 'column',
    hydra,
    readScope: async () => ({
      ok: true,
      engagement: 'column',
      caido: { instanceUrl: 'http://127.0.0.1:8081', projectId: 'p1', scopeId: 's1' },
      scope: { id: 's1', name: 'column', allowlist: [], denylist: ['bad.example.com'] },
    }),
  });
  assert.equal(empty.ok, true);
  assert.equal(empty.state, 'awaiting_scope');
  assert.equal(empty.wrote, false);
  assert.equal(empty.reason, 'empty_allowlist');
  assert.equal(hydra.calls.length, 0);
});

test('M0 writes ScopeEntry ledger, produces 04a wildcardHandoff, preserves observed status, and isolates engagements', async () => {
  const hydra = makeFakeHydra();
  // Seed another engagement to prove strict isolation
  hydra.nodes.push({
    id: 999,
    key: 'clever:ScopeEntry:allow:clever.test',
    engagement: 'clever',
    pattern: 'clever.test',
    list: 'allow',
    kind: 'host',
    status: 'unobserved',
    provenance: 'unobserved',
  });

  const first = await syncScopeBaseline({
    engagement: 'column',
    hydra,
    now: () => '2026-12-11T10:00:00.000Z',
    readScope: async () => ({
      ok: true,
      engagement: 'column',
      caido: { instanceUrl: 'http://127.0.0.1:8081', projectId: 'proj-col', scopeId: '1' },
      scope: {
        id: '1',
        name: 'column',
        allowlist: ['app.column.com', '*.column.com', 'app.column.com'],
        denylist: ['status.column.com'],
      },
    }),
  });

  assert.equal(first.ok, true);
  assert.equal(first.state, 'baseline_ready');
  assert.equal(first.wrote, true);
  assert.deepEqual(first.counts, { total: 3, unobserved: 1, observed: 0, wildcardUnexpanded: 1, blocked: 1 });
  assert.deepEqual(first.wildcardHandoff.map((w) => w.pattern), ['*.column.com']);
  assert.deepEqual(first.entries.map((e) => e.pattern), ['app.column.com', '*.column.com', 'status.column.com']);

  // Mark app.column.com as observed, then re-sync with a scope update (drop status.column.com, add api.column.com)
  const appNode = hydra.nodes.find((n) => n.pattern === 'app.column.com');
  appNode.status = 'observed';
  appNode.provenance = 'observed';

  const second = await syncScopeBaseline({
    engagement: 'column',
    hydra,
    now: () => '2026-12-11T11:00:00.000Z',
    readScope: async () => ({
      ok: true,
      engagement: 'column',
      caido: { instanceUrl: 'http://127.0.0.1:8081', projectId: 'proj-col', scopeId: '1' },
      scope: {
        id: '1',
        name: 'column',
        allowlist: ['app.column.com', 'api.column.com', '*.column.com'],
        denylist: [],
      },
    }),
  });

  assert.deepEqual(second.counts, { total: 3, unobserved: 1, observed: 1, wildcardUnexpanded: 1, blocked: 0 });
  const appAfter = second.entries.find((e) => e.pattern === 'app.column.com');
  assert.equal(appAfter.status, 'observed');
  assert.equal(appAfter.firstSeenAt, '2026-12-11T10:00:00.000Z');
  assert.equal(appAfter.lastSeenAt, '2026-12-11T11:00:00.000Z');

  // Other engagement untouched
  assert.equal(hydra.nodes.some((n) => n.engagement === 'clever' && n.pattern === 'clever.test'), true);

  // readScopeBaseline returns sorted view
  const readBack = await readScopeBaseline({ engagement: 'column', hydra });
  assert.deepEqual(readBack.entries.map((e) => e.pattern), ['api.column.com', 'app.column.com', '*.column.com']);
  assert.equal(readBack.wildcardHandoff.length, 1);
});

test('ui-server GET /api/map and POST /api/map/sync-scope enforce loopback origin and return baseline', async (t) => {
  const hydra = makeFakeHydra();
  const fakeScope = {
    ok: true,
    engagement: 'column',
    caido: { instanceUrl: 'http://127.0.0.1:8081', projectId: 'proj-col', scopeId: '1' },
    scope: { id: '1', name: 'column', allowlist: ['app.column.com', '*.column.com'], denylist: ['status.column.com'] },
  };
  const server = createUiServer({
    runEngagement: async () => ({ ok: true, active: 'column', engagements: [{ engagement: 'column', active: true }] }),
    mapStore: {
      ready: async () => ({ ok: true, nodeReady: true, indexerReady: false }),
      readBaseline: (eng) => readScopeBaseline({ engagement: eng, hydra }),
      syncBaseline: (eng) => syncScopeBaseline({ engagement: eng ?? 'column', hydra, readScope: async () => fakeScope }),
    },
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  // Cross-origin sync refused
  const xOrigin = await fetch(`${base}/api/map/sync-scope`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({}),
  });
  assert.equal(xOrigin.status, 403);

  // Same-origin sync writes baseline
  const syncRes = await fetch(`${base}/api/map/sync-scope`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ engagement: 'column' }),
  });
  assert.equal(syncRes.status, 200);
  const syncBody = await syncRes.json();
  assert.equal(syncBody.state, 'baseline_ready');
  assert.equal(syncBody.counts.total, 3);
  assert.equal(syncBody.wildcardHandoff.length, 1);

  // GET /api/map reads back from HydraDB
  const getRes = await fetch(`${base}/api/map`);
  assert.equal(getRes.status, 200);
  const getBody = await getRes.json();
  assert.equal(getBody.engagement, 'column');
  assert.equal(getBody.hydra.nodeReady, true);
  assert.equal(getBody.baseline.counts.total, 3);
  assert.equal(getBody.baseline.wildcardHandoff[0].pattern, '*.column.com');
});
