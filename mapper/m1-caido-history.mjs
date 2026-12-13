import * as fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
const { parse } = createRequire(new URL('../onboarding/package.json', import.meta.url))('graphql');
import { CaseError, getCaseProject } from '../onboarding/case-project.mjs';
import { cacheIsUsable, DEFAULT_ROOT, INSTANCE_URL, pathsFor } from '../onboarding/core.mjs';
import { createNativeClient } from '../onboarding/native.mjs';
import { assertValidEngagement } from './app-map-schema.mjs';

const HTTP_HISTORY_QUERY = parse(`query RigM1HttpHistory($scope: ID!, $filter: HTTPQLInput!, $limit: Int!) {
  currentProject { project { id } }
  scope(id: $scope) { id }
  requests(first: $limit, scopeId: $scope, filter: $filter, order: {by: ID, ordering: ASC}) {
    edges {
      node {
        id host port isTls path query method createdAt raw
        response { id statusCode length createdAt raw }
      }
    }
  }
}`);

const MAX_HEADER_BYTES = 32 * 1024;
const MAX_BODY_SNIFF_BYTES = 64 * 1024;

const SAFE_REQ_VALUE_HEADERS = new Set([
  'content-type',
  'accept',
  'upgrade',
  'origin',
  'sec-fetch-dest',
  'sec-fetch-mode',
  'x-requested-with',
]);

const SECURITY_RES_HEADERS = new Set([
  'content-security-policy',
  'strict-transport-security',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'access-control-allow-origin',
  'access-control-allow-credentials',
  'access-control-allow-methods',
  'access-control-allow-headers',
]);

const EDGE_RES_HEADERS = new Set([
  'server',
  'via',
  'cf-ray',
  'x-amz-cf-id',
  'x-vercel-id',
  'x-served-by',
  'x-cache',
  'x-powered-by',
]);

const BUILD_RES_HEADERS = new Set([
  'etag',
  'x-build-id',
  'x-version',
  'x-app-version',
]);

const CSRF_HEADER_RE = /^x-(?:csrf|xsrf)-token$/i;
const STACK_LEAK_RE = /(?:Traceback \(most recent call last\)|at [A-Za-z0-9_$.]+ \([^)]+:\d+:\d+\)|Fatal error:.*on line \d+|Exception in thread|System\.[A-Za-z]+Exception|SQLSTATE\[)/;

export class HistoryError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function toBuffer(raw) {
  if (!raw) return null;
  if (Buffer.isBuffer(raw)) return raw;
  if (raw instanceof Uint8Array) return Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);
  if (typeof raw === 'string') return Buffer.from(raw, 'base64');
  return null;
}

function splitHttpMessage(raw) {
  const buf = toBuffer(raw);
  if (!buf || buf.length === 0) return { startLine: '', headers: new Map(), setCookies: [], body: Buffer.alloc(0) };
  const headSlice = buf.subarray(0, Math.min(buf.length, MAX_HEADER_BYTES)).toString('latin1');
  const sep = /\r?\n\r?\n/.exec(headSlice);
  const headText = sep ? headSlice.slice(0, sep.index) : headSlice;
  const bodyOffset = sep ? sep.index + sep[0].length : buf.length;
  const lines = headText.split(/\r?\n/);
  const startLine = lines.shift() ?? '';
  const headers = new Map();
  const setCookies = [];
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const name = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (!name) continue;
    if (name === 'set-cookie') {
      setCookies.push(value);
    } else if (!headers.has(name)) {
      headers.set(name, value);
    }
  }
  const body = buf.subarray(bodyOffset, Math.min(buf.length, bodyOffset + MAX_BODY_SNIFF_BYTES));
  return { startLine, headers, setCookies, body };
}

function inferPrimitiveType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  if (typeof value === 'object') return 'object';
  const s = String(value).trim();
  if (s === 'true' || s === 'false') return 'boolean';
  if (/^-?\d+$/.test(s)) return 'integer';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s)) return 'uuid';
  return 'string';
}

function flattenJsonFieldShapes(obj, prefix = '', out = [], limit = 64) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || out.length >= limit) return out;
  for (const [key, value] of Object.entries(obj)) {
    if (out.length >= limit) break;
    const fieldName = prefix ? `${prefix}.${key}` : key;
    const dataType = inferPrimitiveType(value);
    out.push({ name: fieldName, location: 'body', dataType });
    if (dataType === 'object' && prefix.split('.').length < 3) {
      flattenJsonFieldShapes(value, fieldName, out, limit);
    }
  }
  return out;
}

function parseCookieNames(cookieHeader) {
  if (!cookieHeader) return [];
  const names = new Set();
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    const name = (eq > 0 ? part.slice(0, eq) : part).trim();
    if (name) names.add(name);
  }
  return [...names].sort();
}

function parseSetCookieFlags(setCookieList) {
  return setCookieList.map((raw) => {
    const parts = raw.split(';').map((p) => p.trim()).filter(Boolean);
    const first = parts.shift() ?? '';
    const eq = first.indexOf('=');
    const name = (eq > 0 ? first.slice(0, eq) : first).trim();
    let httpOnly = false;
    let secure = false;
    let sameSite = '';
    for (const attr of parts) {
      const lower = attr.toLowerCase();
      if (lower === 'httponly') httpOnly = true;
      else if (lower === 'secure') secure = true;
      else if (lower.startsWith('samesite=')) sameSite = attr.slice(9).trim();
    }
    return { name, httpOnly, secure, sameSite };
  }).filter((c) => c.name);
}

function formatOrigin(isTls, host, port) {
  const scheme = isTls ? 'https' : 'http';
  const defaultPort = isTls ? 443 : 80;
  const bracketed = host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
  return port && Number(port) !== defaultPort ? `${scheme}://${bracketed}:${port}` : `${scheme}://${bracketed}`;
}

export function detectProtocol(reqMeta, resMeta) {
  const pathLower = (reqMeta.path ?? '').toLowerCase();
  const reqCt = (reqMeta.contentType ?? '').toLowerCase();
  const resCt = (resMeta.contentType ?? '').toLowerCase();

  if (reqMeta.upgrade?.toLowerCase() === 'websocket' || resMeta.statusCode === 101) return 'websocket';
  if (resCt.includes('text/event-stream')) return 'sse';
  if (reqCt.includes('application/grpc-web')) return 'grpc-web';
  if (pathLower.includes('/graphql') || reqMeta.graphqlOperation) return 'graphql';
  if (pathLower.startsWith('/.well-known/') || pathLower === '/robots.txt' || pathLower === '/sitemap.xml') return 'well_known';
  if (pathLower.includes('openapi') || pathLower.includes('swagger') || pathLower.endsWith('/api-docs')) return 'openapi';
  if (pathLower.includes('saml') || reqMeta.queryParams.some((p) => p.name === 'SAMLRequest' || p.name === 'SAMLResponse')) return 'saml';
  return 'http';
}

export function extractHttpMetadata(node) {
  const origin = formatOrigin(Boolean(node.isTls), String(node.host ?? ''), Number(node.port ?? (node.isTls ? 443 : 80)));
  const rawPath = typeof node.path === 'string' && node.path ? node.path : '/';
  const rawQuery = typeof node.query === 'string' ? node.query : '';

  const reqMsg = splitHttpMessage(node.raw);
  const resMsg = splitHttpMessage(node.response?.raw);

  // Query param names + inferred types only (never raw values)
  const queryParams = [];
  const seenQuery = new Set();
  if (rawQuery) {
    const sp = new URLSearchParams(rawQuery.startsWith('?') ? rawQuery.slice(1) : rawQuery);
    for (const [name, value] of sp.entries()) {
      if (!name || seenQuery.has(name)) continue;
      seenQuery.add(name);
      queryParams.push({ name, location: 'query', dataType: inferPrimitiveType(value) });
    }
  }

  // Request headers: names + safe non-secret values only
  const requestHeaderNames = [...reqMsg.headers.keys()].sort();
  const safeReqHeaders = {};
  for (const [k, v] of reqMsg.headers.entries()) {
    if (SAFE_REQ_VALUE_HEADERS.has(k)) safeReqHeaders[k] = v;
  }
  const cookieNames = parseCookieNames(reqMsg.headers.get('cookie'));
  const authHeader = reqMsg.headers.get('authorization');
  const authScheme = authHeader ? authHeader.split(/\s+/)[0] : '';
  const csrfHeaders = requestHeaderNames.filter((h) => CSRF_HEADER_RE.test(h));

  // Body field shapes (names + types only, zero raw values)
  const reqContentType = (safeReqHeaders['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  let bodyFields = [];
  let graphqlOperation = null;
  if (reqMsg.body.length > 0) {
    const bodyText = reqMsg.body.toString('utf8');
    if (reqContentType.includes('json')) {
      try {
        const parsed = JSON.parse(bodyText);
        bodyFields = flattenJsonFieldShapes(parsed);
        if (parsed && typeof parsed === 'object' && typeof parsed.query === 'string') {
          const opMatch = /^\s*(query|mutation|subscription)\b(?:\s+([A-Za-z_][A-Za-z0-9_]*))?/i.exec(parsed.query);
          graphqlOperation = {
            kind: opMatch ? opMatch[1].toLowerCase() : 'query',
            name: typeof parsed.operationName === 'string' && parsed.operationName.trim()
              ? parsed.operationName.trim()
              : (opMatch?.[2] ?? ''),
          };
        }
      } catch {
        // Non-JSON or truncated body: skip body fields safely
      }
    } else if (reqContentType === 'application/x-www-form-urlencoded') {
      const sp = new URLSearchParams(bodyText);
      const seenBody = new Set();
      for (const [name, value] of sp.entries()) {
        if (!name || seenBody.has(name)) continue;
        seenBody.add(name);
        bodyFields.push({ name, location: 'body', dataType: inferPrimitiveType(value) });
      }
    }
  }

  // Response headers: security, edge, build, redirect, set-cookie flags (never values)
  const statusCode = Number(node.response?.statusCode ?? 0);
  const resContentType = (resMsg.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  const securityHeaders = {};
  const edgeHeaders = {};
  const buildHeaders = {};
  for (const [k, v] of resMsg.headers.entries()) {
    if (SECURITY_RES_HEADERS.has(k)) securityHeaders[k] = v;
    if (EDGE_RES_HEADERS.has(k)) edgeHeaders[k] = v;
    if (BUILD_RES_HEADERS.has(k)) buildHeaders[k] = v;
  }
  const setCookieFlags = parseSetCookieFlags(resMsg.setCookies);

  let redirectTarget = null;
  const location = resMsg.headers.get('location');
  if (location) {
    try {
      const parsedLoc = new URL(location, `${origin}${rawPath}`);
      redirectTarget = {
        origin: parsedLoc.origin,
        path: parsedLoc.pathname,
        crossOrigin: parsedLoc.origin !== origin,
      };
    } catch {
      redirectTarget = null;
    }
  }

  let errorHint = null;
  if (statusCode >= 400) {
    const resText = resMsg.body.length > 0 ? resMsg.body.subarray(0, 4096).toString('utf8') : '';
    errorHint = {
      httpStatus: statusCode,
      leaksStack: STACK_LEAK_RE.test(resText),
    };
  }

  const reqMeta = {
    method: String(node.method ?? 'GET').toUpperCase(),
    origin,
    host: String(node.host ?? ''),
    path: rawPath,
    contentType: reqContentType,
    upgrade: safeReqHeaders.upgrade ?? '',
    requestOriginHeader: safeReqHeaders.origin ?? '',
    secFetchDest: safeReqHeaders['sec-fetch-dest'] ?? '',
    secFetchMode: safeReqHeaders['sec-fetch-mode'] ?? '',
    headerNames: requestHeaderNames,
    cookieNames,
    authScheme,
    csrfHeaders,
    queryParams,
    bodyFields,
    graphqlOperation,
  };

  const resMeta = {
    id: node.response?.id ? String(node.response.id) : null,
    statusCode,
    length: Number(node.response?.length ?? 0),
    contentType: resContentType,
    securityHeaders,
    edgeHeaders,
    buildHeaders,
    setCookieFlags,
    redirectTarget,
    errorHint,
  };

  return {
    requestId: String(node.id),
    createdAt: node.createdAt ?? null,
    protocol: detectProtocol(reqMeta, resMeta),
    request: reqMeta,
    response: resMeta,
  };
}

export function cursorPathFor(root, engagement) {
  assertValidEngagement(engagement);
  return path.join(pathsFor(root).workspaces, engagement, 'map-cursors.json');
}

export async function readMapCursor(root, engagement) {
  const file = cursorPathFor(root, engagement);
  try {
    const raw = await fs.readFile(file, 'utf8');
    const data = JSON.parse(raw);
    const id = typeof data?.caidoHttpRowId === 'string' && /^\d+$/.test(data.caidoHttpRowId)
      ? data.caidoHttpRowId
      : '0';
    return { caidoHttpRowId: id, updatedAt: data?.updatedAt ?? null };
  } catch (error) {
    if (error.code === 'ENOENT') return { caidoHttpRowId: '0', updatedAt: null };
    throw error;
  }
}

export async function writeMapCursor(root, engagement, caidoHttpRowId) {
  if (typeof caidoHttpRowId !== 'string' || !/^\d+$/.test(caidoHttpRowId)) {
    throw new HistoryError('INVALID_CURSOR', 'Cursor row ID must be a non-negative integer string.');
  }
  const file = cursorPathFor(root, engagement);
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const payload = {
    schemaVersion: 1,
    engagement,
    caidoHttpRowId,
    updatedAt: new Date().toISOString(),
  };
  const tmp = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmp, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
    await fs.rename(tmp, file);
  } finally {
    await fs.unlink(tmp).catch((error) => { if (error.code !== 'ENOENT') throw error; });
  }
  return payload;
}

async function defaultOpenClient(root) {
  const { cache } = pathsFor(root);
  if (!await cacheIsUsable(cache)) {
    throw new HistoryError('CAIDO_AUTH_UNAVAILABLE', 'The local Caido login is unavailable.', 503);
  }
  const client = await createNativeClient({ instanceUrl: INSTANCE_URL, cachePath: cache, interactive: false });
  await client.connect({ ready: { interval: 500, retries: 3, timeout: 3000 } });
  return client;
}

export async function readInScopeHttpHistory(options = {}) {
  const root = path.resolve(options.root ?? process.env.RIG_ROOT ?? DEFAULT_ROOT);
  const engagement = assertValidEngagement(options.engagement);
  const limit = Math.min(Math.max(Number(options.limit ?? 100), 1), 500);
  const readBinding = options.readBinding ?? getCaseProject;
  const openClient = options.openClient ?? defaultOpenClient;

  let binding;
  try {
    binding = await readBinding(root);
  } catch (error) {
    if (error instanceof CaseError) {
      throw new HistoryError('INVALID_BINDING', error.message, 409);
    }
    throw error;
  }
  if (!binding || binding.engagement !== engagement || !binding.projectId || !binding.scopeId) {
    throw new HistoryError(
      'INVALID_BINDING',
      `Engagement ${engagement} is not the active bound Caido engagement. No history read.`,
      409,
    );
  }

  const cursor = options.afterRowId !== undefined
    ? { caidoHttpRowId: String(options.afterRowId) }
    : await readMapCursor(root, engagement);

  const client = await openClient(root);
  const filterCode = `row.id.gt:${cursor.caidoHttpRowId}`;
  const data = await client.graphql.query(HTTP_HISTORY_QUERY, {
    scope: binding.scopeId,
    filter: { code: filterCode },
    limit,
  });

  if (data?.currentProject?.project?.id !== binding.projectId || data?.scope?.id !== binding.scopeId) {
    throw new HistoryError(
      'PROJECT_MISMATCH',
      'Caido is not on this engagement’s bound project and scope. No history read.',
      409,
    );
  }

  const edges = Array.isArray(data?.requests?.edges) ? data.requests.edges : [];
  const exchanges = [];
  let maxRowId = cursor.caidoHttpRowId;

  for (const edge of edges) {
    const node = edge?.node;
    if (!node || !node.id) continue;
    exchanges.push(extractHttpMetadata(node));
    if (BigInt(String(node.id)) > BigInt(maxRowId)) {
      maxRowId = String(node.id);
    }
  }

  if (options.advanceCursor && exchanges.length > 0) {
    await writeMapCursor(root, engagement, maxRowId);
  }

  return {
    ok: true,
    engagement,
    projectId: binding.projectId,
    scopeId: binding.scopeId,
    previousCursor: cursor.caidoHttpRowId,
    nextCursor: maxRowId,
    count: exchanges.length,
    exchanges,
  };
}
