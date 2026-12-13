import path from 'node:path';
import { DEFAULT_ROOT, runCommand } from '../onboarding/core.mjs';
import { createNativeClient } from '../onboarding/native.mjs';
import { createHydraDbClient } from './hydradb-client.mjs';
import { assertValidEngagement, buildNode, cypherLiteral } from './app-map-schema.mjs';

export function isWildcardPattern(pattern) {
  return typeof pattern === 'string' && /[*?]/.test(pattern);
}

export function classifyScopePattern(pattern, list) {
  const wildcard = isWildcardPattern(pattern);
  const kind = wildcard ? 'wildcard' : 'host';
  if (list === 'deny') {
    return { kind, status: 'blocked', provenance: 'unobserved' };
  }
  if (wildcard) {
    return { kind, status: 'wildcard_unexpanded', provenance: 'unobserved' };
  }
  return { kind, status: 'unobserved', provenance: 'unobserved' };
}

function summarizeEntries(entries) {
  const counts = {
    total: entries.length,
    unobserved: 0,
    observed: 0,
    wildcardUnexpanded: 0,
    blocked: 0,
  };
  const wildcardHandoff = [];
  for (const entry of entries) {
    if (entry.status === 'observed') counts.observed += 1;
    else if (entry.status === 'blocked') counts.blocked += 1;
    else if (entry.status === 'wildcard_unexpanded') {
      counts.wildcardUnexpanded += 1;
      if (entry.list === 'allow') {
        wildcardHandoff.push({
          key: entry.key,
          pattern: entry.pattern,
          caidoProjectId: entry.caidoProjectId ?? '',
          caidoScopeId: entry.caidoScopeId ?? '',
        });
      }
    } else {
      counts.unobserved += 1;
    }
  }
  return { counts, wildcardHandoff };
}

function sortEntries(entries) {
  const rank = (e) => {
    if (e.list === 'deny') return 2;
    if (e.kind === 'wildcard') return 1;
    return 0;
  };
  return [...entries].sort((a, b) => rank(a) - rank(b) || a.pattern.localeCompare(b.pattern));
}

export async function readScopeBaseline(options = {}) {
  const root = path.resolve(options.root ?? process.env.RIG_ROOT ?? DEFAULT_ROOT);
  const engagement = assertValidEngagement(options.engagement);
  const hydra = options.hydra ?? createHydraDbClient({ root });

  const cypher = [
    `MATCH (n:ScopeEntry {engagement: ${cypherLiteral(engagement)}})`,
    'RETURN n.id AS id, n.key AS key, n.pattern AS pattern, n.list AS list, n.kind AS kind,',
    'n.status AS status, n.provenance AS provenance, n.caidoProjectId AS caidoProjectId,',
    'n.caidoScopeId AS caidoScopeId, n.sourceRef AS sourceRef,',
    'n.firstSeenAt AS firstSeenAt, n.lastSeenAt AS lastSeenAt',
  ].join(' ');

  const res = await hydra.query(cypher);
  const entries = sortEntries(res.records);
  const { counts, wildcardHandoff } = summarizeEntries(entries);
  return {
    ok: true,
    engagement,
    entries,
    counts,
    wildcardHandoff,
    readEpoch: res.readEpoch,
  };
}

export async function syncScopeBaseline(options = {}) {
  const root = path.resolve(options.root ?? process.env.RIG_ROOT ?? DEFAULT_ROOT);
  const now = typeof options.now === 'function' ? options.now : () => new Date().toISOString();
  const readScope = options.readScope ?? ((slug) => runCommand('read_scope', slug, {
    root,
    createClient: options.createClient ?? createNativeClient,
  }));

  // Step 01 & 02: verify live Caido binding and scope.
  const scopeResult = await readScope(options.engagement);
  if (
    !scopeResult ||
    !scopeResult.ok ||
    typeof scopeResult.engagement !== 'string' ||
    !scopeResult.caido?.projectId ||
    !scopeResult.caido?.scopeId ||
    !scopeResult.scope
  ) {
    return {
      ok: false,
      state: 'awaiting_scope',
      wrote: false,
      reason: 'invalid_binding',
      message: scopeResult?.message ?? 'Engagement Caido binding is missing or invalid. No map writes performed.',
      engagement: scopeResult?.engagement ?? options.engagement ?? null,
      entries: [],
      counts: { total: 0, unobserved: 0, observed: 0, wildcardUnexpanded: 0, blocked: 0 },
      wildcardHandoff: [],
    };
  }

  const engagement = assertValidEngagement(scopeResult.engagement);
  const allowlist = Array.isArray(scopeResult.scope.allowlist) ? scopeResult.scope.allowlist : [];
  const denylist = Array.isArray(scopeResult.scope.denylist) ? scopeResult.scope.denylist : [];

  // Step 02a: empty allowlist pauses without writing to HydraDB.
  if (allowlist.length === 0) {
    return {
      ok: true,
      state: 'awaiting_scope',
      wrote: false,
      reason: 'empty_allowlist',
      message: `Caido scope for ${engagement} has an empty allowlist. Paused at awaiting_scope with no map writes.`,
      engagement,
      caido: scopeResult.caido,
      entries: [],
      counts: { total: 0, unobserved: 0, observed: 0, wildcardUnexpanded: 0, blocked: 0 },
      wildcardHandoff: [],
    };
  }

  const hydra = options.hydra ?? createHydraDbClient({ root });
  const existing = await readScopeBaseline({ root, engagement, hydra });
  const priorByKey = new Map(existing.entries.map((entry) => [entry.key, entry]));

  const syncedAt = now();
  const sourceRef = `${scopeResult.caido.projectId}:${scopeResult.caido.scopeId}`;
  const desired = [];
  const seenKeys = new Set();

  for (const [listName, patterns] of [['allow', allowlist], ['deny', denylist]]) {
    for (const rawPattern of patterns) {
      const pattern = typeof rawPattern === 'string' ? rawPattern.trim() : '';
      if (!pattern) continue;
      const key = `${engagement}:ScopeEntry:${listName}:${pattern}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const classified = classifyScopePattern(pattern, listName);
      const prior = priorByKey.get(key);
      // Preserve observed status & firstSeenAt for an unchanged allowlist entry.
      const keepObserved = listName === 'allow' && prior?.status === 'observed';

      const node = buildNode('ScopeEntry', {
        engagement,
        key,
        provenance: keepObserved ? 'observed' : classified.provenance,
        buildStatus: 'current',
        sourceKind: 'caido_scope',
        sourceRef,
        pattern,
        list: listName,
        kind: classified.kind,
        status: keepObserved ? 'observed' : classified.status,
        caidoProjectId: String(scopeResult.caido.projectId),
        caidoScopeId: String(scopeResult.caido.scopeId),
        firstSeenAt: prior?.firstSeenAt ?? syncedAt,
        lastSeenAt: syncedAt,
      });
      desired.push(node);
    }
  }

  // Step 03 & 04: replace this engagement's ScopeEntry ledger idempotently without touching other engagements.
  await hydra.deleteByEngagement('ScopeEntry', engagement);
  for (const node of desired) {
    await hydra.createNode('ScopeEntry', node);
  }

  const entries = sortEntries(desired);
  const { counts, wildcardHandoff } = summarizeEntries(entries);
  return {
    ok: true,
    state: 'baseline_ready',
    wrote: true,
    engagement,
    caido: scopeResult.caido,
    entries,
    counts,
    wildcardHandoff,
    syncedAt,
  };
}
