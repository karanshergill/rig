import { lstat, realpath } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { bindIndexedFile } from './case-file.mjs';
import { CaseError, getCaseProject, sameCaseProject } from './case-project.mjs';

const PAGE = 8, CHUNK = 512;
const unavailable = () => new CaseError('Cannot read this saved JXScout index. Missing or incompatible records are not zero results.');
const changed = () => new CaseError('The saved JXScout index changed. Reopen the viewer to refresh.');

// JXScout Pro 2.2.2. Identifiers belong to a file *type*, not to a project-wide
// file-ID namespace. Never read request_headers or resolve a URL as a filename.
const findFile = `SELECT 'js' AS type, id FROM js_files WHERE fs_path = ?
  UNION ALL SELECT 'html', id FROM html_files WHERE fs_path = ?
  UNION ALL SELECT 'reversed_source', id FROM source_map_reversed_files WHERE reversed_fs_path = ?`;
const sections = {
  words: {
    from: `FROM (SELECT DISTINCT word_id FROM word_occurrences WHERE file_type = ? AND file_id = ?) o
      JOIN unique_words w ON w.id = o.word_id WHERE length(w.word) >= 3`,
    id: 'w.id', value: 'w.word', extra: 'NULL AS kind', order: 'w.word COLLATE BINARY, w.id',
  },
  matches: {
    from: `FROM analysis_run a JOIN matches m ON m.analysis_run_id = a.id WHERE a.file_type = ? AND a.file_id = ?`,
    id: 'm.id', value: 'm.match_value', extra: 'm.match_kind AS kind, m.position, m.is_uninteresting AS uninteresting', order: 'm.id',
  },
};

async function openLocalDatabase(filename, DatabaseSync) {
  const identity = await lstat(filename, { bigint: true });
  if (!identity.isFile() || await realpath(filename) !== filename) throw unavailable();
  const db = new DatabaseSync(filename, { readOnly: true, allowExtension: false });
  try {
    db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA temp_store=MEMORY');
    return { db, async check() {
      const now = await lstat(filename, { bigint: true });
      if (now.dev !== identity.dev || now.ino !== identity.ino || await realpath(filename) !== filename) throw changed();
    } };
  } catch (error) { db.close(); throw error; }
}

// Called only from the case TUI. The caller supplies a revision already linked
// to the operator's case or pinned by its verified receipt. No writes, JXScout
// processes, network, automatic enumeration of cases, or model-facing results.
export async function openSavedFileIndex(root, project, file, profile = path.join(homedir(), '.jxscout-pro')) {
  const target = await bindIndexedFile(project, file);
  const name = target.projectName;
  if (path.basename(name) !== name || name === '.' || name === '..' || /[\\\p{Cc}]/u.test(name)) throw unavailable();
  let registry, index;
  function close() { index?.db.close(); registry?.db.close(); }
  try {
    // Defer even loading SQLite until an operator actually opens this viewer.
    const { DatabaseSync } = await import('node:sqlite');
    const home = await realpath(profile);
    registry = await openLocalDatabase(path.join(home, 'jxscout.db'), DatabaseSync);
    const lookup = registry.db.prepare('SELECT working_directory FROM projects WHERE name = ?');
    function checkRegistry() {
      if (lookup.get(name)?.working_directory !== target.workingDirectory) {
        throw new CaseError('The native JXScout project directory does not match this engagement.');
      }
    }
    checkRegistry();
    index = await openLocalDatabase(path.join(home, 'projects', name, 'project.db'), DatabaseSync);
    const db = index.db, version = db.prepare('PRAGMA data_version');
    const originalVersion = version.get().data_version;
    async function current() {
      if (!sameCaseProject(project, await getCaseProject(root))) throw new CaseError('The active engagement or scope changed. Reopen the viewer.');
      await Promise.all([target.recheck(), registry.check(), index.check()]);
      checkRegistry();
    }
    async function read(fn) {
      try {
        await current();
        // One coherent page, never a read transaction across a human dialog.
        db.exec('BEGIN');
        let result;
        try {
          if (version.get().data_version !== originalVersion) throw changed();
          result = fn();
        } finally { db.exec('ROLLBACK'); }
        await current();
        return result;
      } catch (error) { throw error instanceof CaseError ? error : unavailable(); }
    }
    const rows = await read(() => db.prepare(findFile).all(target.filename, target.filename, target.filename));
    if (rows.length !== 1) throw new CaseError('No unique indexed JS, HTML or map-derived source at this exact path. This is not a zero-match result.');
    const { type, id } = rows[0];
    const totals = new Map();
    function query(section, start) {
      if (!Object.hasOwn(sections, section) || !Number.isSafeInteger(start) || start < 0) throw unavailable();
      return sections[section];
    }
    return { pageSize: PAGE, chunkSize: CHUNK, close,
      page(section, offset = 0) {
        const q = query(section, offset);
        return read(() => {
          if (!totals.has(section)) totals.set(section, db.prepare(`SELECT count(*) AS n ${q.from}`).get(type, id).n);
          const total = totals.get(section);
          const rows = offset >= total ? [] : db.prepare(`SELECT ${q.id} AS id, ${q.extra}, length(${q.value}) AS length,
            substr(${q.value}, 1, 60) AS preview ${q.from} ORDER BY ${q.order} LIMIT ? OFFSET ?`).all(type, id, PAGE, offset);
          return { total, rows };
        });
      },
      value(section, rowId, start = 0) {
        const q = query(section, start);
        return read(() => {
          const row = db.prepare(`SELECT substr(${q.value}, ?, ?) AS value ${q.from} AND ${q.id} = ?`).get(start + 1, CHUNK, type, id, rowId);
          if (!row) throw unavailable();
          return row.value;
        });
      },
    };
  } catch (error) { close(); throw error instanceof CaseError ? error : unavailable(); }
}
