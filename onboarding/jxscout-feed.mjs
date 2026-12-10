#!/usr/bin/env node
// Optional RIG feed writer for local file revisions and analyzer matches.
// Installing this file does not subscribe it to events. Leave it unregistered
// unless the operator explicitly asks to enable it. See “Optional RIG feed
// hook” in ../docs/rig-caido-jxscout.md for the record format and limits.
//
// JXScout passes the event payload as JSON on stdin and sets
// JXSCOUT_PROJECT_NAME and JXSCOUT_PROJECT_DIR. Nothing here contacts the network
// or calls a model. A project that is not bound to a RIG workspace is ignored.
import { createHash } from 'node:crypto';
import { mkdir, open, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const MAX_MATCHES = 500;
const MAX_VALUE = 300;
const DEDUPE_TAIL_BYTES = 64 * 1024;
const WORKSPACES_ROOT = '/home/me/rig/workspaces';

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}

// The engagement whose collection.json names this JXScout project and directory.
export async function resolveFeed(root, project, projectDir) {
  if (typeof project !== 'string' || !project.trim() || typeof projectDir !== 'string' || !projectDir) return null;
  let names;
  try {
    names = await readdir(root);
  } catch {
    return null;
  }
  const wanted = path.resolve(projectDir);
  for (const name of names.sort()) {
    let collection;
    try {
      collection = JSON.parse(await readFile(path.join(root, name, 'collection.json'), 'utf8'));
    } catch {
      continue;
    }
    const jx = collection?.jxscout;
    if (jx?.projectName === project && typeof jx.workingDirectory === 'string' && path.resolve(jx.workingDirectory) === wanted) {
      const workspace = path.join(root, name);
      return { workspace, engagement: name, dir: path.join(workspace, 'jxscout-feed'), feed: path.join(workspace, 'jxscout-feed', 'feed.jsonl') };
    }
  }
  return null;
}

function relativePath(projectDir, filePath) {
  if (typeof filePath !== 'string' || !path.isAbsolute(filePath)) return null;
  const rel = path.relative(path.resolve(projectDir), path.resolve(filePath));
  return rel.startsWith('..') || path.isAbsolute(rel) ? filePath : rel;
}

async function describeFile(projectDir, filePath, extra = {}) {
  const absPath = path.resolve(filePath);
  let size = null;
  let digest = null;
  try {
    const info = await stat(absPath);
    if (info.isFile()) {
      size = info.size;
      digest = sha256(await readFile(absPath));
    }
  } catch {
    // A file can be removed between the event and this hook; keep the path.
  }
  return { path: relativePath(projectDir, absPath) ?? absPath, absPath, sha256: digest, size, ...extra };
}

export async function buildRecords(event, payload, { project, projectDir }) {
  if (!payload || typeof payload !== 'object') return [];
  const at = new Date().toISOString();
  const records = [];
  const emit = (record) => records.push({
    v: 1,
    at,
    event,
    project,
    ...record,
    dedupe: sha256(canonical({ event, project, file: record.file, matches: record.matches ?? null })),
  });

  if (event === 'js_file_saved' || event === 'js_file_updated' || event === 'js_file_beautified') {
    const filePath = payload.file_path ?? payload.new_file_path;
    if (!filePath) return [];
    emit({
      file: await describeFile(projectDir, filePath, { source: payload.source ?? null, url: payload.url ?? null }),
      previous: payload.previous_file_path ? relativePath(projectDir, payload.previous_file_path) : null,
    });
  } else if (event === 'html_file_saved' || event === 'html_file_updated' || event === 'html_file_beautified') {
    const filePath = payload.file_path ?? payload.new_file_path;
    if (!filePath) return [];
    emit({
      file: await describeFile(projectDir, filePath, { source: 'html', url: payload.url ?? null }),
      previous: payload.previous_file_path ? relativePath(projectDir, payload.previous_file_path) : null,
    });
  } else if (event === 'reversed_source_map_file_saved') {
    for (const filePath of Array.isArray(payload.reversed_file_paths) ? payload.reversed_file_paths : []) {
      emit({
        file: await describeFile(projectDir, filePath, { source: 'reversed_source_map', url: null,
          reversedFrom: relativePath(projectDir, payload.source_map_file_path) ?? null }),
      });
    }
  } else if (event === 'matches_created') {
    if (!payload.file_path) return [];
    const all = Array.isArray(payload.matches) ? payload.matches : [];
    const kept = all.slice(0, MAX_MATCHES).map((m) => {
      const value = typeof m?.match_value === 'string' ? m.match_value : '';
      const start = m?.position?.start ?? {};
      const end = m?.position?.end ?? {};
      return {
        kind: typeof m?.match_kind === 'string' ? m.match_kind : null,
        value: value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE)}…` : value,
        valueSha256: sha256(value),
        valueLength: value.length,
        line: Number.isInteger(start.line) ? start.line : null,
        column: Number.isInteger(start.column) ? start.column : null,
        endLine: Number.isInteger(end.line) ? end.line : null,
        endColumn: Number.isInteger(end.column) ? end.column : null,
      };
    });
    emit({
      file: await describeFile(projectDir, payload.file_path, { fileType: payload.file_type ?? null, url: payload.url ?? null }),
      matches: kept,
      matchCount: all.length,
      matchesTruncated: all.length > kept.length,
    });
  } else {
    return [];
  }
  return records;
}

async function recentDedupes(feed) {
  const seen = new Set();
  let handle;
  try {
    handle = await open(feed, 'r');
    const { size } = await handle.stat();
    const start = Math.max(0, size - DEDUPE_TAIL_BYTES);
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(size - start), 0, size - start, start);
    const text = buffer.subarray(0, bytesRead).toString('utf8');
    const lines = text.split('\n');
    if (start > 0) lines.shift(); // first line may be a partial record
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const record = JSON.parse(line);
        if (typeof record?.dedupe === 'string') seen.add(record.dedupe);
      } catch {
        // Ignore a torn line; the append below never rewrites history.
      }
    }
  } catch {
    return seen;
  } finally {
    await handle?.close();
  }
  return seen;
}

export async function appendRecords(feed, records) {
  if (!records.length) return 0;
  const seen = await recentDedupes(feed);
  const fresh = records.filter((record) => !seen.has(record.dedupe));
  if (!fresh.length) return 0;
  await mkdir(path.dirname(feed), { recursive: true, mode: 0o700 });
  const handle = await open(feed, 'a', 0o600);
  try {
    for (const record of fresh) await handle.write(`${JSON.stringify(record)}\n`);
    await handle.sync();
  } finally {
    await handle.close();
  }
  return fresh.length;
}

async function main() {
  const event = process.argv[2];
  if (!event) throw new Error('usage: jxscout-feed.mjs <event> (payload on stdin)');
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return 0;
  const payload = JSON.parse(raw);
  const project = process.env.JXSCOUT_PROJECT_NAME;
  const projectDir = process.env.JXSCOUT_PROJECT_DIR;
  const target = await resolveFeed(process.env.RIG_WORKSPACES_ROOT || WORKSPACES_ROOT, project, projectDir);
  if (!target) return 0; // not a RIG engagement: record nothing
  return appendRecords(target.feed, await buildRecords(event, payload, { project, projectDir }));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((written) => {
    process.exitCode = 0;
    if (written) process.stderr.write(`jxscout-feed: wrote ${written} record(s)\n`);
  }).catch((error) => {
    process.stderr.write(`jxscout-feed: ${error.stack ?? error.message}\n`);
    process.exitCode = 1; // surfaced as a failed event in JXScout
  });
}
