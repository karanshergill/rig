#!/usr/bin/env node
// One approved local integration test. It never changes Caido scope rules.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { createNativeClient } from '/home/me/rig/onboarding/native.mjs';

const { parse } = createRequire('/home/me/rig/onboarding/package.json')('graphql');
const run = promisify(execFile);
const root = '/home/me/rig';
const workspace = `${root}/workspaces/clever`;
const projectId = 'a35ff029-15d0-4f6f-a7ca-6416a1f7c60c';
const scopeId = '1';
const jxBinary = '/home/me/.local/bin/jxscout-pro-v2';
const runFile = `${root}/state/caido-jxscout-test-run.json`;
const resultFile = `${workspace}/caido-jxscout-verification.json`;
const dnsFields = 'id enabled rank allowlist denylist resolution { __typename ... on DNSIpResolver { ip } }';
const inspectQuery = parse(`query RigFixtureInspection {
  currentProject { project { id name } }
  pluginPackages { id manifestId version plugins { __typename id manifestId enabled } }
  dnsRewrites { ${dnsFields} }
  upstreamProxiesHttp { id enabled }
  upstreamProxiesSocks { id enabled }
  upstreamPlugins { id enabled }
}`);
const createDns = parse(`mutation RigFixtureCreateDNS($input: CreateDNSRewriteInput!) {
  createDnsRewrite(input: $input) { rewrite { ${dnsFields} } error { __typename } }
}`);
const toggleDns = parse(`mutation RigFixtureEnableDNS($id: ID!, $enabled: Boolean!) {
  toggleDnsRewrite(id: $id, enabled: $enabled) { rewrite { ${dnsFields} } }
}`);
const deleteDns = parse(`mutation RigFixtureDeleteDNS($id: ID!) {
  deleteDnsRewrite(id: $id) { deletedId }
}`);

const sha256 = text => createHash('sha256').update(text).digest('hex');
const save = (file, value) => fs.writeFile(file, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
const scopeDigest = scopes => sha256(JSON.stringify(scopes.map(s => ({ id: s.id, name: s.name, allowlist: s.allowlist, denylist: s.denylist }))));
const upstreams = x => [...x.upstreamProxiesHttp, ...x.upstreamProxiesSocks, ...x.upstreamPlugins];
const nonce = randomBytes(5).toString('hex');
const cases = [
  { label: 'included', host: `rig-step2-${nonce}.clever.com`, path: `/__rig_step2_${nonce}_included.js`, marker: `rigproofincluded${nonce}` },
  { label: 'excluded', host: 'assets.clever.com', path: `/__rig_step2_${nonce}_excluded.js`, marker: `rigproofexcluded${nonce}` },
];
const result = { schemaVersion: 1, engagement: 'clever', status: 'running', startedAt: new Date().toISOString(), runtimeUid: process.getuid(), projectId, scopeId, nonce, independentFetchingVerified: false, targetTestingStarted: false, rawHttpCopied: false };
const state = { pid: process.pid, nonce, rewriteId: null, fixturePort: null, status: 'preflight' };
let client;
let server;
let scopeBefore;
let failure;
let stateOwned = false;
const cleanupErrors = [];
const originHits = [];

async function jsonGet(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  return response.json();
}

async function fixtureRequest(item, port) {
  const url = `http://${item.host}:${port}${item.path}`;
  const body = await new Promise((resolve, reject) => {
    const request = http.request({ host: '127.0.0.1', port: 8080, method: 'GET', path: url, headers: { Host: `${item.host}:${port}`, Connection: 'close' }, agent: false }, response => {
      let data = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { data += chunk; if (data.length > 4096) response.destroy(new Error('Unexpected fixture response size')); });
      response.on('error', reject);
      response.on('end', () => response.statusCode === 200 ? resolve(data) : reject(new Error(`Fixture returned ${response.statusCode}`)));
    });
    request.setTimeout(15000, () => request.destroy(new Error('Fixture request timed out')));
    request.on('error', reject);
    request.end();
  });
  assert.ok(body.includes(item.marker));
  return { label: item.label, url, responseSha256: sha256(body), statusCode: 200 };
}

async function history() {
  const filter = cases.map(x => `req.path.eq:${JSON.stringify(x.path)}`).join(' or ');
  const query = id => {
    const builder = client.request.list().filter(filter).includeRaw(false).first(20);
    return id ? builder.scope(id) : builder;
  };
  const [all, scoped] = await Promise.all([query(), query(scopeId)]);
  const compact = page => page.edges.map(({ node }) => ({ projectId, requestId: node.request.id, responseId: node.response?.id, host: node.request.host, port: node.request.port, path: node.request.path, statusCode: node.response?.statusCode, httpql: `row.id.eq:${node.request.id}` }));
  return { all: compact(all), inScope: compact(scoped) };
}

async function assetFiles(dir) {
  const output = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true }).catch(e => e.code === 'ENOENT' ? [] : Promise.reject(e))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...await assetFiles(full));
    else if (entry.isFile()) output.push(full);
    assert.ok(output.length < 1000, 'Unexpected corpus size for the new collection');
  }
  return output;
}

async function corpus() {
  const found = { included: [], excluded: [] };
  for (const file of await assetFiles(`${workspace}/jxscout/static_assets/current/js_and_html`)) {
    const stat = await fs.stat(file);
    if (stat.size > 500000) continue;
    const text = await fs.readFile(file, 'utf8');
    for (const item of cases) if (text.includes(item.marker)) found[item.label].push({ path: file, sha256: sha256(text) });
  }
  return found;
}

try {
  assert.equal(process.getuid(), 1001, 'Run this fixture as me');
  process.umask(0o077);
  const prior = await fs.readFile(runFile, 'utf8').then(JSON.parse).catch(e => e.code === 'ENOENT' ? null : Promise.reject(e));
  assert.ok(!prior?.rewriteId, 'A previous fixture rewrite must be cleaned up before another run');
  await save(runFile, state);
  stateOwned = true;
  client = await createNativeClient({ instanceUrl: 'http://127.0.0.1:8081', cachePath: `${root}/config/caido-sdk-token.json`, interactive: false });
  await client.connect({ ready: { interval: 500, retries: 3, timeout: 3000 } });
  const before = await client.graphql.query(inspectQuery, {});
  assert.equal(before.currentProject?.project.id, projectId);
  assert.ok(!upstreams(before).some(x => x.enabled), 'Inspect enabled upstream routing before the local test');
  assert.ok(!before.dnsRewrites.some(x => x.enabled), 'Inspect enabled DNS rewrites before the local test');
  const scopes = await client.scope.list();
  assert.equal(scopes.length, 1, 'This test requires the current single Caido scope preset');
  assert.equal(scopes[0].id, scopeId);
  scopeBefore = scopeDigest(scopes);
  result.scopeEvidence = { presetCount: scopes.length, allowCount: scopes[0].allowlist.length, denyCount: scopes[0].denylist.length, hashBefore: scopeBefore };
  const plugin = before.pluginPackages.find(x => x.manifestId === 'jxscout-caido');
  assert.ok(plugin?.plugins.some(x => x.__typename === 'PluginBackend' && x.enabled));
  const pkg = await client.plugin.pluginPackage('jxscout-caido');
  const settings = await pkg.callFunction({ name: 'getSettings', arguments: [] });
  assert.equal(settings.success, true);
  assert.equal(settings.data.host, '127.0.0.1');
  assert.equal(settings.data.port, 3334);
  assert.equal(settings.data.mode, 'manual');
  assert.equal(settings.data.filterInScope, true);
  result.plugin = { version: plugin.version, mode: settings.data.mode, host: settings.data.host, port: settings.data.port, filterInScope: true, matcher: 'native implicit/default scope; not bound to a preset ID' };
  result.jxscout = await jsonGet('http://127.0.0.1:3334/health');
  assert.equal(result.jxscout.project, 'clever');
  assert.equal(result.jxscout.working_directory, `${workspace}/jxscout`);
  const effective = JSON.parse((await run(jxBinary, ['-c', 'print-full-project-settings', '--project-name', 'clever'], { timeout: 15000, maxBuffer: 4000000 })).stdout);
  assert.deepEqual(effective.ingestion.scope.in_scope, ['*']);
  assert.ok(!effective.ingestion.scope.out_of_scope?.length);
  assert.equal(effective.http_request_ingestion.enabled, false);
  assert.equal(effective.chunk_discoverer.enabled, true, 'Chunk discovery is mandatory');
  assert.equal(effective.sourcemaps.enabled, true, 'Source-map discovery is mandatory');
  assert.ok(!effective.hooks || Object.keys(effective.hooks).length === 0, 'Inspect hooks before fixture');
  result.jxSettings = { acceptAllForwardedAssets: true, rawHttpSaved: false, chunkDiscovery: true, sourcemapDiscovery: true };

  server = http.createServer((request, response) => {
    const item = cases.find(x => x.path === request.url && request.headers.host === `${x.host}:${state.fixturePort}`);
    if (!item || request.method !== 'GET') { response.writeHead(404); response.end(); return; }
    originHits.push({ label: item.label, host: request.headers.host, path: request.url, remoteAddress: request.socket.remoteAddress });
    const body = `const ${item.marker} = true;\n`;
    response.writeHead(200, { 'Content-Type': 'application/javascript', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', Connection: 'close' });
    response.end(body);
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  state.fixturePort = server.address().port;
  const created = await client.graphql.mutation(createDns, { input: { allowlist: cases.map(x => x.host), denylist: [], resolution: { ip: { ip: '127.0.0.1' } } } });
  assert.ok(created.createDnsRewrite.rewrite && !created.createDnsRewrite.error);
  state.rewriteId = created.createDnsRewrite.rewrite.id;
  state.status = 'fixture_routing';
  await save(runFile, state);
  if (!created.createDnsRewrite.rewrite.enabled) await client.graphql.mutation(toggleDns, { id: state.rewriteId, enabled: true });
  const routed = await client.graphql.query(inspectQuery, {});
  const rule = routed.dnsRewrites.find(x => x.id === state.rewriteId);
  assert.equal(routed.currentProject?.project.id, projectId);
  assert.equal(rule?.enabled, true);
  assert.equal(rule.resolution.__typename, 'DNSIpResolver');
  assert.equal(rule.resolution.ip, '127.0.0.1');
  assert.deepEqual([...rule.allowlist].sort(), cases.map(x => x.host).sort());
  assert.equal(rule.denylist.length, 0);
  assert.ok(!routed.dnsRewrites.some(x => x.enabled && x.id !== state.rewriteId));
  assert.ok(!upstreams(routed).some(x => x.enabled));
  result.fixture = { destination: '127.0.0.1', port: state.fixturePort, temporaryDnsRewriteId: state.rewriteId, requests: [] };
  for (const item of cases) result.fixture.requests.push(await fixtureRequest(item, state.fixturePort));
  assert.equal(originHits.length, 2);
  assert.ok(originHits.every(x => x.remoteAddress === '127.0.0.1'));
  result.fixture.originHits = originHits;
  state.status = 'awaiting_ingestion';
  await save(runFile, state);

  const deadline = Date.now() + 30000;
  do {
    result.history = await history();
    result.corpus = await corpus();
    if (result.history.all.length === 2 && result.corpus.included.length > 0) break;
    await delay(500);
  } while (Date.now() < deadline);
  assert.equal(result.history.all.length, 2, 'Both fixtures must be saved by Caido');
  assert.equal(result.history.inScope.length, 1, 'Exactly one fixture must match native scope 1');
  assert.equal(result.history.inScope[0].path, cases[0].path);
  assert.ok(result.history.all.every(x => x.statusCode === 200));
  assert.ok(result.corpus.included.length > 0, 'Included fixture did not reach JXScout corpus');
  assert.equal(result.corpus.excluded.length, 0, 'Excluded fixture reached JXScout corpus');

  // Verify the stored, asset-specific native wordlist against native extraction.
  // JXScout can transform identifiers; do not require an unchanged fixture token.
  const extraction = JSON.parse((await run(jxBinary, ['-c', 'extract-words', '--project-name', 'clever', '--file-type', 'js', result.corpus.included[0].path], { timeout: 15000, maxBuffer: 1000000 })).stdout);
  const expectedWords = [...new Set(extraction.map(x => x.word))];
  assert.ok(expectedWords.length > 0, 'Native fixture extraction produced no words');
  async function assetWords(item) {
    const output = (await run(jxBinary, ['-c', 'wordlist', '--project-name', 'clever', '--path-glob', `**${item.path}`], { timeout: 15000, maxBuffer: 1000000 })).stdout;
    return output.split(/\r?\n/).filter(Boolean);
  }
  let includedWords = [];
  for (let attempt = 0; attempt < 20; attempt++) {
    includedWords = await assetWords(cases[0]);
    if (expectedWords.every(word => includedWords.includes(word))) break;
    await delay(500);
  }
  assert.ok(expectedWords.every(word => includedWords.includes(word)), 'Stored wordlist does not contain the native extracted words');
  const quietUntil = Date.now() + 5000;
  do {
    await delay(500);
    result.corpus = await corpus();
    assert.equal(result.corpus.excluded.length, 0, 'Excluded fixture appeared during the observation window');
  } while (Date.now() < quietUntil);
  result.excludedObservationWindowMs = 5000;
  includedWords = await assetWords(cases[0]);
  const excludedWords = await assetWords(cases[1]);
  result.wordlist = { expectedNativeWords: expectedWords, includedAssetWords: includedWords, excludedAssetWords: excludedWords, includedMatchesNativeExtraction: expectedWords.every(word => includedWords.includes(word)), excludedAssetWordCount: excludedWords.length, originalIdentifier: cases[0].marker, identifierPreserved: includedWords.includes(cases[0].marker), nativeCommand: 'jxscout-pro-v2 -c wordlist --project-name clever --path-glob <asset>' };
  assert.equal(result.wordlist.includedMatchesNativeExtraction, true);
  assert.equal(result.wordlist.excludedAssetWordCount, 0);
  result.corpus = await corpus();
  assert.equal(result.corpus.excluded.length, 0);
  result.acceptancePassed = true;
} catch (error) {
  failure = { name: error.name, message: String(error.message).slice(0,1000) };
  result.acceptancePassed = false;
} finally {
  if (client && state.rewriteId) {
    try {
      const removed = await client.graphql.mutation(deleteDns, { id: state.rewriteId });
      assert.equal(removed.deleteDnsRewrite.deletedId, state.rewriteId);
      state.rewriteId = null;
    } catch (error) { cleanupErrors.push(`DNS cleanup: ${error.message}`); }
  }
  if (server?.listening) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  if (client && scopeBefore) {
    try {
      const after = await client.graphql.query(inspectQuery, {});
      const digest = scopeDigest(await client.scope.list());
      result.scopeEvidence.hashAfter = digest;
      result.scopeEvidence.unchanged = digest === scopeBefore;
      assert.equal(after.currentProject?.project.id, projectId);
      assert.equal(digest, scopeBefore, 'Caido scope changed during the fixture');
      assert.ok(!after.dnsRewrites.some(x => x.id === result.fixture?.temporaryDnsRewriteId));
      result.cleanup = { dnsRewriteRemoved: state.rewriteId === null, fixtureServerStopped: !server?.listening };
    } catch (error) { cleanupErrors.push(`Final verification: ${error.message}`); }
  }
  result.finishedAt = new Date().toISOString();
  result.status = !failure && cleanupErrors.length === 0 && result.acceptancePassed ? 'passed' : 'failed';
  if (failure) result.error = failure;
  if (cleanupErrors.length) result.cleanupErrors = cleanupErrors;
  state.status = result.status;
  if (stateOwned) {
    await save(runFile, state);
    await save(resultFile, result);
  }
  console.log(JSON.stringify({ status: result.status, evidence: resultFile, history: result.history, corpus: result.corpus, wordlist: result.wordlist, cleanup: result.cleanup, error: result.error, cleanupErrors: result.cleanupErrors }));
  process.exit(result.status === 'passed' ? 0 : 1);
}
