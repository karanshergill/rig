import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAgentRoles, parsePiModelsOutput, parseRoleMarkdown, validateRoleContent } from '../agent-roles.mjs';
import { createUiServer } from '../ui-server.mjs';

async function makeTempRoot(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rig-roles-test-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, '.pi', 'agents'), { recursive: true });
  return root;
}

const SAMPLE_ROLE = `---
name: application-mapper
description: Maps in-scope web apps
color: blue
model: github-copilot/gpt-5.6-sol
thinking: medium
max_turns: 40
tools: read, grep, find, bash
---

You are the Application Mapper.
`;

test('parsePiModelsOutput parses provider/model rows and skips headers', () => {
  const out = `provider  model  context  max-out  thinking  images
github-copilot  gpt-5.6-sol   1.1M   128K  yes  yes
github-copilot  gpt-6.1-sol   1.1M   128K  yes  yes
github-copilot  gpt-5.6-sol   1.1M   128K  yes  yes
`;
  const parsed = parsePiModelsOutput(out);
  assert.deepEqual(parsed.map((m) => m.id), ['github-copilot/gpt-5.6-sol', 'github-copilot/gpt-6.1-sol']);
  assert.equal(parsed[0].context, '1.1M');
});

test('createAgentRoles lists, validates, and atomically saves .pi/agents/<role>.md', async (t) => {
  const root = await makeTempRoot(t);
  await fs.writeFile(path.join(root, '.pi', 'agents', 'application-mapper.md'), SAMPLE_ROLE, { mode: 0o600 });

  const roles = createAgentRoles({
    root,
    listModels: async () => [
      { id: 'github-copilot/gpt-5.6-sol', provider: 'github-copilot', model: 'gpt-5.6-sol', context: '1.1M' },
      { id: 'github-copilot/claude-sonnet-5.5', provider: 'github-copilot', model: 'claude-sonnet-5.5', context: '1M' },
    ],
  });

  const listed = await roles.list();
  assert.equal(listed.roles.length, 1);
  assert.equal(listed.roles[0].slug, 'application-mapper');
  assert.equal(listed.roles[0].model, 'github-copilot/gpt-5.6-sol');
  assert.equal(listed.roles[0].thinking, 'medium');
  assert.equal(listed.roles[0].maxTurns, 40);
  assert.equal(listed.models.length, 2);

  const edited = SAMPLE_ROLE.replace('github-copilot/gpt-5.6-sol', 'github-copilot/claude-sonnet-5.5').replace('medium', 'high');
  const saved = await roles.save('application-mapper', edited);
  assert.equal(saved.model, 'github-copilot/claude-sonnet-5.5');
  assert.equal(saved.thinking, 'high');
  const disk = await fs.readFile(path.join(root, '.pi', 'agents', 'application-mapper.md'), 'utf8');
  assert.match(disk, /model: github-copilot\/claude-sonnet-5\.5/);

  await assert.rejects(() => roles.save('../escape', SAMPLE_ROLE), /INVALID_ROLE|Role name/);
  await assert.rejects(() => roles.save('application-mapper', 'no frontmatter'), /frontmatter/);
  await assert.rejects(() => roles.save('application-mapper', '---\nthinking: turbo\n---\nhi'), /Invalid thinking level/);
  await assert.rejects(() => roles.save('application-mapper', '---\nname: bad:name\n---\nhi'), /cannot contain `:`/);

  // Symlink refusal
  const outside = path.join(root, 'outside.md');
  await fs.writeFile(outside, 'secret');
  await fs.symlink(outside, path.join(root, '.pi', 'agents', 'linked-role.md'));
  await assert.rejects(() => roles.save('linked-role', SAMPLE_ROLE), /symlink/);
});

test('ui-server GET/PUT /api/agents/roles enforces loopback origin and round-trips edits', async (t) => {
  const root = await makeTempRoot(t);
  await fs.writeFile(path.join(root, '.pi', 'agents', 'application-mapper.md'), SAMPLE_ROLE, { mode: 0o600 });
  const roles = createAgentRoles({
    root,
    listModels: async () => [
      { id: 'github-copilot/gpt-5.6-sol', provider: 'github-copilot', model: 'gpt-5.6-sol', context: '1.1M' },
    ],
  });

  const server = createUiServer({ root, roles });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const getRes = await fetch(`${base}/api/agents/roles`);
  assert.equal(getRes.status, 200);
  const getBody = await getRes.json();
  assert.equal(getBody.ok, true);
  assert.equal(getBody.roles[0].slug, 'application-mapper');
  assert.equal(getBody.roles[0].model, 'github-copilot/gpt-5.6-sol');

  // Cross-origin PUT refused
  const xOrigin = await fetch(`${base}/api/agents/roles/application-mapper`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ content: SAMPLE_ROLE }),
  });
  assert.equal(xOrigin.status, 403);

  // Valid same-origin PUT succeeds
  const updatedText = SAMPLE_ROLE.replace('Maps in-scope web apps', 'Maps in-scope apps (edited)');
  const putRes = await fetch(`${base}/api/agents/roles/application-mapper`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ content: updatedText }),
  });
  assert.equal(putRes.status, 200);
  const putBody = await putRes.json();
  assert.equal(putBody.role.description, 'Maps in-scope apps (edited)');

  // Malformed frontmatter rejected with 400
  const badRes = await fetch(`${base}/api/agents/roles/application-mapper`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ content: 'not valid frontmatter' }),
  });
  assert.equal(badRes.status, 400);
});
