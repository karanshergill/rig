import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { INSTANCE_URL } from '../core.mjs';
import { getCaseProject } from '../case-project.mjs';
import { handleCaseCommand } from '../case-ui.mjs';
import { openSavedFileIndex } from '../saved-file-index.mjs';

async function archive(t) {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'rig-private-index-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const workspace = path.join(root, 'workspaces', 'alpha'), working = path.join(workspace, 'js');
  const relativePath = 'js/static_assets/app[1].js', filename = path.join(workspace, relativePath);
  const profile = path.join(root, 'native'), pdata = path.join(profile, 'projects', 'archive');
  const bytes = 'const sampleWord = 1;', file = { relativePath, sha256: createHash('sha256').update(bytes).digest('hex') };
  await Promise.all([mkdir(path.dirname(filename), { recursive: true }), mkdir(pdata, { recursive: true }), mkdir(path.join(root, 'state'))]);
  await writeFile(filename, bytes);
  const caido = { instanceUrl: INSTANCE_URL, projectId: 'p-alpha', scopeId: 's-alpha' }, at = '2026-01-02T00:00:00.000Z';
  await writeFile(path.join(workspace,'engagement.json'), JSON.stringify({ schemaVersion: 1, engagement: 'alpha', workspace, caido, state: 'scope_reviewed', updatedAt: at, createdAt: at }));
  await writeFile(path.join(root,'state','active-engagement.json'), JSON.stringify({engagement:'alpha'}));
  await writeFile(path.join(workspace, 'collection.json'), JSON.stringify({ engagement: 'alpha', status: 'ingestion_verified',
    caido: { instanceUrl: INSTANCE_URL, projectId: caido.projectId, reviewedScopeId: caido.scopeId },
    jxscout: { projectName: 'archive', workingDirectory: working } }));
  const registry = path.join(profile, 'jxscout.db'), data = path.join(pdata, 'project.db');
  const meta = new DatabaseSync(registry); meta.exec('CREATE TABLE projects(name TEXT, working_directory TEXT)');
  meta.prepare('INSERT INTO projects VALUES(?,?)').run('archive', working); meta.close();
  const db = new DatabaseSync(data);
  db.exec(`CREATE TABLE js_files(id INTEGER PRIMARY KEY,fs_path TEXT); CREATE TABLE html_files(id INTEGER PRIMARY KEY,fs_path TEXT);
    CREATE TABLE source_map_reversed_files(id INTEGER PRIMARY KEY,reversed_fs_path TEXT);
    CREATE TABLE analysis_run(id INTEGER PRIMARY KEY,file_type TEXT,file_id INTEGER);
    CREATE TABLE matches(id INTEGER PRIMARY KEY,analysis_run_id INTEGER,match_kind TEXT,match_value TEXT,position TEXT,is_uninteresting INTEGER);
    CREATE TABLE unique_words(id INTEGER PRIMARY KEY,word TEXT); CREATE TABLE word_occurrences(word_id INTEGER,file_type TEXT,file_id INTEGER);`);
  db.prepare('INSERT INTO js_files VALUES(?,?)').run(1, filename);
  db.prepare('INSERT INTO js_files VALUES(?,?)').run(2, filename.replace('[1]', '1'));
  db.prepare('INSERT INTO html_files VALUES(?,?)').run(1, filename + '.html');
  db.close();
  const project = await getCaseProject(root);
  const open = (p = project, f = file) => openSavedFileIndex(root, p, f, profile);
  return { root, filename, workspace, project, file, data, registry, open };
}

function modify(filename, fn) {
  const db = new DatabaseSync(filename);
  try { fn(db); } finally { db.close(); }
}

test('shows only the selected file’s words and matches; distinct words, stable pages and complete value chunks', async t => {
  const f = await archive(t), long = 'sample'.repeat(125), pos = '{"start":{"line":2,"column":3}}';
  modify(f.data, db => {
    const word = db.prepare('INSERT INTO unique_words VALUES(?,?)'), occ = db.prepare('INSERT INTO word_occurrences VALUES(?,?,?)');
    for (let i=0; i<10; i++) {word.run(i, `word${i}`); occ.run(i,'js',1);}
    occ.run(0,'js',1); word.run(20,'xy'); occ.run(20,'js',1); word.run(21,'otherFileOnly'); occ.run(21,'js',2); occ.run(21,'html',1);
    db.exec("INSERT INTO analysis_run VALUES(1,'js',1),(2,'html',1),(3,'js',2)");
    const hit=db.prepare('INSERT INTO matches VALUES(?,?,?,?,?,?)'); hit.run(7,1,'sample',long,pos,1); hit.run(8,2,'sample','not this type',pos,0); hit.run(9,3,'sample','not this file',pos,0);
  });
  const v = await f.open(); t.after(() => v.close());
  const p1 = await v.page('words',0), p2 = await v.page('words',v.pageSize);
  assert.equal(p1.total,10); assert.deepEqual([...p1.rows,...p2.rows].map(r=>r.preview), Array.from({length:10},(_,i)=>`word${i}`));
  const p = await v.page('matches'); assert.equal(p.total,1); assert.equal(p.rows[0].position,pos); assert.equal(p.rows[0].uninteresting,1);
  assert.equal(await v.value('matches',7,0) + await v.value('matches',7,v.chunkSize),long);
  await assert.rejects(v.value('matches',8,0), /Cannot read/); await assert.rejects(v.value('words',21,0), /Cannot read/);
});

test('an indexed file with zero stored matches is not an unindexed file', async t => {
  const f=await archive(t); const v=await f.open();
  try { assert.deepEqual(await v.page('matches'),{ total:0, rows:[] }); } finally { v.close(); }
  modify(f.data, db => db.exec('DELETE FROM js_files WHERE id=1'));
  await assert.rejects(f.open(),/not a zero-match result/);
});

test('rejects foreign case bindings, wrong native directories, and wrong file revisions', async t => {
  const f=await archive(t);
  for (const key of ['engagement','projectId','scopeId','instanceUrl']) await assert.rejects(f.open({...f.project,[key]:'other'}),/collection matches this engagement/);
  await assert.rejects(f.open(f.project,{...f.file,sha256:'a'.repeat(64)}),/SHA-256 does not match/);
  modify(f.registry, db => db.exec("UPDATE projects SET working_directory='/other'"));
  await assert.rejects(f.open(),/native JXScout project directory/);
});

test('does not mix pages after the file, index, archive selection or native mapping changes', async t => {
  for (const which of ['file','index','selection','registry']) {
    const f=await archive(t),v=await f.open();
    try {
      await v.page('words');
      if(which==='file') await writeFile(f.filename,'revision two');
      else if(which==='index') modify(f.data, db=>db.exec("INSERT INTO unique_words VALUES(25,'update')"));
      else if(which==='selection') await writeFile(path.join(f.root,'state','active-engagement.json'),JSON.stringify({engagement:'elsewhere'}));
      else modify(f.registry, db=>db.exec("UPDATE projects SET working_directory='/foreign'"));
      await assert.rejects(v.page('matches'), /changed|active engagement|native JXScout project directory/);
    } finally { v.close(); }
  }
});

test('a foreign engagement is refused before case lookup; RPC receives no terminal result', async t => {
  const f = await archive(t), events = [];
  const ctx = { mode: 'tui', isIdle: () => true, hasUI: true, ui: { notify: (text, level) => events.push([text, level]) } };
  await handleCaseCommand(['evidence', 'other', 'rigcase-never-read'], ctx, f.root);
  assert.deepEqual(events, [['Engagement mismatch. No saved evidence was read.', 'error']]);
  events.length = 0;
  const result = await handleCaseCommand(['evidence', 'alpha', 'rigcase-never-read'], { ...ctx, mode: 'rpc' }, f.root);
  assert.equal(result, undefined); assert.deepEqual(events, []);
});
