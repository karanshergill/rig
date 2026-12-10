import { createHash } from 'node:crypto';
import { parse } from 'graphql';
import { CaseError, getCaseProject } from './case-project.mjs';
import { cacheIsUsable, INSTANCE_URL, pathsFor } from './core.mjs';
import { createNativeClient } from './native.mjs';
import { inspectHtmlResponse, MAX_CAPTURE_BYTES } from './page-document.mjs';

// Native header filters are evaluated by Caido. No raw requests, project switches, target
// fetches or links from captured content are involved in resolving a receipt.
const RECEIPT = parse(`query RigDocumentReceipt($scope: ID!, $filter: HTTPQLInput!, $bytes: Boolean!, $limit: Int!) {
  currentProject { project { id } }
  scope(id: $scope) { id }
  requests(first: $limit, scopeId: $scope, filter: $filter, order: {by: ID, ordering: DESC}) {
    edges { node { id host port isTls path query method createdAt
      response { id statusCode length createdAt raw @include(if: $bytes) } } }
  }
}`);
const UUID4 = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const VISIT_ID = new RegExp(`^${UUID4}$`);
const VISIT_AGENT = 'RIG-PageObservation/';
const MARKED = `req.header["user-agent"].regex:${JSON.stringify(`^${VISIT_AGENT}${UUID4}$`)}`;
// User-activated top-level navigations, not iframes, scripts, images, or arbitrary HTML from XHR.
const BROWSER = 'req.header["sec-fetch-dest"].eq:"document" and req.header["sec-fetch-mode"].eq:"navigate" and req.header["sec-fetch-user"].eq:"?1"';

export class ObservationError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function selectionFor(engagement, input) {
  if (typeof engagement !== 'string' || engagement.length > 63 || /\s/.test(engagement) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(engagement)) {
    throw new ObservationError(400, 'Select a valid engagement.');
  }
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(k => !['source', 'visitId', 'requestId', 'knownVersion'].includes(k))) {
    throw new ObservationError(400, 'Invalid page visit selection.');
  }
  const { source = 'rig', visitId, requestId, knownVersion } = input;
  if (!['rig', 'browser'].includes(source) || (knownVersion !== undefined && (typeof knownVersion !== 'string' || !/^[0-9a-f]{64}$/.test(knownVersion)))) {
    throw new ObservationError(400, 'Invalid page visit source or receipt revision.');
  }
  if (requestId !== undefined) {
    if (source !== 'rig' || visitId !== undefined || typeof requestId !== 'string' || !/^[1-9][0-9]{0,17}$/.test(requestId) || /\s/.test(requestId)) {
      throw new ObservationError(400, 'Invalid or conflicting native request ID.');
    }
    return { filter: `row.id.eq:${requestId}`, limit: 1 };
  }
  if (visitId !== undefined) {
    if (source !== 'rig' || typeof visitId !== 'string' || visitId.length !== 36 || !VISIT_ID.test(visitId)) {
      throw new ObservationError(400, 'Invalid or conflicting page visit token.');
    }
    // A specific visit must match exactly one scoped record, even if a different visit is newer.
    return { filter: `req.method.eq:"GET" and req.header["user-agent"].eq:${JSON.stringify(VISIT_AGENT + visitId)}`, limit: 2 };
  }
  return { filter: `req.method.eq:"GET" and (${source === 'rig' ? MARKED : BROWSER})`, limit: 1 };
}

async function connect(root) {
  const { cache } = pathsFor(root);
  if (!await cacheIsUsable(cache)) throw new ObservationError(503, 'The local Caido login is unavailable.');
  const client = await createNativeClient({ instanceUrl: INSTANCE_URL, cachePath: cache, interactive: false });
  await client.connect({ ready: { interval: 500, retries: 3, timeout: 3000 } });
  return client;
}

function docAddress(request) {
  const host = request.host.includes(':') && !request.host.startsWith('[') ? `[${request.host}]` : request.host;
  const u = new URL(`${request.isTls ? 'https' : 'http'}://${host}:${request.port}`);
  u.pathname = request.path;
  u.search = request.query;
  return u.href;
}

export async function readPageObservation(root, engagement, selection = {}, { readBinding = getCaseProject, openClient = connect } = {}) {
  const { filter, limit } = selectionFor(engagement, selection);
  async function binding() {
    try {
      const b = await readBinding(root);
      if (b.engagement === engagement && b.projectId && b.scopeId) return b;
    } catch (e) { if (!(e instanceof CaseError)) throw e; }
    throw new ObservationError(409, 'The selected engagement is not the active, bound engagement. No project was switched.');
  }
  const b = await binding();
  const client = await openClient(root);
  async function rows(code, count, bytes) {
    const data = await client.graphql.query(RECEIPT, { scope: b.scopeId, filter: { code }, bytes, limit: count });
    if (data.currentProject?.project?.id !== b.projectId || data.scope?.id !== b.scopeId) {
      throw new ObservationError(409, 'Caido is not on this engagement’s bound project and scope. No project was switched.');
    }
    return data.requests.edges;
  }
  async function stillBound() {
    const active = await binding();
    if (active.projectId !== b.projectId || active.scopeId !== b.scopeId) throw new ObservationError(409, 'The engagement binding changed while reading.');
  }
  const matches = await rows(filter, limit, false);
  if (matches.length > 1) throw new ObservationError(409, 'More than one capture has this visit token; no response was attributed.');
  const meta = matches[0]?.node;
  if (selection.requestId !== undefined && meta?.id !== selection.requestId) throw new ObservationError(404, 'No matching request in the bound project and native scope.');
  if (!meta) { await stillBound(); return { state: 'empty', observation: null }; }
  if (meta.method !== 'GET') throw new ObservationError(422, 'The selected request is not a document GET.');
  if (!meta.response) {
    if (selection.requestId !== undefined) throw new ObservationError(409, 'The request has no captured response yet.');
    await stillBound(); return { state: 'pending', observation: null };
  }

  const url = docAddress(meta);
  const observedAt = new Date(meta.response.createdAt).toISOString();
  const httpql = `row.id.eq:${meta.id}`;
  const citation = { instanceUrl: b.instanceUrl, projectId: b.projectId, scopeId: b.scopeId, requestId: meta.id, responseId: meta.response.id, httpql };
  const version = createHash('sha256').update(JSON.stringify([citation, url, observedAt, meta.response.statusCode, meta.response.length])).digest('hex');
  if (selection.knownVersion === version) { await stillBound(); return { state: 'unchanged', version }; }
  let document;
  if (meta.response.length > MAX_CAPTURE_BYTES) {
    document = { title: null, links: [], note: 'Captured response exceeds the inspection size limit. Only the native citation is shown.' };
  } else {
    // Pin the body read to this row. A visit arriving between the two queries cannot replace it.
    const captured = (await rows(httpql, 1, true))[0]?.node;
    if (captured?.id !== meta.id || captured.response?.id !== citation.responseId || captured.response.createdAt !== meta.response.createdAt || captured.createdAt !== meta.createdAt || docAddress(captured) !== url) {
      throw new ObservationError(409, 'The captured document changed while reading.');
    }
    const raw = captured.response.raw;
    if (typeof raw === 'string' && raw.length > 4 * Math.ceil(MAX_CAPTURE_BYTES / 3)) {
      document = { title: null, links: [], note: 'Captured response exceeds the inspection size limit. Only the native citation is shown.' };
    } else {
      document = inspectHtmlResponse(typeof raw === 'string' ? Buffer.from(raw, 'base64') : null, url);
    }
  }
  await stillBound();
  return { state: 'ready', version, observation: { citation, url, statusCode: meta.response.statusCode, observedAt, ...document } };
}
