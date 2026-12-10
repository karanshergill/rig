import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { CaseError, caseDbEnv, casePaths } from '../case-project.mjs';
import { readBeads } from '../case-db.mjs';
import { saveCase, openCase } from '../case-store.mjs';
import { linkCaseAsset, assetsForCase, openAsset } from '../case-assets.mjs';
import { initializeCaseStore } from '../../setup/install-case-store.mjs';
import { archiveFixture } from './harness.mjs';

const digest = text => createHash('sha256').update(text).digest('hex');

test('two independent cases reuse one file, retain their own revisions and have native nonblocking links', async t => {
  const {root,select} = await archiveFixture(t);
  const a = await select('a','project-a');
  const base = path.join(a.workspace,'jxscout');
  const file = 'jxscout/static_assets/current/js_and_html/example/sample.js';
  const copy = file.replace('sample.js','copy.js');
  await fs.mkdir(path.dirname(path.join(a.workspace,file)),{recursive:true});
  await fs.writeFile(path.join(a.workspace,'collection.json'),JSON.stringify({schemaVersion:1,engagement:a.engagement,status:'ingestion_verified',caido:{instanceUrl:a.instanceUrl,projectId:a.projectId,reviewedScopeId:a.scopeId},jxscout:{projectName:a.engagement,workingDirectory:base}}));
  const v1='local file, original bytes\n', v2='local file, updated bytes\n';
  await fs.writeFile(path.join(a.workspace,file),v1); await fs.writeFile(path.join(a.workspace,copy),v1);
  const draft = {expected:'A saved local file is present.',steps:['Read the saved result.'],result:'The file was recorded.',requestIds:['5'],receiptName:''};
  const ca=await saveCase(root,a,{...draft,question:'First independent case?'});
  const cb=await saveCase(root,a,{...draft,question:'Second independent case?'});
  const beforeA=await openCase(root,a,ca), beforeB=await openCase(root,a,cb);
  // Upgrade a case-only store without resetting its notes or unrelated custom types.
  const {binary,store}=casePaths(root);
  execFileSync(binary,['--dolt-auto-commit','on','config','set','types.custom','observation,annotation'],{cwd:store,env:caseDbEnv(store),stdio:'pipe'});
  await initializeCaseStore(root);
  const configured=(await readBeads(root,['config','get','types.custom','--json'])).value.split(',');
  for (const type of ['observation','annotation','asset','anchor']) assert.ok(configured.includes(type));
  const left=await linkCaseAsset(root,a,ca,file,digest(v1));
  const again=await linkCaseAsset(root,a,ca,file,digest(v1));
  assert.equal(again.alreadyLinked,true); assert.equal(again.anchorId,left.anchorId);
  const second=await linkCaseAsset(root,a,ca,copy,digest(v1));
  assert.notEqual(second.assetId,left.assetId,'identical bytes at a different path are not the same file');
  await fs.writeFile(path.join(a.workspace,file),v2);
  const right=await linkCaseAsset(root,a,cb,file,digest(v2));
  assert.equal(right.assetId,left.assetId,'the path has one stable ID across revisions');assert.notEqual(left.anchorId,right.anchorId);
  await assert.rejects(() => linkCaseAsset(root,a,ca,file,digest(v2)),CaseError);
  await fs.unlink(path.join(a.workspace,file)); // Historical lookups do not require the original to still exist.
  const originalEdges=await readBeads(root,['dep','list',left.anchorId,right.anchorId,'--direction','down','--json']);
  for(const [anchor,note] of [[left,beforeA],[right,beforeB]]) {
    const routes=originalEdges.filter(e=>e.issue_id===anchor.anchorId).map(e=>`${e.type}:${e.depends_on_id}`).sort();
    assert.deepEqual(routes,[`parent-child:${note.id}`,`anchor-asset:${left.assetId}`,`anchor-observation:${note.observationId}`].sort());
  }
  assert.deepEqual(await openCase(root,a,ca),beforeA); assert.deepEqual(await openCase(root,a,cb),beforeB);
  const forward=await assetsForCase(root,a,beforeA); assert.deepEqual(new Set(forward.map(x=>x.assetId)),new Set([left.assetId,second.assetId]));
  assert.deepEqual((await assetsForCase(root,a,beforeB)).map(x=>x.assetId),[left.assetId]);
  const back=await openAsset(root,a,left.assetId);assert.equal(back.relativePath,file);
  assert.deepEqual(back.cases.map(c=>[c.id,c.question,c.sha256,c.size]).sort(),[[ca,beforeA.question,digest(v1),Buffer.byteLength(v1)],[cb,beforeB.question,digest(v2),Buffer.byteLength(v2)]].sort());
  const other=await select('b','project-b');
  await assert.rejects(()=>openAsset(root,other,left.assetId),e=>e instanceof CaseError && !e.message.includes(file) && !e.message.includes(beforeA.question));
});
