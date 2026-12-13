import * as fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROLE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_THINKING = new Set(['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']);
const MAX_ROLE_BYTES = 128 * 1024;
const MODEL_CACHE_MS = 60_000;

export class RoleError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function validateRoleSlug(slug) {
  if (typeof slug !== 'string' || slug.length === 0 || slug.length > 63 || !ROLE_SLUG.test(slug)) {
    throw new RoleError('INVALID_ROLE', 'Role name must be 1–63 lowercase letters, numbers, and single hyphens.');
  }
  return slug;
}

export function parseRoleMarkdown(content) {
  if (typeof content !== 'string') {
    throw new RoleError('INVALID_CONTENT', 'Role content must be a UTF-8 string.');
  }
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new RoleError('INVALID_FRONTMATTER', 'Role file must start with a YAML frontmatter block (`---`).');
  }
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) {
    throw new RoleError('INVALID_FRONTMATTER', 'Role file frontmatter is missing a closing `---` line.');
  }
  const afterClose = normalized.slice(end + 4);
  if (afterClose.length > 0 && !afterClose.startsWith('\n')) {
    throw new RoleError('INVALID_FRONTMATTER', 'Closing `---` must be on its own line.');
  }
  const rawFrontmatter = normalized.slice(4, end);
  const body = afterClose.startsWith('\n') ? afterClose.slice(1) : afterClose;
  const frontmatter = {};
  for (const rawLine of rawFrontmatter.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon <= 0) {
      throw new RoleError('INVALID_FRONTMATTER', `Invalid frontmatter line: ${line.slice(0, 64)}`);
    }
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    frontmatter[key] = value;
  }
  return { frontmatter, body };
}

export function validateRoleContent(slug, content) {
  validateRoleSlug(slug);
  if (typeof content !== 'string') {
    throw new RoleError('INVALID_CONTENT', 'Role content must be text.');
  }
  if (Buffer.byteLength(content, 'utf8') > MAX_ROLE_BYTES) {
    throw new RoleError('ROLE_TOO_LARGE', 'Role file exceeds 128 KiB.');
  }
  const { frontmatter, body } = parseRoleMarkdown(content);
  if (frontmatter.name && frontmatter.name.includes(':')) {
    throw new RoleError('INVALID_FRONTMATTER', 'Frontmatter `name` cannot contain `:`.');
  }
  if (frontmatter.thinking && !VALID_THINKING.has(frontmatter.thinking)) {
    throw new RoleError('INVALID_FRONTMATTER', `Invalid thinking level "${frontmatter.thinking}". Use one of: ${[...VALID_THINKING].join(', ')}.`);
  }
  if (frontmatter.max_turns !== undefined && frontmatter.max_turns !== '') {
    if (!/^\d+$/.test(frontmatter.max_turns)) {
      throw new RoleError('INVALID_FRONTMATTER', 'Frontmatter `max_turns` must be a non-negative integer.');
    }
  }
  return { frontmatter, body };
}

export function parsePiModelsOutput(stdout) {
  const models = [];
  const seen = new Set();
  for (const line of String(stdout ?? '').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || /^provider\s+model\b/i.test(trimmed) || /^[-=]+/.test(trimmed)) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length < 2) continue;
    const [provider, model, context] = parts;
    if (!provider || !model || provider.startsWith('(')) continue;
    const id = `${provider}/${model}`;
    if (seen.has(id)) continue;
    seen.add(id);
    models.push({ id, provider, model, context: context ?? null });
  }
  return models;
}

async function defaultListModels() {
  const piBin = process.env.RIG_PI_BIN ?? '/home/me/.local/bin/pi';
  try {
    const { stdout } = await execFileAsync(piBin, ['--list-models'], { timeout: 10_000, maxBuffer: 1024 * 1024 });
    return parsePiModelsOutput(stdout);
  } catch {
    return [];
  }
}

export function createAgentRoles(options = {}) {
  const root = options.root;
  const agentsDir = path.join(root, '.pi', 'agents');
  const fetchModels = options.listModels ?? defaultListModels;
  let cachedModels = null;
  let cachedAt = 0;

  async function availableModels() {
    if (cachedModels && Date.now() - cachedAt < MODEL_CACHE_MS) return cachedModels;
    const models = await fetchModels();
    cachedModels = models;
    cachedAt = Date.now();
    return models;
  }

  async function readRoleFile(slug) {
    validateRoleSlug(slug);
    const filePath = path.join(agentsDir, `${slug}.md`);
    const st = await fs.lstat(filePath);
    if (st.isSymbolicLink() || !st.isFile()) {
      throw new RoleError('INVALID_ROLE_FILE', 'Role file must be a regular file, not a symlink.');
    }
    if (st.size > MAX_ROLE_BYTES) {
      throw new RoleError('ROLE_TOO_LARGE', 'Role file exceeds 128 KiB.');
    }
    const content = await fs.readFile(filePath, 'utf8');
    let parsed = { frontmatter: {}, body: content };
    let parseError = null;
    try {
      parsed = parseRoleMarkdown(content);
    } catch (error) {
      parseError = error.message;
    }
    const fm = parsed.frontmatter;
    return {
      slug,
      filename: `${slug}.md`,
      relativePath: `.pi/agents/${slug}.md`,
      name: fm.name || slug,
      description: fm.description || '',
      color: fm.color || '',
      model: fm.model || '',
      thinking: fm.thinking || '',
      tools: fm.tools || '',
      maxTurns: fm.max_turns ? Number(fm.max_turns) : null,
      content,
      parseError,
      updatedAt: st.mtime.toISOString(),
    };
  }

  async function list() {
    let entries = [];
    try {
      entries = await fs.readdir(agentsDir, { withFileTypes: true });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const roles = [];
    for (const entry of entries) {
      if (!entry.name.endsWith('.md') || entry.isSymbolicLink() || !entry.isFile()) continue;
      const slug = entry.name.slice(0, -3);
      if (!ROLE_SLUG.test(slug)) continue;
      try {
        roles.push(await readRoleFile(slug));
      } catch {
        // Skip unreadable entries rather than breaking the whole list.
      }
    }
    roles.sort((a, b) => a.slug.localeCompare(b.slug));
    const models = await availableModels();
    return {
      roles,
      models,
      thinkingLevels: [...VALID_THINKING],
    };
  }

  async function save(slug, content) {
    validateRoleContent(slug, content);
    await fs.mkdir(agentsDir, { recursive: true, mode: 0o700 });
    const filePath = path.join(agentsDir, `${slug}.md`);
    const existing = await fs.lstat(filePath).catch((error) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (existing && (existing.isSymbolicLink() || !existing.isFile())) {
      throw new RoleError('INVALID_ROLE_FILE', 'Refusing to overwrite a symlink or non-regular file.');
    }
    const normalized = content.replace(/\r\n/g, '\n');
    const finalContent = normalized.endsWith('\n') ? normalized : `${normalized}\n`;
    const tmp = `${filePath}.${randomUUID()}.tmp`;
    try {
      await fs.writeFile(tmp, finalContent, { mode: 0o600, flag: 'wx' });
      await fs.rename(tmp, filePath);
    } finally {
      await fs.unlink(tmp).catch((error) => { if (error.code !== 'ENOENT') throw error; });
    }
    return readRoleFile(slug);
  }

  return { list, save, availableModels };
}
