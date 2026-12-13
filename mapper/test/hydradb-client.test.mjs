import test from 'node:test';
import assert from 'node:assert/strict';
import * as http from 'node:http';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  NODE_LABELS,
  EDGE_TYPES,
  buildCreateEdgeCypher,
  buildCreateNodeCypher,
  buildNode,
  cypherLiteral,
  deterministicVertexId,
} from '../app-map-schema.mjs';
import { createHydraDbClient, unpackRows } from '../hydradb-client.mjs';

test('deterministicVertexId produces stable positive safe integers', () => {
  const a = deterministicVertexId('column:ScopeEntry:allow:app.column.com');
  const b = deterministicVertexId('column:ScopeEntry:allow:app.column.com');
  const c = deterministicVertexId('column:ScopeEntry:allow:api.column.com');
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(Number.isSafeInteger(a) && a > 0, true);
  assert.equal(NODE_LABELS.includes('ScopeEntry'), true);
  assert.equal(EDGE_TYPES.includes('EXPANDED_FROM'), true);
});

test('buildNode validates ScopeEntry and enforces hard schema invariants', () => {
  const node = buildNode('ScopeEntry', {
    engagement: 'column',
    key: 'column:ScopeEntry:allow:*.column.com',
    provenance: 'unobserved',
    sourceKind: 'caido_scope',
    sourceRef: 'proj-1:scope-1',
    pattern: '*.column.com',
    list: 'allow',
    kind: 'wildcard',
    status: 'wildcard_unexpanded',
    caidoProjectId: 'proj-1',
    caidoScopeId: 'scope-1',
  });
  assert.equal(node.engagement, 'column');
  assert.equal(node.buildStatus, 'current');
  assert.equal(Number.isSafeInteger(node.id) && node.id > 0, true);

  // Unknown label rejected
  assert.throws(() => buildNode('UnknownThing', {
    engagement: 'column',
    key: 'column:UnknownThing:1',
    provenance: 'observed',
    sourceKind: 'caido_http',
    sourceRef: 'req-1',
  }), /Unknown graph node label/);

  // Forbidden secret keys rejected
  for (const secretKey of ['cookie', 'authorization', 'access_token', 'password', 'session_id']) {
    assert.throws(() => buildNode('Surface', {
      engagement: 'column',
      key: 'column:Surface:https://app.column.com/',
      provenance: 'observed',
      sourceKind: 'caido_http',
      sourceRef: 'req-1',
      [secretKey]: 'should-fail',
    }), /Refusing to store sensitive property/);
  }

  // Non-primitive values rejected (HydraDB v0.5.0 rule)
  assert.throws(() => buildNode('Surface', {
    engagement: 'column',
    key: 'column:Surface:https://app.column.com/',
    provenance: 'observed',
    sourceKind: 'caido_http',
    sourceRef: 'req-1',
    tags: ['a', 'b'],
  }), /primitive rule/);

  // Missing citation rejected
  assert.throws(() => buildNode('Surface', {
    engagement: 'column',
    key: 'column:Surface:https://app.column.com/',
    provenance: 'observed',
    sourceKind: 'caido_http',
    sourceRef: '   ',
  }), /sourceRef/);
});

test('cypherLiteral and builders safely escape strings and format edges', () => {
  assert.equal(cypherLiteral('a"b\\c\nd'), '"a\\"b\\\\c\\nd"');
  const node = buildNode('ScopeEntry', {
    engagement: 'column',
    key: 'column:ScopeEntry:allow:app.column.com',
    provenance: 'unobserved',
    sourceKind: 'caido_scope',
    sourceRef: 'p1:s1',
    pattern: 'app.column.com',
    list: 'allow',
    kind: 'host',
    status: 'unobserved',
  });
  const create = buildCreateNodeCypher('ScopeEntry', node);
  assert.match(create, /^CREATE \(n:ScopeEntry \{.*pattern: "app\.column\.com".*\}\)$/);

  const edge = buildCreateEdgeCypher('ScopeEntry', 10, 'EXPANDED_FROM', 'ScopeEntry', 20, { via: 'subdomain-mapper' });
  assert.equal(
    edge,
    'MATCH (a:ScopeEntry {id: 10}), (b:ScopeEntry {id: 20}) CREATE (a)-[:EXPANDED_FROM {via: "subdomain-mapper"}]->(b)',
  );
});

test('createHydraDbClient sends auth/namespace/cell_id, unpacks rows, and probes /readyz', async (t) => {
  const seen = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyText = Buffer.concat(chunks).toString('utf8');

    if (req.url === '/readyz') {
      res.writeHead(200);
      res.end('ok');
      return;
    }

    seen.push({
      url: req.url,
      auth: req.headers.authorization,
      ns: req.headers['x-graph-namespace'],
      body: JSON.parse(bodyText),
    });

    if (bodyText.includes('BAD_CYPHER')) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { code: 'invalid_request', message: 'bad syntax' } }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      query_id: 'q-1',
      columns: ['pattern', 'status', 'count'],
      rows: [[
        { type: 'string', value: '*.column.com' },
        { type: 'string', value: 'wildcard_unexpanded' },
        { type: 'integer', value: 1 },
      ]],
      read_epoch: 4,
      bookmark: 'sgk:1:test:4',
    }));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rig-hydra-test-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const tokenFile = path.join(dir, 'hydradb-token');
  const fakeToken = 'a'.repeat(64);
  await fs.writeFile(tokenFile, `${fakeToken}\n`, { mode: 0o600 });

  const client = createHydraDbClient({
    endpoint: base,
    adminEndpoint: base,
    indexerAdminEndpoint: base,
    tokenFile,
  });

  const health = await client.ready();
  assert.deepEqual(health, { ok: true, nodeReady: true, indexerReady: true });

  const result = await client.query('MATCH (n:ScopeEntry) RETURN n.pattern AS pattern');
  assert.equal(seen[0].url, '/v1/graphs/default/query');
  assert.equal(seen[0].auth, `Bearer ${fakeToken}`);
  assert.equal(seen[0].ns, 'rig');
  assert.equal(seen[0].body.cell_id, 'cell-0');
  assert.deepEqual(result.records, [{ pattern: '*.column.com', status: 'wildcard_unexpanded', count: 1 }]);
  assert.equal(result.bookmark, 'sgk:1:test:4');

  await assert.rejects(() => client.query('BAD_CYPHER'), /bad syntax/);

  assert.deepEqual(unpackRows(['a'], [[{ type: 'boolean', value: true }]]), [{ a: true }]);
});
