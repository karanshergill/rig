#!/usr/bin/env node
import * as fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pathsFor, runCommand } from './core.mjs';
import { createNativeClient } from './native.mjs';
import { selectedCollectionBinding } from './case-file.mjs';
import { inspectJxscoutRuntime } from './jxscout-runtime.mjs';
import { publicJxscoutState, jxscoutDiagnostic } from './jxscout-selection.mjs';
import { syncJxscoutCollection } from './jxscout-switch.mjs';

const argv = process.argv.slice(2);
const worker = argv[0] === '--lock-held';
if (worker) argv.shift();
const [command, argument, ...extra] = argv;
const root = process.env.RIG_ROOT;
const paths = pathsFor(root);
let finished = false;

function finish(result, code = result.ok ? 0 : 1) {
  if (finished) return;
  finished = true;
  // SDK 0.5.3 has no public dispose. Exit only after flushing the one result;
  // the OS then closes all SDK sockets and the inherited flock descriptor.
  process.stdout.write(`${JSON.stringify(result)}\n`, () => process.exit(code));
}

if (!worker) {
  try {
    await fs.mkdir(paths.state, { recursive: true, mode: 0o700 });
    // The overview refresh and receipt lookup are readers. Let them coexist and
    // briefly wait for a project change already in progress; never weaken a writer's lock.
    const lockMode = command === 'list' || command === 'page_observation'
      ? ['--shared', '--timeout', '5'] : ['--exclusive', '--nonblock'];
    const child = spawn('flock', [
      '--no-fork', ...lockMode, '--conflict-exit-code', '73',
      paths.lock, process.execPath, fileURLToPath(import.meta.url), '--lock-held', ...argv,
    ], { stdio: 'inherit', env: process.env });
    const relay = (signal) => child.kill(signal);
    process.on('SIGINT', () => relay('SIGINT'));
    process.on('SIGTERM', () => relay('SIGTERM'));
    child.on('error', () => finish({ ok: false, state: 'error', message: 'The rig needs the Linux flock command to serialize onboarding. Install util-linux, then retry.', error: { code: 'LOCK_UNAVAILABLE' } }));
    child.on('exit', (code, signal) => {
      if (code === 73) return finish({ ok: false, state: 'busy', message: 'Another engagement command is running. Wait for it to finish, then retry.', error: { code: 'ONBOARDING_BUSY' } });
      if (!finished) process.exit(code ?? (signal ? 1 : 0));
    });
  } catch {
    finish({ ok: false, state: 'error', message: 'Cannot create the rig state directory. Run as me and check rig directory ownership.', error: { code: 'STATE_UNAVAILABLE' } });
  }
} else if (command === 'page_observation') {
  // The SDK has no public dispose; like the other helpers, this one exits after flushing.
  // The flock prevents RIG switching its own binding mid-read. This operation never selects
  // a Caido project, creates a request, or authorizes a review.
  const { ObservationError, readPageObservation } = await import('./page-observation.mjs');
  try {
    let selection;
    try { selection = JSON.parse(process.env.RIG_PAGE_SELECTION ?? '{}'); }
    catch { throw new ObservationError(400, 'Invalid document selection.'); }
    if (extra.length > 1 || (extra.length && selection?.requestId !== undefined)) throw new ObservationError(400, 'Conflicting document selection.');
    if (extra.length) selection = { ...selection, requestId: extra[0] };
    finish({ ok: true, ...await readPageObservation(root, argument, selection) });
  } catch (error) {
    // Native errors can include HTTP content: never serialize them into the result.
    finish(error instanceof ObservationError
      ? { ok: false, status: error.status, message: error.message }
      : { ok: false, status: 503, message: 'The native Caido response could not be read. Check the local service and login.' });
  }
} else {
  process.umask(0o077);
  let context = {};
  let prepared;
  const timeoutMs = command === 'login' ? 300000 : 45000;
  const timer = setTimeout(() => finish(prepared ? {
    ...prepared, jxscout: 'unverified', message: `${prepared.message}\n${jxscoutDiagnostic('unverified')}`,
  } : {
    ok: false,
    state: command === 'login' ? 'needs_auth' : 'error',
    message: command === 'login'
      ? 'Caido login timed out after five minutes. Run `rig-engagement login` again when you are ready to approve it.'
      : 'The engagement operation timed out. Any saved native IDs were preserved; retry the same command to resume.',
    ...context,
    error: { code: 'TIMEOUT' },
  }), timeoutMs);
  const interrupted = () => finish({ ok: false, state: 'interrupted', message: 'The engagement command was interrupted. Saved workspace bindings were preserved.', ...context, error: { code: 'INTERRUPTED' } }, 130);
  process.on('SIGINT', interrupted);
  process.on('SIGTERM', interrupted);
  let scopeInput;
  let usageError = extra.length > 0;
  if (command === 'set_scope' && !usageError) {
    try {
      scopeInput = JSON.parse(process.env.RIG_SCOPE_JSON ?? '');
    } catch {
      usageError = true;
    }
  }
  const result = usageError
    ? { ok: false, state: 'error', message: 'Use: rig-engagement prepare <name> | read_scope [name] | set_scope [name] (with RIG_SCOPE_JSON) | status [name] | list | switch <name> | clear-active | archive <name> | login.', error: { code: 'USAGE' } }
    : await runCommand(command, argument, { root, scope: scopeInput, createClient: createNativeClient, onProgress: (value) => { context = value; } });
  if ((command === 'prepare' || command === 'switch') && result.ok && result.engagement && result.workspace) {
    const sync = await syncJxscoutCollection(paths.root, result.engagement, result.workspace, { caido: result.caido }).catch(() => ({ ok: false, switched: false, reason: 'sync_error' }));
    result.jxscoutSync = { switched: Boolean(sync.switched), reason: sync.reason };
  }
  if (command === 'prepare' && result.ok) {
    // A slow diagnostic must not turn a completed native selection into a failure.
    prepared = result;
    const { engagement, workspace, caido } = result;
    const binding = caido.projectId === result.project.id && caido.scopeId === result.scope.id
      ? await selectedCollectionBinding({ engagement, workspace, ...caido }) : null;
    const state = await inspectJxscoutRuntime(binding).catch(() => 'unverified');
    result.jxscout = publicJxscoutState(state);
    result.message += `\n${jxscoutDiagnostic(result.jxscout)}`;
  }
  clearTimeout(timer);
  finish(result);
}
