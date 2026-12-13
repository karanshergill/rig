import * as fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_ROOT } from '../onboarding/core.mjs';
import {
  assertValidEngagement,
  assertValidLabel,
  buildCreateEdgeCypher,
  buildCreateNodeCypher,
  buildNode,
  cypherLiteral,
} from './app-map-schema.mjs';

export class HydraDbError extends Error {
  constructor(code, message, status = 502) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function unpackCell(cell) {
  if (cell === null || cell === undefined) return null;
  if (typeof cell === 'object' && 'value' in cell) return cell.value;
  return cell;
}

export function unpackRows(columns, rows) {
  if (!Array.isArray(columns) || !Array.isArray(rows)) return [];
  return rows.map((row) => {
    const record = {};
    for (let i = 0; i < columns.length; i += 1) {
      record[columns[i]] = unpackCell(row[i]);
    }
    return record;
  });
}

export function createHydraDbClient(options = {}) {
  const root = path.resolve(options.root ?? process.env.RIG_ROOT ?? DEFAULT_ROOT);
  const endpoint = (options.endpoint ?? process.env.RIG_HYDRADB_HTTP_URL ?? 'http://127.0.0.1:8443').replace(/\/$/, '');
  const adminEndpoint = (options.adminEndpoint ?? process.env.RIG_HYDRADB_ADMIN_URL ?? 'http://127.0.0.1:9090').replace(/\/$/, '');
  const indexerAdminEndpoint = (options.indexerAdminEndpoint ?? process.env.RIG_HYDRADB_INDEXER_ADMIN_URL ?? 'http://127.0.0.1:9092').replace(/\/$/, '');
  const namespace = options.namespace ?? process.env.RIG_HYDRADB_NAMESPACE ?? 'rig';
  const graphId = options.graphId ?? process.env.RIG_HYDRADB_GRAPH_ID ?? 'default';
  const cellId = options.cellId ?? process.env.RIG_HYDRADB_CELL_ID ?? 'cell-0';
  const tokenFile = options.tokenFile ?? process.env.RIG_HYDRADB_TOKEN_FILE ?? path.join(root, 'config', 'hydradb-token');
  const timeoutMs = options.timeoutMs ?? 10_000;
  const fetchImpl = options.fetch ?? globalThis.fetch;

  let cachedToken = typeof options.token === 'string' && options.token.trim() ? options.token.trim() : null;

  async function readToken() {
    if (cachedToken) return cachedToken;
    try {
      const raw = (await fs.readFile(tokenFile, 'utf8')).trim();
      if (raw.length < 32) {
        throw new HydraDbError('INVALID_TOKEN', `HydraDB token file ${tokenFile} is shorter than 32 characters.`, 500);
      }
      cachedToken = raw;
      return cachedToken;
    } catch (error) {
      if (error instanceof HydraDbError) throw error;
      throw new HydraDbError('MISSING_TOKEN', `Unable to read HydraDB token file ${tokenFile}: ${error.message}`, 500);
    }
  }

  async function query(cypher) {
    if (typeof cypher !== 'string' || !cypher.trim()) {
      throw new HydraDbError('EMPTY_QUERY', 'Cypher query must be a non-empty string.', 400);
    }
    const token = await readToken();
    const url = `${endpoint}/v1/graphs/${encodeURIComponent(graphId)}/query`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Graph-Namespace': namespace,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ cell_id: cellId, query: cypher }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const text = await res.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = null;
    }

    if (!res.ok) {
      const code = payload?.error?.code ?? `HTTP_${res.status}`;
      const message = payload?.error?.message ?? (text.trim() || `HydraDB returned HTTP ${res.status}`);
      throw new HydraDbError(code, message, res.status);
    }

    const columns = Array.isArray(payload?.columns) ? payload.columns : [];
    const rows = Array.isArray(payload?.rows) ? payload.rows : [];
    return {
      queryId: payload?.query_id ?? null,
      columns,
      rows,
      records: unpackRows(columns, rows),
      readEpoch: payload?.read_epoch ?? null,
      bookmark: payload?.bookmark ?? null,
    };
  }

  async function probeReady(baseUrl) {
    try {
      const res = await fetchImpl(`${baseUrl}/readyz`, { signal: AbortSignal.timeout(2500) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function ready() {
    const [nodeReady, indexerReady] = await Promise.all([
      probeReady(adminEndpoint),
      probeReady(indexerAdminEndpoint),
    ]);
    return { ok: nodeReady, nodeReady, indexerReady };
  }

  async function createNode(label, input) {
    const node = buildNode(label, input);
    const res = await query(buildCreateNodeCypher(label, node));
    return { node, bookmark: res.bookmark };
  }

  async function createEdge(fromLabel, fromId, edgeType, toLabel, toId, props = {}) {
    const cypher = buildCreateEdgeCypher(fromLabel, fromId, edgeType, toLabel, toId, props);
    const res = await query(cypher);
    return { bookmark: res.bookmark };
  }

  async function deleteByEngagement(label, engagement) {
    assertValidLabel(label);
    assertValidEngagement(engagement);
    const cypher = `MATCH (n:${label} {engagement: ${cypherLiteral(engagement)}}) DETACH DELETE n`;
    return query(cypher);
  }

  return {
    endpoint,
    namespace,
    graphId,
    cellId,
    query,
    ready,
    createNode,
    createEdge,
    deleteByEngagement,
  };
}
