import { createHash } from 'node:crypto';

export const NODE_LABELS = Object.freeze([
  'ScopeEntry',
  'BuildStamp',
  'Surface',
  'Operation',
  'InputSpec',
  'Principal',
  'TrustBoundary',
  'SecurityControls',
  'EdgeLayer',
  'Channel',
  'Resource',
  'Transition',
  'AccessRecord',
  'DataFlow',
  'ErrorProfile',
]);

export const EDGE_TYPES = Object.freeze([
  'EXPANDED_FROM',
  'HAS_SURFACE',
  'LINKS_TO',
  'CALLS',
  'ACCEPTS',
  'USES_CHANNEL',
  'PROTECTED_BY',
  'BEHIND_EDGE',
  'RETURNS_ERROR',
  'OPERATES_ON',
  'TRANSITIONS_TO',
  'CAN_ACCESS',
  'FLOWS_TO',
  'BUILT_IN',
]);

export const PROVENANCE_STATUSES = Object.freeze([
  'observed',
  'referenced',
  'inferred',
  'unobserved',
]);

export const BUILD_STATUSES = Object.freeze([
  'current',
  'prior_build',
]);

export const SOURCE_KINDS = Object.freeze([
  'caido_scope',
  'caido_http',
  'jxscout_file',
  'page_visit',
  'subdomain_handoff',
  'derived',
]);

export const SCOPE_ENTRY_STATUSES = Object.freeze([
  'unobserved',
  'observed',
  'blocked',
  'wildcard_unexpanded',
]);

const LABEL_SET = new Set(NODE_LABELS);
const EDGE_SET = new Set(EDGE_TYPES);
const PROVENANCE_SET = new Set(PROVENANCE_STATUSES);
const BUILD_STATUS_SET = new Set(BUILD_STATUSES);
const SOURCE_KIND_SET = new Set(SOURCE_KINDS);
const SCOPE_STATUS_SET = new Set(SCOPE_ENTRY_STATUSES);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PROP_KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const SECRET_KEY_RE = /(^|_)(cookie|set_cookie|authorization|bearer|token|secret|password|passwd|api_key|apikey|session_id|sessionid|credential|private_key)($|_)/i;

export class SchemaError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.status = 400;
  }
}

export function assertValidLabel(label) {
  if (typeof label !== 'string' || !LABEL_SET.has(label)) {
    throw new SchemaError('INVALID_LABEL', `Unknown graph node label: ${String(label)}`);
  }
  return label;
}

export function assertValidEdgeType(edgeType) {
  if (typeof edgeType !== 'string' || !EDGE_SET.has(edgeType)) {
    throw new SchemaError('INVALID_EDGE_TYPE', `Unknown graph edge type: ${String(edgeType)}`);
  }
  return edgeType;
}

export function assertValidEngagement(engagement) {
  if (typeof engagement !== 'string' || engagement.length === 0 || engagement.length > 63 || !SLUG_RE.test(engagement)) {
    throw new SchemaError('INVALID_ENGAGEMENT', `Invalid engagement slug: ${String(engagement)}`);
  }
  return engagement;
}

export function deterministicVertexId(key) {
  if (typeof key !== 'string' || !key.trim()) {
    throw new SchemaError('INVALID_KEY', 'Node key must be a non-empty string.');
  }
  const hex = createHash('sha256').update(key, 'utf8').digest('hex').slice(0, 13);
  return Number(BigInt(`0x${hex}`) + 1n);
}

export function validateProperties(props) {
  if (!props || typeof props !== 'object' || Array.isArray(props)) {
    throw new SchemaError('INVALID_PROPS', 'Properties must be a plain object.');
  }
  const clean = {};
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined) continue;
    if (!PROP_KEY_RE.test(k)) {
      throw new SchemaError('INVALID_PROP_KEY', `Invalid property name: ${k}`);
    }
    if (SECRET_KEY_RE.test(k)) {
      throw new SchemaError('FORBIDDEN_SECRET_PROP', `Refusing to store sensitive property "${k}" in the Application Map.`);
    }
    if (typeof v === 'string' || typeof v === 'boolean') {
      clean[k] = v;
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      clean[k] = v;
    } else {
      throw new SchemaError('NON_PRIMITIVE_PROP', `Property "${k}" must be a finite number, boolean, or string (HydraDB v0.5.0 primitive rule).`);
    }
  }
  return clean;
}

export function buildNode(label, input) {
  assertValidLabel(label);
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new SchemaError('INVALID_NODE', 'Node input must be an object.');
  }
  const engagement = assertValidEngagement(input.engagement);
  const key = typeof input.key === 'string' ? input.key.trim() : '';
  const expectedPrefix = `${engagement}:${label}:`;
  if (!key || !key.startsWith(expectedPrefix) || key.length <= expectedPrefix.length) {
    throw new SchemaError('INVALID_KEY', `Node key must start with "${expectedPrefix}".`);
  }
  if (!PROVENANCE_SET.has(input.provenance)) {
    throw new SchemaError('INVALID_PROVENANCE', `Invalid provenance "${String(input.provenance)}".`);
  }
  const buildStatus = input.buildStatus ?? 'current';
  if (!BUILD_STATUS_SET.has(buildStatus)) {
    throw new SchemaError('INVALID_BUILD_STATUS', `Invalid buildStatus "${String(buildStatus)}".`);
  }
  if (!SOURCE_KIND_SET.has(input.sourceKind)) {
    throw new SchemaError('INVALID_SOURCE_KIND', `Invalid sourceKind "${String(input.sourceKind)}".`);
  }
  if (typeof input.sourceRef !== 'string' || !input.sourceRef.trim()) {
    throw new SchemaError('MISSING_CITATION', 'Every graph node requires a non-empty native sourceRef citation.');
  }

  if (label === 'ScopeEntry') {
    if (typeof input.pattern !== 'string' || !input.pattern.trim()) {
      throw new SchemaError('INVALID_SCOPE_ENTRY', 'ScopeEntry requires a non-empty pattern.');
    }
    if (input.list !== 'allow' && input.list !== 'deny') {
      throw new SchemaError('INVALID_SCOPE_ENTRY', 'ScopeEntry list must be "allow" or "deny".');
    }
    if (input.kind !== 'host' && input.kind !== 'wildcard') {
      throw new SchemaError('INVALID_SCOPE_ENTRY', 'ScopeEntry kind must be "host" or "wildcard".');
    }
    if (!SCOPE_STATUS_SET.has(input.status)) {
      throw new SchemaError('INVALID_SCOPE_ENTRY', `Invalid ScopeEntry status "${String(input.status)}".`);
    }
  }

  const now = new Date().toISOString();
  const id = input.id ?? deterministicVertexId(key);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new SchemaError('INVALID_ID', 'Node id must be a positive safe integer.');
  }

  return validateProperties({
    ...input,
    id,
    key,
    engagement,
    provenance: input.provenance,
    buildStatus,
    sourceKind: input.sourceKind,
    sourceRef: input.sourceRef.trim(),
    firstSeenAt: input.firstSeenAt ?? now,
    lastSeenAt: input.lastSeenAt ?? now,
  });
}

export function cypherLiteral(value) {
  if (typeof value === 'string') {
    const escaped = value
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t');
    return `"${escaped}"`;
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  throw new SchemaError('NON_PRIMITIVE_PROP', `Unsupported Cypher literal type: ${typeof value}`);
}

export function cypherProps(props) {
  const clean = validateProperties(props);
  const pairs = Object.entries(clean).map(([k, v]) => `${k}: ${cypherLiteral(v)}`);
  return `{${pairs.join(', ')}}`;
}

export function buildCreateNodeCypher(label, node) {
  assertValidLabel(label);
  return `CREATE (n:${label} ${cypherProps(node)})`;
}

export function buildCreateEdgeCypher(fromLabel, fromId, edgeType, toLabel, toId, props = {}) {
  assertValidLabel(fromLabel);
  assertValidLabel(toLabel);
  assertValidEdgeType(edgeType);
  if (!Number.isSafeInteger(fromId) || fromId <= 0 || !Number.isSafeInteger(toId) || toId <= 0) {
    throw new SchemaError('INVALID_ID', 'Edge endpoint IDs must be positive safe integers.');
  }
  const clean = validateProperties(props);
  const propClause = Object.keys(clean).length > 0 ? ` ${cypherProps(clean)}` : '';
  return `MATCH (a:${fromLabel} {id: ${fromId}}), (b:${toLabel} {id: ${toId}}) CREATE (a)-[:${edgeType}${propClause}]->(b)`;
}
