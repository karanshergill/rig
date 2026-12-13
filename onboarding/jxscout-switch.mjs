import * as fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathsFor } from './core.mjs';

const execFileAsync = promisify(execFile);

const DEFAULT_SETTINGS_JSONC = `// Caido is the only editable target scope. Accept all assets forwarded by its plugin.
// Chunk and source-map discovery are mandatory for every collection. They are set in
// ~/.jxscout-pro/shared_project_settings.jsonc; do not override them here.
{
  "$schema": "file:///home/me/.jxscout-pro/project_settings.schema.json",
  "ingestion": {
    "scope": {
      "in_scope": [
        "*"
      ],
      "out_of_scope": [],
      "match_full_url": false
    },
    "save_assets_from_in_scope_pages": false
  },
  "http_request_ingestion": {
    "enabled": false
  }
}
`;

function validSlug(slug) {
  return typeof slug === 'string' && slug.length <= 63 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

async function defaultRunSystemctl(args) {
  try {
    const { stdout } = await execFileAsync('/usr/bin/systemctl', args, { timeout: 10000 });
    return { ok: true, stdout: stdout.trim() };
  } catch (error) {
    return { ok: false, stdout: String(error?.stdout ?? '').trim() };
  }
}

export async function syncJxscoutCollection(root, engagement, workspace, options = {}) {
  if (!validSlug(engagement)) return { ok: false, switched: false, reason: 'invalid_engagement' };
  const paths = pathsFor(root);
  const runSystemctl = options.runSystemctl ?? defaultRunSystemctl;
  const jxDir = path.join(workspace, 'jxscout');
  const settingsFile = path.join(jxDir, '.jxscout-pro', 'settings.jsonc');

  await fs.mkdir(path.dirname(settingsFile), { recursive: true, mode: 0o700 });
  await fs.mkdir(path.join(jxDir, 'static_assets'), { recursive: true, mode: 0o700 });
  try {
    await fs.writeFile(settingsFile, DEFAULT_SETTINGS_JSONC, { mode: 0o600, flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }

  const caido = options.caido;
  if (caido && [caido.instanceUrl, caido.projectId, caido.scopeId].every((v) => typeof v === 'string' && v.trim())) {
    const collectionFile = path.join(workspace, 'collection.json');
    const manifest = {
      schemaVersion: 1,
      engagement,
      status: 'ingestion_verified',
      createdAt: new Date().toISOString(),
      caido: {
        instanceUrl: caido.instanceUrl,
        projectId: caido.projectId,
        reviewedScopeId: caido.scopeId,
      },
      jxscout: {
        projectName: engagement,
        workingDirectory: jxDir,
        endpoint: 'http://127.0.0.1:3334',
        service: 'rig-jxscout.service',
        runtimeUser: 'me',
        caidoPluginMode: 'manual',
        acceptAllForwardedAssets: true,
        rawHttpSaved: false,
        chunkDiscovery: true,
        sourcemapDiscovery: true,
      },
    };
    try {
      await fs.writeFile(collectionFile, `${JSON.stringify(manifest, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }

  const envFile = path.join(paths.state, 'jxscout-active.env');
  await fs.mkdir(paths.state, { recursive: true, mode: 0o700 });
  const tmp = `${envFile}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmp, `JXSCOUT_PROJECT=${engagement}\nJXSCOUT_DIR=${jxDir}\n`, { mode: 0o600, flag: 'wx' });
    await fs.rename(tmp, envFile);
  } finally {
    await fs.unlink(tmp).catch((error) => { if (error.code !== 'ENOENT') throw error; });
  }

  const sys = await runSystemctl(['--system', 'is-active', 'rig-jxscout.service']);
  if (sys.ok && sys.stdout === 'active') {
    return { ok: true, switched: false, reason: 'system_unit_active', envFile, jxDir };
  }

  const userRestart = await runSystemctl(['--user', 'restart', 'rig-jxscout.service']);
  if (userRestart.ok) {
    return { ok: true, switched: true, reason: 'user_unit_restarted', envFile, jxDir };
  }
  return { ok: true, switched: false, reason: 'user_unit_not_ready', envFile, jxDir };
}
