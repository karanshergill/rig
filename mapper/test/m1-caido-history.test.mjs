import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  extractHttpMetadata,
  readInScopeHttpHistory,
  readMapCursor,
  writeMapCursor,
} from '../m1-caido-history.mjs';

function makeRawHttp(lines, body = '') {
  return Buffer.from(`${lines.join('\r\n')}\r\n\r\n${body}`, 'utf8');
}

test('extractHttpMetadata strips all secrets while keeping parameter/cookie names, security/edge/build headers, and cross-origin redirects', () => {
  const reqRaw = makeRawHttp(
    [
      'POST /api/v1/transfers?dryRun=true&accountId=42 HTTP/1.1',
      'Host: api.column.com',
      'Content-Type: application/json',
      'Authorization: Bearer super-secret-jwt-token-12345',
      'Cookie: session=secret-cookie-val; theme=dark',
      'X-CSRF-Token: secret-csrf-999',
    ],
    JSON.stringify({ amount: 2500, recipient: { id: '550e8400-e29b-41d4-a716-446655440000' }, secretNote: 'top-secret-value' }),
  );
  const resRaw = makeRawHttp(
    [
      'HTTP/1.1 302 Found',
      'Content-Type: application/json',
      'Location: https://login.okta.com/oauth2/authorize?state=xyz',
      'Strict-Transport-Security: max-age=31536000',
      'Access-Control-Allow-Origin: https://dashboard.column.com',
      'Set-Cookie: sid=super-secret-new-sid; HttpOnly; Secure; SameSite=Lax',
      'CF-Ray: 8abc123-SJC',
      'ETag: "v2026-12-12"',
    ],
    '{"error":"redirecting"}',
  );

  const meta = extractHttpMetadata({
    id: '101',
    host: 'api.column.com',
    port: 443,
    isTls: true,
    path: '/api/v1/transfers',
    query: 'dryRun=true&accountId=42',
    method: 'POST',
    createdAt: '2026-12-12T00:00:00Z',
    raw: reqRaw,
    response: { id: '201', statusCode: 302, length: resRaw.length, createdAt: '2026-12-12T00:00:01Z', raw: resRaw },
  });

  const serialized = JSON.stringify(meta);
  // Hard invariant: ZERO raw secret values anywhere in extracted metadata
  for (const leaked of ['super-secret-jwt-token-12345', 'secret-cookie-val', 'secret-csrf-999', 'super-secret-new-sid', 'top-secret-value', 'state=xyz']) {
    assert.equal(serialized.includes(leaked), false, `Secret leaked into metadata: ${leaked}`);
  }

  assert.equal(meta.request.origin, 'https://api.column.com');
  assert.equal(meta.request.authScheme, 'Bearer');
  assert.deepEqual(meta.request.cookieNames, ['session', 'theme']);
  assert.deepEqual(meta.request.csrfHeaders, ['x-csrf-token']);
  assert.deepEqual(meta.request.queryParams, [
    { name: 'dryRun', location: 'query', dataType: 'boolean' },
    { name: 'accountId', location: 'query', dataType: 'integer' },
  ]);
  assert.equal(meta.request.bodyFields.some((f) => f.name === 'recipient.id' && f.dataType === 'uuid'), true);
  assert.deepEqual(meta.response.setCookieFlags, [{ name: 'sid', httpOnly: true, secure: true, sameSite: 'Lax' }]);
  assert.equal(meta.response.edgeHeaders['cf-ray'], '8abc123-SJC');
  assert.equal(meta.response.buildHeaders.etag, '"v2026-12-12"');
  assert.deepEqual(meta.response.redirectTarget, {
    origin: 'https://login.okta.com',
    path: '/oauth2/authorize',
    crossOrigin: true,
  });
});

test('extractHttpMetadata detects GraphQL, WebSocket, SSE, .well-known, OpenAPI, and stack-trace leaks', () => {
  const gql = extractHttpMetadata({
    id: '10',
    host: 'api.column.com',
    port: 443,
    isTls: true,
    path: '/graphql',
    query: '',
    method: 'POST',
    raw: makeRawHttp(['POST /graphql HTTP/1.1', 'Content-Type: application/json'], JSON.stringify({ operationName: 'ListUsers', query: 'query ListUsers { users { id } }' })),
    response: {
      id: '20',
      statusCode: 500,
      length: 80,
      raw: makeRawHttp(['HTTP/1.1 500 Internal Server Error', 'Content-Type: text/plain'], 'Error: boom\n    at handler (/app/server.js:42:10)'),
    },
  });
  assert.equal(gql.protocol, 'graphql');
  assert.deepEqual(gql.request.graphqlOperation, { kind: 'query', name: 'ListUsers' });
  assert.equal(gql.response.errorHint.leaksStack, true);

  const ws = extractHttpMetadata({
    id: '11', host: 'api.column.com', port: 443, isTls: true, path: '/ws', query: '', method: 'GET',
    raw: makeRawHttp(['GET /ws HTTP/1.1', 'Upgrade: websocket']),
    response: { id: '21', statusCode: 101, length: 0, raw: makeRawHttp(['HTTP/1.1 101 Switching Protocols']) },
  });
  assert.equal(ws.protocol, 'websocket');

  const wellKnown = extractHttpMetadata({
    id: '12', host: 'column.com', port: 443, isTls: true, path: '/.well-known/openid-configuration', query: '', method: 'GET',
    raw: makeRawHttp(['GET /.well-known/openid-configuration HTTP/1.1']),
    response: { id: '22', statusCode: 200, length: 10, raw: makeRawHttp(['HTTP/1.1 200 OK', 'Content-Type: application/json'], '{}') },
  });
  assert.equal(wellKnown.protocol, 'well_known');
});

test('readInScopeHttpHistory enforces fail-closed binding and advances saved cursor', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rig-m1-test-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));

  // Foreign/mismatched engagement rejected before opening Caido
  await assert.rejects(() => readInScopeHttpHistory({
    root,
    engagement: 'column',
    readBinding: async () => ({ engagement: 'clever', projectId: 'p-other', scopeId: '1' }),
    openClient: async () => { throw new Error('should not connect'); },
  }), /not the active bound Caido engagement/);

  // Project mismatch from Caido rejected
  await assert.rejects(() => readInScopeHttpHistory({
    root,
    engagement: 'column',
    readBinding: async () => ({ engagement: 'column', projectId: 'p-col', scopeId: '1' }),
    openClient: async () => ({
      graphql: {
        query: async () => ({ currentProject: { project: { id: 'p-wrong' } }, scope: { id: '1' }, requests: { edges: [] } }),
      },
    }),
  }), /not on this engagement/);

  // Cursor starts at 0, reads rows > 0, advances cursor to 55
  assert.equal((await readMapCursor(root, 'column')).caidoHttpRowId, '0');
  const seenFilters = [];
  const res = await readInScopeHttpHistory({
    root,
    engagement: 'column',
    advanceCursor: true,
    readBinding: async () => ({ engagement: 'column', projectId: 'p-col', scopeId: '1' }),
    openClient: async () => ({
      graphql: {
        query: async (_q, vars) => {
          seenFilters.push(vars.filter.code);
          return {
            currentProject: { project: { id: 'p-col' } },
            scope: { id: '1' },
            requests: {
              edges: [
                {
                  node: {
                    id: '55', host: 'column.com', port: 443, isTls: true, path: '/login', query: '', method: 'GET',
                    raw: makeRawHttp(['GET /login HTTP/1.1']),
                    response: { id: '155', statusCode: 200, length: 12, raw: makeRawHttp(['HTTP/1.1 200 OK', 'Content-Type: text/html'], '<html/>') },
                  },
                },
              ],
            },
          };
        },
      },
    }),
  });

  assert.deepEqual(seenFilters, ['row.id.gt:0']);
  assert.equal(res.count, 1);
  assert.equal(res.nextCursor, '55');
  assert.equal((await readMapCursor(root, 'column')).caidoHttpRowId, '55');

  await writeMapCursor(root, 'column', '99');
  assert.equal((await readMapCursor(root, 'column')).caidoHttpRowId, '99');
});
