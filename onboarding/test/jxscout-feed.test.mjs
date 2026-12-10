import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { appendRecords, buildRecords, resolveFeed } from '../jxscout-feed.mjs';

async function workspace() {
  const root = await mkdtemp(path.join(tmpdir(), 'rig-feed-test-'));
  const projectDir = path.join(root, 'workspaces', 'eng', 'jxscout');
  await mkdir(projectDir, { recursive: true });
  const collection = { status: 'ingestion_verified', engagement: 'eng',
    jxscout: { projectName: 'eng', workingDirectory: projectDir } };
  await writeFile(path.join(root, 'workspaces', 'eng', 'collection.json'), JSON.stringify(collection));
  return { root: path.join(root, 'workspaces'), projectDir, engagementRoot: path.join(root, 'workspaces', 'eng') };
}

test('resolves the engagement only when project name and directory both match', async () => {
  const { root, projectDir } = await workspace();
  assert.equal((await resolveFeed(root, 'eng', projectDir))?.engagement, 'eng');
  assert.equal(await resolveFeed(root, 'eng', path.join(root, 'elsewhere')), null);
  assert.equal(await resolveFeed(root, 'other', projectDir), null);
  assert.equal(await resolveFeed(path.join(root, 'missing'), 'eng', projectDir), null);
});

test('records a saved script with its digest, size and origin', async () => {
  const { projectDir } = await workspace();
  const file = path.join(projectDir, 'app.js');
  await writeFile(file, 'const x = 1;\n');
  const [record] = await buildRecords('js_file_saved',
    { source: 'url_downloaded', url: 'https://example.test/app.js', file_path: file }, { project: 'eng', projectDir });
  assert.equal(record.file.path, 'app.js');
  assert.equal(record.file.url, 'https://example.test/app.js');
  assert.equal(record.file.source, 'url_downloaded');
  assert.equal(record.file.size, 13);
  assert.match(record.file.sha256, /^[0-9a-f]{64}$/);
  assert.equal(record.matches, undefined);
});

test('keeps match kind, value, line and column, and hashes the value', async () => {
  const { projectDir } = await workspace();
  const file = path.join(projectDir, 'app.js');
  await writeFile(file, 'a\nb\n');
  const payload = { file_type: 'js', file_path: file, url: 'https://example.test/app.js', matches: [
    { match_kind: 'path', match_value: '/api/admin', position: { start: { line: 12, column: 4 }, end: { line: 12, column: 14 } } },
    { match_kind: 'jwt', match_value: 'eyJhbGciOi.abc.def', position: { start: { line: 19, column: 8 }, end: { line: 19, column: 30 } } } ] };
  const [record] = await buildRecords('matches_created', payload, { project: 'eng', projectDir });
  assert.equal(record.matches.length, 2);
  assert.deepEqual(record.matches[0], { kind: 'path', value: '/api/admin', valueSha256: record.matches[0].valueSha256,
    valueLength: 10, line: 12, column: 4, endLine: 12, endColumn: 14 });
  assert.match(record.matches[1].valueSha256, /^[0-9a-f]{64}$/);
  assert.equal(record.matchCount, 2);
  assert.equal(record.matchesTruncated, false);
});

test('caps a large match set but keeps the count', async () => {
  const { projectDir } = await workspace();
  const file = path.join(projectDir, 'big.js');
  await writeFile(file, 'x\n');
  const matches = Array.from({ length: 600 }, (_, i) => ({ match_kind: 'path', match_value: `/p/${i}`,
    position: { start: { line: i + 1, column: 1 }, end: { line: i + 1, column: 2 } } }));
  const [record] = await buildRecords('matches_created', { file_type: 'js', file_path: file, matches }, { project: 'eng', projectDir });
  assert.equal(record.matches.length, 500);
  assert.equal(record.matchCount, 600);
  assert.equal(record.matchesTruncated, true);
});

test('truncates a long value and records its true length', async () => {
  const { projectDir } = await workspace();
  const file = path.join(projectDir, 'k.js');
  await writeFile(file, 'k\n');
  const value = 'A'.repeat(400);
  const [record] = await buildRecords('matches_created',
    { file_type: 'js', file_path: file, matches: [{ match_kind: 'jwt', match_value: value }] }, { project: 'eng', projectDir });
  assert.equal(record.matches[0].value.length, 301);
  assert.equal(record.matches[0].valueLength, 400);
});

test('writes one record per reversed source file', async () => {
  const { projectDir } = await workspace();
  const map = path.join(projectDir, 'app.js.map');
  const a = path.join(projectDir, 'src/a.js');
  const b = path.join(projectDir, 'src/b.js');
  await mkdir(path.dirname(a), { recursive: true });
  for (const f of [map, a, b]) await writeFile(f, 'x');
  const records = await buildRecords('reversed_source_map_file_saved',
    { source_map_file_path: map, reversed_file_paths: [a, b] }, { project: 'eng', projectDir });
  assert.equal(records.length, 2);
  assert.deepEqual(records.map((r) => r.file.path), ['src/a.js', 'src/b.js']);
  assert.equal(records[0].file.source, 'reversed_source_map');
  assert.equal(records[0].file.reversedFrom, 'app.js.map');
});

test('ignores events and projects it does not handle', async () => {
  const { projectDir } = await workspace();
  assert.deepEqual(await buildRecords('finding_created', { finding_id: '1' }, { project: 'eng', projectDir }), []);
  assert.deepEqual(await buildRecords('matches_created', {}, { project: 'eng', projectDir }), []);
});

test('appends once and drops a repeated record', async () => {
  const { projectDir, engagementRoot } = await workspace();
  const file = path.join(projectDir, 'app.js');
  await writeFile(file, 'const y = 2;\n');
  const records = await buildRecords('js_file_saved', { source: 'url_downloaded', url: 'https://example.test/app.js', file_path: file },
    { project: 'eng', projectDir });
  const feed = path.join(engagementRoot, 'jxscout-feed', 'feed.jsonl');
  assert.equal(await appendRecords(feed, records), 1);
  assert.equal(await appendRecords(feed, records), 0);
  const lines = (await readFile(feed, 'utf8')).trim().split('\n');
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).file.url, 'https://example.test/app.js');
  assert.equal((await stat(feed)).mode & 0o777, 0o600);
});

test('keeps different versions of the same path apart', async () => {
  const { projectDir, engagementRoot } = await workspace();
  const file = path.join(projectDir, 'app.js');
  const feed = path.join(engagementRoot, 'jxscout-feed', 'feed.jsonl');
  await writeFile(file, 'v1\n');
  assert.equal(await appendRecords(feed, await buildRecords('js_file_updated', { source: 'url_downloaded', new_file_path: file }, { project: 'eng', projectDir })), 1);
  await writeFile(file, 'v2\n');
  assert.equal(await appendRecords(feed, await buildRecords('js_file_updated', { source: 'url_downloaded', new_file_path: file }, { project: 'eng', projectDir })), 1);
  assert.equal((await readFile(feed, 'utf8')).trim().split('\n').length, 2);
});
