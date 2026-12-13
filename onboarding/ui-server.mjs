import * as http from 'node:http';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { DEFAULT_ROOT, cacheIsUsable, pathsFor } from './core.mjs';
import { readBeads, validRecordId } from './case-db.mjs';
import { selectedCollectionBinding } from './case-file.mjs';
import { inspectJxscoutRuntime } from './jxscout-runtime.mjs';
import { publicJxscoutState, jxscoutDiagnostic } from './jxscout-selection.mjs';
import { attachTerminalWebSocket, createTmux, isDashboardOrigin } from './terminal-ws.mjs';
import { createAgentSessions } from './agent-sessions.mjs';
import { SESSION_ID } from './agent-status.mjs';
import { createAgentRoles } from './agent-roles.mjs';
import { createHydraDbClient } from '../mapper/hydradb-client.mjs';
import { readScopeBaseline, syncScopeBaseline } from '../mapper/app-map-m0.mjs';

const execFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.join(HERE, 'cli.mjs');
const UI_DIST_DIR = path.resolve(HERE, '..', 'ui', 'dist');
const SERVICES = ['rig-caido', 'rig-chromium', 'rig-desktop', 'rig-jxscout', 'rig-hydradb'];
const ASSET_TYPES = new Map([
  ['.js', 'application/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.woff2', 'font/woff2'],
]);
const SAFE_ASSET = /^[A-Za-z0-9._-]+$/;
const MAX_BODY = 256 * 1024;

function isLoopbackOrigin(origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return (url.protocol === 'http:' || url.protocol === 'https:')
      && (url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname === '[::1]');
  } catch {
    return false;
  }
}

// The Host a request was sent to; a page on a DNS name rebound to 127.0.0.1 still sends its own name.
function isLoopbackHost(host) {
  if (!host) return false;
  try {
    const { hostname } = new URL(`http://${host}`);
    return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]';
  } catch {
    return false;
  }
}

function sendJson(res, status, payload) {
  const body = `${JSON.stringify(payload)}\n`;
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req) {
  const ct = String(req.headers['content-type'] ?? '');
  if (!ct.toLowerCase().startsWith('application/json')) {
    throw Object.assign(new Error('Expected application/json body.'), { status: 415 });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('Request body too large.'), { status: 413 });
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw Object.assign(new Error('JSON body must be an object.'), { status: 400 });
    }
    return parsed;
  } catch (error) {
    if (error.status) throw error;
    throw Object.assign(new Error('Invalid JSON body.'), { status: 400 });
  }
}

async function defaultRunEngagement(root, args, extraEnv = {}) {
  try {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, ...args], {
      env: { ...process.env, RIG_ROOT: root, ...extraEnv },
      timeout: 55000,
      maxBuffer: 2 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  } catch (error) {
    if (typeof error.stdout === 'string' && error.stdout.trim()) {
      try { return JSON.parse(error.stdout.trim()); } catch {}
    }
    return { ok: false, state: 'error', message: 'Engagement helper did not return a valid result.', error: { code: 'HELPER_ERROR' } };
  }
}

async function readReviewResults(root) {
  const dir = path.join(root, 'state', 'capture-reviews');
  const map = new Map();
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const entry of entries) {
    if (!entry.isDirectory() || !validRecordId(entry.name)) continue;
    const resultFile = path.join(dir, entry.name, 'result.json');
    try {
      const data = JSON.parse(await fs.readFile(resultFile, 'utf8'));
      map.set(entry.name, data);
    } catch {
      // Incomplete or unreadable review directory; omit rather than crash board.
    }
  }
  return map;
}

function assembleCases(rows, reviews) {
  if (!Array.isArray(rows)) return [];
  const tasks = new Map();
  const observations = new Map();
  for (const row of rows) {
    const m = row?.metadata;
    if (!m || typeof m !== 'object') continue;
    if (row.issue_type === 'task' && validRecordId(row.id)) {
      tasks.set(row.id, row);
    } else if (row.issue_type === 'observation' && validRecordId(m.rig_task_id)) {
      observations.set(m.rig_task_id, row);
    }
  }
  const items = [];
  for (const [id, task] of tasks) {
    const obs = observations.get(id);
    const tm = task.metadata ?? {};
    const om = obs?.metadata ?? {};
    const review = reviews.get(id) ?? null;
    const enrolled = typeof tm.rig_capture_review_method === 'string' && tm.rig_capture_review_method.length > 0;
    let column = 'awaiting_review';
    if (review) column = 'reviewed';
    else if (enrolled) column = 'enrolled';
    items.push({
      id,
      question: task.title ?? '',
      engagement: tm.rig_engagement ?? null,
      projectId: tm.rig_project_id ?? null,
      scopeId: tm.rig_scope_id ?? null,
      reviewState: tm.rig_review_state ?? 'awaiting_review',
      savedAt: tm.rig_saved_at ?? null,
      expected: tm.expected ?? null,
      steps: Array.isArray(tm.steps) ? tm.steps : [],
      result: om.result ?? null,
      requestIds: Array.isArray(om.requestIds) ? om.requestIds : [],
      receipt: om.receipt ?? null,
      captureReviewMethod: tm.rig_capture_review_method ?? null,
      captureReviewMethodSha256: tm.rig_capture_review_sha256 ?? null,
      enrolled,
      column,
      review: review ? {
        method: review.method ?? null,
        methodSha256: review.methodSha256 ?? null,
        model: review.model ?? null,
        provider: review.provider ?? null,
        finishedAt: review.finishedAt ?? null,
        payloadVerified: review.payloadVerified ?? null,
        witnessVerified: review.witnessVerified ?? null,
        stopReason: review.stopReason ?? null,
        result: review.result ?? null,
      } : null,
    });
  }
  items.sort((a, b) => String(b.savedAt ?? '').localeCompare(String(a.savedAt ?? '')));
  return items;
}

async function defaultReadCases(root) {
  try {
    const [rows, reviews] = await Promise.all([
      readBeads(root, ['list', '--all', '--limit', '0', '--metadata-field', 'rig_provenance=operator_note', '--json']),
      readReviewResults(root),
    ]);
    return { ok: true, items: assembleCases(rows, reviews) };
  } catch (error) {
    return { ok: false, error: error?.message ?? 'Could not read local case store.', items: [] };
  }
}

async function defaultReadMethods(root) {
  const dir = path.join(root, 'methods');
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const list = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const full = path.join(dir, entry.name);
    const bytes = await fs.readFile(full);
    list.push({
      name: entry.name,
      bytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

async function readLiveJxscout() {
  for (const scopeFlag of ['--user', '--system']) {
    try {
      const { stdout } = await execFileAsync('systemctl', [scopeFlag, 'show', '--no-pager', '--property=ActiveState,MainPID', 'rig-jxscout.service'], { timeout: 5000 });
      const fields = Object.fromEntries(stdout.trim().split('\n').map((line) => line.split('=')));
      if (fields.ActiveState !== 'active' || !/^[1-9][0-9]*$/.test(fields.MainPID ?? '')) continue;
      const raw = await fs.readFile(`/proc/${fields.MainPID}/cmdline`, 'utf8');
      const args = raw.split('\0').filter(Boolean);
      let projectName = null;
      let workingDirectory = null;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '--project-name' && args[i + 1]) projectName = args[++i];
        else if (args[i].startsWith('--project-name=')) projectName = args[i].slice('--project-name='.length);
        else if (args[i] === '--working-directory' && args[i + 1]) workingDirectory = args[++i];
        else if (args[i].startsWith('--working-directory=')) workingDirectory = args[i].slice('--working-directory='.length);
      }
      return { running: true, pid: Number(fields.MainPID), scope: scopeFlag === '--user' ? 'user' : 'system', projectName, workingDirectory };
    } catch {}
  }
  return { running: false, pid: null, scope: null, projectName: null, workingDirectory: null };
}

async function defaultReadServices(root, activeEngagement) {
  const units = await Promise.all(SERVICES.map(async (name) => {
    if (name === 'rig-jxscout' || name === 'rig-hydradb') {
      try {
        const { stdout } = await execFileAsync('systemctl', ['--user', 'is-active', `${name}.service`], { timeout: 5000 });
        if (stdout.trim() === 'active') return { name, status: 'active', scope: 'user' };
      } catch {}
    }
    try {
      const { stdout } = await execFileAsync('systemctl', ['is-active', `${name}.service`], { timeout: 5000 });
      return { name, status: stdout.trim() || 'unknown', scope: 'system' };
    } catch (error) {
      const out = String(error?.stdout ?? '').trim();
      return { name, status: out || 'inactive', scope: 'system' };
    }
  }));
  const paths = pathsFor(root);
  const caidoAuthReady = await cacheIsUsable(paths.cache);
  let jxscout = { state: 'unverified', message: 'No active engagement selected.' };
  if (activeEngagement && activeEngagement.caido?.projectId && activeEngagement.caido?.scopeId) {
    try {
      const binding = await selectedCollectionBinding({
        engagement: activeEngagement.engagement,
        workspace: activeEngagement.workspace,
        ...activeEngagement.caido,
      });
      const raw = await inspectJxscoutRuntime(binding).catch(() => 'unverified');
      const state = publicJxscoutState(raw);
      jxscout = { state, message: jxscoutDiagnostic(state) };
    } catch {
      jxscout = { state: 'unverified', message: jxscoutDiagnostic('unverified') };
    }
  }
  const live = await readLiveJxscout();
  return { units, caidoAuthReady, jxscout: { ...jxscout, live } };
}

export function createUiServer(options = {}) {
  const root = path.resolve(options.root ?? process.env.RIG_ROOT ?? DEFAULT_ROOT);
  const runEngagement = options.runEngagement ?? ((args, extraEnv) => defaultRunEngagement(root, args, extraEnv));
  const readCases = options.readCases ?? (() => defaultReadCases(root));
  const readMethods = options.readMethods ?? (() => defaultReadMethods(root));
  const readServices = options.readServices ?? ((active) => defaultReadServices(root, active));
  const tmux = options.tmux ?? createTmux();
  const agents = options.agents ?? createAgentSessions();
  const roles = options.roles ?? createAgentRoles({ root });
  const hydra = options.hydra ?? createHydraDbClient({ root });
  const mapStore = options.mapStore ?? {
    ready: () => hydra.ready(),
    readBaseline: (engagement) => readScopeBaseline({ root, engagement, hydra }),
    syncBaseline: (engagement) => syncScopeBaseline({ root, engagement, hydra }),
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const pathname = url.pathname;
    try {
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (pathname === '/' || pathname === '/index.html') {
          const body = await fs.readFile(path.join(UI_DIST_DIR, 'index.html'));
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws://127.0.0.1:* ws://localhost:*; frame-ancestors 'none'",
            'Content-Length': body.length,
          });
          res.end(req.method === 'HEAD' ? undefined : body);
          return;
        }
        if (pathname.startsWith('/assets/')) {
          const name = pathname.slice('/assets/'.length);
          const ext = path.extname(name);
          if (SAFE_ASSET.test(name) && ASSET_TYPES.has(ext)) {
            const full = path.join(UI_DIST_DIR, 'assets', name);
            const body = await fs.readFile(full).catch(() => null);
            if (body) {
              res.writeHead(200, {
                'Content-Type': ASSET_TYPES.get(ext),
                'Cache-Control': 'public, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
                'Content-Length': body.length,
              });
              res.end(req.method === 'HEAD' ? undefined : body);
              return;
            }
          }
          sendJson(res, 404, { ok: false, message: 'Asset not found.' });
          return;
        }
      }

      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { ok: true, service: 'rig-ui', root });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/overview') {
        const listResult = await runEngagement(['list']);
        const activeObj = Array.isArray(listResult.engagements)
          ? listResult.engagements.find((e) => e.active) ?? null
          : null;
        const [cases, services, methods] = await Promise.all([
          readCases(),
          readServices(activeObj),
          readMethods(),
        ]);
        sendJson(res, 200, {
          ok: true,
          generatedAt: new Date().toISOString(),
          engagements: listResult,
          cases,
          services,
          methods,
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/page-observation') {
        if (!isDashboardOrigin(req)) return sendJson(res, 403, { ok: false, message: 'Open the capture from this dashboard.' });
        const { engagement, ...selection } = await readJsonBody(req);
        if (typeof engagement !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(engagement) || engagement.length > 63) {
          return sendJson(res, 400, { ok: false, message: 'Select a valid engagement.' });
        }
        const result = await runEngagement(['page_observation', engagement], { RIG_PAGE_SELECTION: JSON.stringify(selection) });
        return sendJson(res, result.ok ? 200 : (result.status ?? (result.state === 'busy' ? 409 : 503)), result);
      }

      if (req.method === 'GET' && pathname === '/api/engagements/scope') {
        const slug = url.searchParams.get('engagement')?.trim() || undefined;
        const result = await runEngagement(slug ? ['read_scope', slug] : ['read_scope']);
        sendJson(res, result.ok ? 200 : 400, result);
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/api/cases/')) {
        const id = decodeURIComponent(pathname.slice('/api/cases/'.length));
        if (!validRecordId(id)) return sendJson(res, 400, { ok: false, message: 'Invalid case ID.' });
        const cases = await readCases();
        const found = cases.items.find((c) => c.id === id);
        if (!found) return sendJson(res, 404, { ok: false, message: 'Case not found.' });
        sendJson(res, 200, { ok: true, item: found });
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/api/agents')) {
        // Transcripts hold whatever an agent read or ran, so only the dashboard's own loopback
        // address may read them.
        if (!isLoopbackHost(req.headers.host)) {
          return sendJson(res, 403, { ok: false, message: 'Agent sessions are only served to the dashboard.' });
        }
        if (pathname === '/api/agents') return sendJson(res, 200, { ok: true, ...await agents.list() });
        if (pathname === '/api/agents/live') return sendJson(res, 200, { ok: true, ...await agents.live() });
        if (pathname === '/api/agents/roles') return sendJson(res, 200, { ok: true, ...await roles.list() });
        if (pathname === '/api/agents/session') {
          const id = url.searchParams.get('id') ?? '';
          if (!SESSION_ID.test(id)) return sendJson(res, 400, { ok: false, message: 'Invalid session id.' });
          const found = await agents.session(id, url.searchParams.get('v') ?? undefined);
          if (!found) return sendJson(res, 404, { ok: false, message: 'No such agent session.' });
          return sendJson(res, 200, { ok: true, ...found });
        }
      }

      if (req.method === 'PUT' && pathname.startsWith('/api/agents/roles/')) {
        if (!isLoopbackHost(req.headers.host) || !isLoopbackOrigin(req.headers.origin)) {
          return sendJson(res, 403, { ok: false, message: 'Cross-origin requests are not allowed.' });
        }
        const slug = decodeURIComponent(pathname.slice('/api/agents/roles/'.length));
        const body = await readJsonBody(req);
        const role = await roles.save(slug, body.content);
        return sendJson(res, 200, { ok: true, role });
      }

      if (req.method === 'GET' && pathname === '/api/map') {
        if (!isLoopbackHost(req.headers.host)) {
          return sendJson(res, 403, { ok: false, message: 'Application map is only served to the dashboard.' });
        }
        const hydraHealth = await mapStore.ready().catch(() => ({ ok: false, nodeReady: false, indexerReady: false }));
        let engagement = url.searchParams.get('engagement')?.trim() || null;
        if (!engagement) {
          const listResult = await runEngagement(['list']);
          engagement = listResult.active ?? null;
        }
        if (!engagement) {
          return sendJson(res, 200, { ok: true, engagement: null, hydra: hydraHealth, baseline: null });
        }
        if (!hydraHealth.ok) {
          return sendJson(res, 200, { ok: true, engagement, hydra: hydraHealth, baseline: null, message: 'HydraDB is not ready.' });
        }
        const baseline = await mapStore.readBaseline(engagement);
        return sendJson(res, 200, { ok: true, engagement, hydra: hydraHealth, baseline });
      }

      if (req.method === 'POST' && pathname === '/api/map/sync-scope') {
        if (!isLoopbackHost(req.headers.host) || !isLoopbackOrigin(req.headers.origin)) {
          return sendJson(res, 403, { ok: false, message: 'Cross-origin requests are not allowed.' });
        }
        const body = await readJsonBody(req);
        const engagement = typeof body.engagement === 'string' && body.engagement.trim() ? body.engagement.trim() : undefined;
        const synced = await mapStore.syncBaseline(engagement);
        return sendJson(res, synced.ok ? 200 : 400, synced);
      }

      if (req.method === 'GET' && pathname === '/api/terminal/sessions') {
        sendJson(res, 200, { ok: true, sessions: await tmux.list() });
        return;
      }

      if (req.method === 'POST' && pathname.startsWith('/api/terminal/sessions')) {
        if (!isLoopbackOrigin(req.headers.origin)) {
          return sendJson(res, 403, { ok: false, message: 'Cross-origin requests are not allowed.' });
        }
        const body = await readJsonBody(req);
        if (pathname === '/api/terminal/sessions') {
          return sendJson(res, 200, { ok: true, session: await tmux.create(body.name) });
        }
        if (pathname === '/api/terminal/sessions/rename') {
          const newName = typeof body.newName === 'string' ? body.newName.trim() : body.newName;
          return sendJson(res, 200, { ok: true, session: await tmux.rename(body.name, newName) });
        }
        if (pathname === '/api/terminal/sessions/terminate') {
          await tmux.terminate(body.name);
          return sendJson(res, 200, { ok: true, terminated: body.name });
        }
      }

      if (req.method === 'POST' && pathname.startsWith('/api/engagements/')) {
        if (!isLoopbackOrigin(req.headers.origin)) {
          return sendJson(res, 403, { ok: false, message: 'Cross-origin requests are not allowed.' });
        }
        const body = await readJsonBody(req);
        const slug = typeof body.engagement === 'string' ? body.engagement.trim() : undefined;
        let args;
        if (pathname === '/api/engagements/prepare') {
          if (!slug) return sendJson(res, 400, { ok: false, message: 'Engagement name is required.' });
          args = ['prepare', slug];
        } else if (pathname === '/api/engagements/switch') {
          if (!slug) return sendJson(res, 400, { ok: false, message: 'Engagement name is required.' });
          args = ['switch', slug];
        } else if (pathname === '/api/engagements/read-scope') {
          args = slug ? ['read_scope', slug] : ['read_scope'];
        } else if (pathname === '/api/engagements/clear-active') {
          args = ['clear-active'];
        } else if (pathname === '/api/engagements/archive') {
          if (!slug) return sendJson(res, 400, { ok: false, message: 'Engagement name is required.' });
          args = ['archive', slug];
        } else if (pathname === '/api/engagements/scope') {
          if (!Array.isArray(body.allowlist) || !Array.isArray(body.denylist)) {
            return sendJson(res, 400, { ok: false, message: 'allowlist and denylist arrays are required.' });
          }
          args = slug ? ['set_scope', slug] : ['set_scope'];
          const result = await runEngagement(args, {
            RIG_SCOPE_JSON: JSON.stringify({ allowlist: body.allowlist, denylist: body.denylist }),
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        } else {
          return sendJson(res, 404, { ok: false, message: 'Unknown engagement action.' });
        }
        const result = await runEngagement(args);
        sendJson(res, result.ok ? 200 : 400, result);
        return;
      }

      sendJson(res, 404, { ok: false, message: 'Not found.' });
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 500;
      sendJson(res, status, { ok: false, message: error?.message ?? 'Internal server error.' });
    }
  });
  attachTerminalWebSocket(server, { tmux, spawnShell: options.spawnShell });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.RIG_UI_HOST ?? '127.0.0.1';
  const port = Number(process.env.RIG_UI_PORT ?? 9091);
  if (!['127.0.0.1', 'localhost', '::1'].includes(host)) {
    console.error('rig-ui refuses to bind a non-loopback host.');
    process.exit(1);
  }
  const server = createUiServer();
  server.listen(port, host, () => {
    console.log(`rig-ui listening on http://${host}:${port}`);
  });
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
