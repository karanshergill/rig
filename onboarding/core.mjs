import * as fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export const DEFAULT_ROOT = '/home/me/rig';
export const INSTANCE_URL = 'http://127.0.0.1:8081';
export const SCHEMA_VERSION = 1;

export class OnboardingError extends Error {
  constructor(code, message, state = 'error') {
    super(message);
    this.name = 'OnboardingError';
    this.code = code;
    this.state = state;
  }
}

export function pathsFor(root = DEFAULT_ROOT) {
  const base = path.resolve(root);
  return {
    root: base,
    workspaces: path.join(base, 'workspaces'),
    state: path.join(base, 'state'),
    active: path.join(base, 'state', 'active-engagement.json'),
    archivedWorkspaces: path.join(base, 'state', 'archived-workspaces'),
    lock: path.join(base, 'state', 'engagement-onboarding.lock'),
    cache: path.join(base, 'config', 'caido-sdk-token.json'),
  };
}

function checkSlug(value) {
  if (typeof value !== 'string' || value.length > 63 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new OnboardingError('INVALID_ENGAGEMENT', 'Use an engagement name of 1–63 lowercase letters and numbers, with single hyphens between words.');
  }
  return value;
}

function normalizePatterns(list, label) {
  if (!Array.isArray(list)) {
    throw new OnboardingError('INVALID_SCOPE', `${label} must be an array of host/glob patterns.`);
  }
  if (list.length > 256) {
    throw new OnboardingError('INVALID_SCOPE', `${label} may contain at most 256 patterns.`);
  }
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (typeof raw !== 'string') throw new OnboardingError('INVALID_SCOPE', `Every ${label} entry must be a string.`);
    const value = raw.trim();
    if (!value) continue;
    if (value.length > 256 || /[\x00-\x1f\x7f\s]/.test(value)) {
      throw new OnboardingError('INVALID_SCOPE', `Invalid ${label} pattern: ${value.slice(0, 64)}`);
    }
    if (!seen.has(value)) {
      seen.add(value);
      out.push(value);
    }
  }
  return out;
}

async function readJson(filename) {
  try {
    return JSON.parse(await fs.readFile(filename, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    if (error instanceof SyntaxError) {
      throw new OnboardingError('INVALID_METADATA', `The JSON in ${filename} is invalid. Existing files were preserved.`);
    }
    throw error;
  }
}

async function writeJson(filename, value) {
  await fs.mkdir(path.dirname(filename), { recursive: true, mode: 0o700 });
  const temporary = `${filename}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
    await fs.rename(temporary, filename);
  } finally {
    await fs.unlink(temporary).catch((error) => { if (error.code !== 'ENOENT') throw error; });
  }
}

export async function cacheIsUsable(filename) {
  try {
    const stat = await fs.lstat(filename);
    if (!stat.isFile()) return false;
    const cache = JSON.parse(await fs.readFile(filename, 'utf8'));
    return typeof cache?.accessToken === 'string' && cache.accessToken.length > 0;
  } catch (error) {
    if (['ENOENT', 'EACCES'].includes(error.code) || error instanceof SyntaxError) return false;
    throw error;
  }
}

function authFailure(error) {
  return ['AuthorizationUserError', 'TokenRefreshError', 'AuthenticationError'].includes(error?.constructor?.name)
    || ['AuthorizationUserError', 'TokenRefreshError', 'AuthenticationError'].includes(error?.name);
}

function authNeeded() {
  return new OnboardingError('NEEDS_AUTH', 'The workspace is prepared, but the rig needs Caido API authentication. In the VPS terminal as me, run `rig-engagement login`, approve the Caido login in your browser, then repeat this command.', 'needs_auth');
}

function validateMetadata(metadata, slug, workspace) {
  const idValid = (id) => id === null || (typeof id === 'string' && id.length > 0);
  if (!metadata || typeof metadata !== 'object' || metadata.schemaVersion !== SCHEMA_VERSION || metadata.engagement !== slug
      || metadata.workspace !== workspace || metadata.caido?.instanceUrl !== INSTANCE_URL
      || !idValid(metadata.caido?.projectId) || !idValid(metadata.caido?.scopeId)
      || (metadata.caido.scopeId !== null && metadata.caido.projectId === null)
      || typeof metadata.state !== 'string' || typeof metadata.createdAt !== 'string'
      || typeof metadata.updatedAt !== 'string') {
    throw new OnboardingError('INVALID_METADATA', `The saved engagement metadata for ${slug} does not match this workspace and Caido instance. Existing bindings were preserved.`);
  }
}

function uniqueByName(items, name, kind) {
  const matches = items.filter((item) => item.name === name);
  if (matches.length > 1) {
    throw new OnboardingError('AMBIGUOUS_NAME', `Caido contains multiple ${kind}s named ${name}. Choose the intended native ID before continuing; none was changed.`);
  }
  return matches[0];
}

function publicContext(context) {
  if (!context.metadata) return {};
  const { engagement, workspace, caido } = context.metadata;
  return { engagement, workspace, caido: { ...caido } };
}

/** Native SDK adapter is injected so tests never contact Caido or a target. */
export async function runCommand(command, argument, options = {}) {
  const paths = pathsFor(options.root);
  const now = options.now ?? (() => new Date().toISOString());
  const context = { metadata: undefined, operation: command };
  const progress = () => options.onProgress?.({ ...publicContext(context), operation: context.operation });
  const result = (state, message, extra = {}) => ({ ok: true, state, message, ...publicContext(context), ...extra });
  const save = async (state = context.metadata.state) => {
    context.metadata.state = state;
    context.metadata.updatedAt = now();
    await writeJson(path.join(context.metadata.workspace, 'engagement.json'), context.metadata);
    progress();
  };

  const connect = async (interactive = false) => {
    context.operation = 'authenticate with Caido';
    progress();
    if (!interactive && !await cacheIsUsable(paths.cache)) throw authNeeded();
    if (typeof options.createClient !== 'function') throw new OnboardingError('MISSING_CLIENT', 'The native Caido client adapter is unavailable.');
    const client = await options.createClient({ instanceUrl: INSTANCE_URL, cachePath: paths.cache, interactive });
    await client.connect({ ready: { interval: 500, retries: 3, timeout: 3000 } });
    const viewer = await client.user.viewer();
    if (viewer.kind === 'GuestUser') throw authNeeded();
    return { client, viewer };
  };

  const loadEngagement = async (create) => {
    let slug = argument;
    if (!slug && !create) slug = (await readJson(paths.active))?.engagement;
    if (!slug) {
      if (create) throw new OnboardingError('ENGAGEMENT_REQUIRED', 'Choose an engagement name, for example: rig-engagement prepare clever.');
      throw new OnboardingError('NO_ACTIVE_ENGAGEMENT', 'No engagement is active yet. Run `rig-engagement prepare clever`, or supply the name of an existing engagement.', 'no_engagement');
    }
    slug = checkSlug(slug);
    const workspace = path.join(paths.workspaces, slug);
    const filename = path.join(workspace, 'engagement.json');
    if (create) await fs.mkdir(workspace, { recursive: true, mode: 0o700 });
    let metadata = await readJson(filename);
    if (!metadata) {
      if (!create) throw new OnboardingError('UNKNOWN_ENGAGEMENT', `No saved workspace exists for ${slug}. Run \`rig-engagement prepare ${slug}\` first.`);
      metadata = {
        schemaVersion: SCHEMA_VERSION,
        engagement: slug,
        workspace,
        caido: { instanceUrl: INSTANCE_URL, projectId: null, scopeId: null },
        state: 'created',
        createdAt: now(),
        updatedAt: now(),
      };
    } else {
      validateMetadata(metadata, slug, workspace);
    }
    context.metadata = metadata;
    if (create) {
      await save();
      await writeJson(paths.active, { engagement: slug });
    }
    progress();
    return metadata;
  };

  const selectProject = async (client, projectId, writable = false) => {
    context.operation = 'open the bound Caido project';
    progress();
    const projects = await client.project.list();
    const project = projects.find((item) => item.id === projectId);
    if (!project) throw new OnboardingError('MISSING_BOUND_PROJECT', 'The saved Caido project ID no longer exists. The rig preserved the binding and did not create a replacement.');
    if (project.status !== 'READY' || (writable && project.readOnly)) {
      throw new OnboardingError('PROJECT_UNAVAILABLE', `Caido project ${project.name} is ${project.readOnly ? 'read-only' : project.status}. Make it available in Caido, then retry; the binding was preserved.`);
    }
    const selected = await client.project.select(projectId);
    if (selected.id !== projectId || selected.status !== 'READY' || (writable && selected.readOnly)) {
      throw new OnboardingError('PROJECT_SELECTION_FAILED', 'Caido did not open the expected project in a usable state. Existing bindings were preserved.');
    }
    return selected;
  };

  try {
    if (!['prepare', 'read_scope', 'set_scope', 'status', 'login', 'list', 'switch', 'clear-active', 'archive'].includes(command)) {
      throw new OnboardingError('USAGE', 'Use: rig-engagement prepare <name> | read_scope [name] | status [name] | list | switch <name> | clear-active | archive <name> | login.');
    }
    if (command === 'list') {
      if (argument !== undefined) throw new OnboardingError('USAGE', 'Use: rig-engagement list.');
      const active = (await readJson(paths.active))?.engagement ?? null;
      const entries = await fs.readdir(paths.workspaces, { withFileTypes: true }).catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });
      const engagements = [];
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const slug = entry.name;
        const workspace = path.join(paths.workspaces, slug);
        const filename = path.join(workspace, 'engagement.json');
        try {
          checkSlug(slug);
          const metadata = await readJson(filename);
          if (!metadata) continue;
          validateMetadata(metadata, slug, workspace);
          engagements.push({
            engagement: slug,
            workspace,
            state: metadata.state,
            active: slug === active,
            createdAt: metadata.createdAt,
            updatedAt: metadata.updatedAt,
            caido: { ...metadata.caido },
          });
        } catch (error) {
          engagements.push({
            engagement: slug,
            workspace,
            state: 'invalid',
            active: slug === active,
            error: error instanceof OnboardingError ? error.code : 'INVALID_METADATA',
          });
        }
      }
      engagements.sort((a, b) => (b.active - a.active) || a.engagement.localeCompare(b.engagement));
      const archivedEntries = await fs.readdir(paths.archivedWorkspaces, { withFileTypes: true }).catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });
      const archived = archivedEntries.filter((e) => e.isDirectory()).map((e) => e.name).sort().reverse();
      return {
        ok: true,
        state: 'listed',
        message: `Found ${engagements.length} engagement(s)${active ? `; active: ${active}` : '; none active'}.`,
        active,
        engagements,
        archived,
      };
    }
    if (command === 'clear-active') {
      if (argument !== undefined) throw new OnboardingError('USAGE', 'Use: rig-engagement clear-active.');
      const previous = (await readJson(paths.active))?.engagement ?? null;
      await fs.unlink(paths.active).catch((error) => { if (error.code !== 'ENOENT') throw error; });
      return {
        ok: true,
        state: 'no_engagement',
        message: previous ? `Cleared active engagement (${previous}). Workspaces were preserved.` : 'No active engagement was set.',
        previous,
      };
    }
    if (command === 'archive') {
      if (!argument) throw new OnboardingError('ENGAGEMENT_REQUIRED', 'Specify an engagement name to archive.');
      const slug = checkSlug(argument);
      const workspace = path.join(paths.workspaces, slug);
      const stat = await fs.lstat(workspace).catch((error) => {
        if (error.code === 'ENOENT') throw new OnboardingError('UNKNOWN_ENGAGEMENT', `No saved workspace exists for ${slug}.`);
        throw error;
      });
      if (!stat.isDirectory()) throw new OnboardingError('INVALID_METADATA', `Workspace path for ${slug} is not a directory.`);
      await fs.mkdir(paths.archivedWorkspaces, { recursive: true, mode: 0o700 });
      const stamp = now().replace(/[:.]/g, '-');
      const archivedTo = path.join(paths.archivedWorkspaces, `${slug}-${stamp}`);
      await fs.rename(workspace, archivedTo);
      const active = (await readJson(paths.active))?.engagement ?? null;
      let clearedActive = false;
      if (active === slug) {
        await fs.unlink(paths.active).catch((error) => { if (error.code !== 'ENOENT') throw error; });
        clearedActive = true;
      }
      return {
        ok: true,
        state: 'archived',
        message: `Archived engagement ${slug} to ${archivedTo}.${clearedActive ? ' Cleared active engagement.' : ''} Caido project and Beads history were preserved.`,
        engagement: slug,
        archivedTo,
        clearedActive,
      };
    }
    if (command === 'switch') {
      if (!argument) throw new OnboardingError('ENGAGEMENT_REQUIRED', 'Specify an existing engagement name to switch to.');
      const metadata = await loadEngagement(false);
      await writeJson(paths.active, { engagement: metadata.engagement });
      let caidoSelected = false;
      if (metadata.caido.projectId && typeof options.createClient === 'function' && await cacheIsUsable(paths.cache)) {
        try {
          const { client } = await connect();
          await selectProject(client, metadata.caido.projectId);
          caidoSelected = true;
        } catch {
          caidoSelected = false;
        }
      }
      return result(metadata.state, `Active engagement switched to ${metadata.engagement}.${caidoSelected ? ' Selected bound Caido project.' : ' Local active pointer updated; Caido project was not switched.'}`, { caidoSelected });
    }
    if (command === 'login') {
      if (argument !== undefined) throw new OnboardingError('USAGE', 'Use: rig-engagement login.');
      await fs.mkdir(path.dirname(paths.cache), { recursive: true, mode: 0o700 });
      const cacheStat = await fs.lstat(paths.cache).catch((error) => { if (error.code === 'ENOENT') return undefined; throw error; });
      if (cacheStat && !cacheStat.isFile()) throw new OnboardingError('INVALID_CACHE_PATH', 'The Caido token-cache path must be a regular file. No credentials were changed.');
      let session;
      try {
        session = await connect(true);
      } catch (error) {
        if (!authFailure(error) || !cacheStat) throw error;
        // Only explicit login may replace a cache which native authentication rejected.
        await fs.unlink(paths.cache);
        session = await connect(true);
      }
      if (!await cacheIsUsable(paths.cache)) throw new OnboardingError('CACHE_NOT_SAVED', 'Caido accepted the login, but its SDK did not save a usable token cache. Check that me can write the rig config directory, then run login again.');
      await fs.chmod(paths.cache, 0o600);
      return result('authenticated', 'Caido API authentication is ready. Repeat the engagement command that requested login.', { caido: { instanceUrl: INSTANCE_URL }, viewerKind: session.viewer.kind });
    }

    const metadata = await loadEngagement(command === 'prepare');
    if (command === 'status') {
      return result(metadata.state, `Engagement ${metadata.engagement} is ${metadata.state}. This status is local; use read_scope to read the live Caido scope.`, { createdAt: metadata.createdAt, updatedAt: metadata.updatedAt });
    }

    const { client } = await connect();
    let project;
    if (command === 'prepare') {
      context.operation = 'resolve the Caido project';
      progress();
      if (metadata.caido.projectId === null) {
        let projects = await client.project.list();
        project = uniqueByName(projects, metadata.engagement, 'project');
        if (!project) {
          try {
            project = await client.project.create({ name: metadata.engagement, temporary: false });
          } catch (error) {
            if (error?.constructor?.name !== 'NameTakenUserError' && error?.name !== 'NameTakenUserError') throw error;
            projects = await client.project.list();
            project = uniqueByName(projects, metadata.engagement, 'project');
            if (!project) throw error;
          }
        }
        if (project.temporary) throw new OnboardingError('TEMPORARY_PROJECT', `Caido project ${project.name} is temporary. Save it in Caido before onboarding so its native ID remains persistent.`);
        metadata.caido.projectId = project.id;
        await save('preparing');
      }
      project = await selectProject(client, metadata.caido.projectId, true);
      if (project.temporary) throw new OnboardingError('TEMPORARY_PROJECT', `The bound Caido project ${project.name} is temporary. Save it in Caido before continuing.`);
      context.operation = 'resolve the native Caido scope';
      progress();
      let scope;
      if (metadata.caido.scopeId !== null) {
        scope = await client.scope.get(metadata.caido.scopeId);
        if (!scope) throw new OnboardingError('MISSING_BOUND_SCOPE', 'The saved Caido scope ID no longer exists in the bound project. The rig preserved the binding and did not create a replacement.');
      } else {
        scope = uniqueByName(await client.scope.list(), metadata.engagement, 'scope');
        if (!scope) scope = await client.scope.create({ name: metadata.engagement, allowlist: [], denylist: [] });
        metadata.caido.scopeId = scope.id;
        await save('preparing');
      }
      await save('awaiting_scope');
      return result('awaiting_scope', `Workspace selected. In Caido → project ${project.name} → Scopes → preset ${scope.name}, populate or review In Scope and Out of Scope, click Save, then reply exactly “Scope ready”. The rig is paused at onboarding.`, { project: { id: project.id, name: project.name }, scope: { id: scope.id, name: scope.name } });
    }

    if (!metadata.caido.projectId || !metadata.caido.scopeId) {
      throw new OnboardingError('PREPARATION_INCOMPLETE', `Engagement preparation is incomplete. Run \`rig-engagement prepare ${metadata.engagement}\` to resume it.`);
    }
    project = await selectProject(client, metadata.caido.projectId);
    context.operation = 'read the live Caido scope';
    progress();
    const scope = await client.scope.get(metadata.caido.scopeId);
    if (!scope) throw new OnboardingError('MISSING_BOUND_SCOPE', 'The saved Caido scope ID no longer exists in the bound project. The binding was preserved.');
    if (command === 'set_scope') {
      const allowlist = normalizePatterns(options.scope?.allowlist, 'In Scope');
      const denylist = normalizePatterns(options.scope?.denylist, 'Out of Scope');
      context.operation = 'update the native Caido scope';
      progress();
      const updated = await client.scope.update(metadata.caido.scopeId, { name: scope.name, allowlist, denylist });
      const liveScope = { id: updated.id, name: updated.name, allowlist: [...updated.allowlist], denylist: [...updated.denylist], indexed: updated.indexed };
      const state = liveScope.allowlist.length ? 'scope_reviewed' : 'awaiting_scope';
      await save(state);
      const message = state === 'scope_reviewed'
        ? `Updated Caido scope ${updated.name} in project ${project.name}: ${liveScope.allowlist.length} inclusion pattern(s), ${liveScope.denylist.length} exclusion pattern(s). Caido→JXScout filtering uses this scope immediately.`
        : `Updated Caido scope ${updated.name} in project ${project.name} with no inclusion patterns. Onboarding remains awaiting_scope.`;
      return result(state, message, { project: { id: project.id, name: project.name }, scope: liveScope, updatedAt: metadata.updatedAt });
    }
    const liveScope = { id: scope.id, name: scope.name, allowlist: [...scope.allowlist], denylist: [...scope.denylist], indexed: scope.indexed };
    const state = liveScope.allowlist.length ? 'scope_reviewed' : 'awaiting_scope';
    await save(state);
    await writeJson(paths.active, { engagement: metadata.engagement });
    const message = state === 'scope_reviewed'
      ? `Read the saved scope ${scope.name} from Caido project ${project.name}: ${liveScope.allowlist.length} inclusion pattern(s), ${liveScope.denylist.length} exclusion pattern(s). Review the live scope summary. Onboarding is paused for your approval of the next step.`
      : `Caido scope ${scope.name} has no inclusion patterns saved yet. In Caido → project ${project.name} → Scopes → preset ${scope.name}, populate In Scope and Out of Scope, click Save, then reply “Scope ready”. Onboarding remains paused; this is not a traffic-blocking rule.`;
    return result(state, message, { project: { id: project.id, name: project.name }, scope: liveScope, ...(state === 'scope_reviewed' && { updatedAt: metadata.updatedAt }) });
  } catch (error) {
    if (authFailure(error)) error = authNeeded();
    if (error instanceof OnboardingError) {
      if (error.state === 'needs_auth' && context.metadata) await save('needs_auth').catch(() => {});
      return { ok: false, state: error.state, message: error.message, ...publicContext(context), error: { code: error.code, operation: context.operation } };
    }
    // Never serialize upstream error messages: they may contain headers or tokens.
    const type = /^[A-Za-z0-9_]+$/.test(error?.constructor?.name ?? '') ? error.constructor.name : 'Error';
    const code = typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? error.code : 'OPERATION_FAILED';
    return { ok: false, state: 'error', message: `Could not ${context.operation} (${type}). Existing workspace bindings were preserved. Check Caido and local file access, then retry.`, ...publicContext(context), error: { code, type, operation: context.operation } };
  }
}
