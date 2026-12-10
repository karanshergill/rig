import { stripVTControlCharacters } from 'node:util';
import { CaseError, getCaseProject } from './case-project.mjs';
import { openCase, saveCase } from './case-store.mjs';
import { inspectCapturedFile, receiptFileChoices } from './case-file.mjs';
import { assetsForCase, linkCaseAsset, openAsset } from './case-assets.mjs';
import { openSavedFileIndex } from './saved-file-index.mjs';

const usage = 'Use /rig case save, open <case-id>, link <case-id>, asset <asset-id>, or evidence <engagement> <case-id>.';

// Dialog text is terminal output. Never let a stored value supply formatting
// or impersonate another field with line breaks or directional controls.
function visible(value) {
  return stripVTControlCharacters(value).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '�');
}

function binding(project) {
  return `Engagement: ${visible(project.engagement)}\nCaido instance: ${visible(project.instanceUrl)}\nProject: ${visible(project.projectId)}  Scope: ${visible(project.scopeId)}`;
}

async function collectDraft(ui, project) {
  const question = await ui.input(`Save case · observed facts only\n${binding(project)}\nQuestion`, 'What question did you investigate?');
  if (question == null) return;
  const expected = await ui.input('Expected result', 'What did you expect to observe?');
  if (expected == null) return;
  const steps = await ui.editor('Ordered steps · one completed step per line · Shift+Enter adds a line; Enter submits');
  if (steps == null) return;
  const result = await ui.input('Observed result', 'What did you actually observe?');
  if (result == null) return;
  const requests = await ui.input('Caido request IDs', 'Separate existing request IDs with commas or spaces');
  if (requests == null) return;
  const receiptName = await ui.input('Workspace receipt filename (optional)', 'Leave blank if there is no local receipt');
  if (receiptName == null) return;
  return {
    question: question.trim(), expected: expected.trim(), result: result.trim(),
    steps: steps.split(/\r\n|[\r\n]/u).map(line => line.trim()).filter(Boolean),
    requestIds: requests.trim().split(/[,\s]+/u).filter(Boolean), receiptName: receiptName.trim(),
  };
}

async function save(ui, root, project, signal) {
  if (project.state !== 'scope_reviewed') {
    throw new CaseError('Case not saved. Review this engagement’s scope before saving a case.');
  }
  const draft = await collectDraft(ui, project);
  if (!draft || signal?.aborted) return ui.notify('Case not saved.', 'info');
  const confirmed = await ui.confirm('Save case for review?', [
    binding(project),
    `Question: ${visible(draft.question)}`,
    `${draft.steps.length} step(s) · ${draft.requestIds.length} request ID(s)`,
    `Receipt: ${draft.receiptName ? visible(draft.receiptName) : 'none'}`,
    'Archive this note as awaiting_review. Only cases enrolled for a saved-capture audit share the question and receipt counts/IDs with the model. No target requests are sent.',
  ].join('\n'));
  if (confirmed !== true || signal?.aborted) return ui.notify('Case not saved.', 'info');
  const id = visible(await saveCase(root, project, draft));
  await ui.select(`Saved case ${id}.\nReopen: /rig case open ${id}`, ['Done']);
}

async function link(ui, root, project, note, signal) {
  if (project.state !== 'scope_reviewed') {
    throw new CaseError('File not linked. Review this engagement’s scope before linking a file.');
  }
  let candidates = [];
  let source = 'No receipt is bound to this case. Enter a path to link current local bytes.';
  if (note.receipt) {
    try {
      candidates = await receiptFileChoices(project, note);
      source = candidates.length
        ? 'Choose a receipt entry to check its recorded digest, or enter a path to use current local bytes.'
        : 'The bound receipt lists no eligible files. Manual entry uses current local bytes.';
    } catch (error) {
      if (!(error instanceof CaseError)) throw error;
      source = 'Warning: the bound receipt could not be verified. Manual entry uses current local bytes, not receipt evidence.';
    }
  }
  const manual = 'Enter workspace-relative file path';
  const options = candidates.map((file, i) => `Receipt ${i + 1}: ${visible(file.relativePath)}`);
  options.push(manual, 'Cancel');
  const context = `Case: ${visible(note.id)}\n${binding(project)}\nQuestion: ${visible(note.question)}`;
  const choice = await ui.select(`Link a saved file\n${context}\n${source}`, options);
  if (choice == null || choice === 'Cancel' || signal?.aborted) return;

  const candidate = candidates[options.indexOf(choice)];
  let relativePath;
  if (choice === manual) {
    relativePath = await ui.input('Saved file · workspace-relative path', 'Path inside the bound collection’s static_assets directory');
    if (relativePath == null || signal?.aborted) return;
  } else if (candidate) {
    relativePath = candidate.relativePath;
  } else return;
  const file = await inspectCapturedFile(project, relativePath, candidate?.sha256);
  const confirmed = await ui.confirm('Link this file revision?', [
    context,
    candidate ? 'File matches the SHA-256 listed by the saved receipt.' : 'Manual selection: current local bytes, not verified against the receipt.',
    `Path: ${visible(file.relativePath)}`,
    `SHA-256: ${visible(file.sha256)}`,
    `Size: ${file.size} bytes`,
    'Record a local link only. Case evidence and review state stay unchanged.',
  ].join('\n'));
  if (confirmed !== true || signal?.aborted) return;
  // Pin even manual selections to the exact revision the operator confirmed.
  const result = await linkCaseAsset(root, project, note.id, file.relativePath, file.sha256);
  const id = visible(result.assetId);
  const status = result.alreadyLinked ? 'File revision already linked.' : 'File revision linked.';
  await ui.select(`${status}\nAsset: ${id}\nReverse lookup: /rig case asset ${id}`, ['Done']);
}

// Keep long values (including unbroken IDs/digests) within readable pages.
async function showRecord(ui, title, fields, signal) {
  const rows = [];
  const columns = Math.max(2, (process.stdout.columns || 80) - 12);
  function field(label, value) {
    let row = '', width = 0;
    for (const ch of `${label}: ${visible(value)}`) {
      const cells = ch.codePointAt(0) < 128 ? 1 : 2;
      if (width + cells > columns) {
        rows.push(row);
        row = '';
        width = 0;
      }
      row += ch;
      width += cells;
    }
    rows.push(row);
  }
  fields(field);
  const pageSize = Math.max(1, Math.min(8, (process.stdout.rows || 24) - 14));
  const pages = Math.ceil(rows.length / pageSize);
  for (let page = 0; ; ) {
    const start = page * pageSize;
    const heading = `${title} · read only · ${page + 1}/${pages} · Esc closes`;
    const options = [];
    if (page + 1 < pages) options.push('Next page');
    if (page > 0) options.push('Previous page');
    options.push('Close');
    // Keep record text in the dialog, not in clipped option labels.
    const choice = await ui.select(`${heading}\n${rows.slice(start, start + pageSize).join('\n')}`, options, signal ? { signal } : undefined);
    if (choice === 'Next page') page++;
    else if (choice === 'Previous page') page--;
    else return;
  }
}

function revision(field, entry) {
  field('Recorded SHA-256', entry.sha256);
  field('Recorded size', `${entry.size} bytes`);
}

function showCase(ui, note, active, assets) {
  return showRecord(ui, `Case ${visible(note.id)}`, field => {
    if (active.state !== 'scope_reviewed' || active.scopeId !== note.scopeId) {
      field('Review required', 'the currently stored scope is not the reviewed scope recorded here.');
    }
    field('Review state', note.reviewState);
    field('Saved at', note.savedAt);
    field('Engagement', note.engagement);
    field('Caido instance', note.instanceUrl);
    field('Saved project', note.projectId);
    field('Scope at save', note.scopeId);
    field('Question', note.question);
    field('Expected result', note.expected);
    note.steps.forEach((step, i) => field(`Step ${i + 1}`, step));
    field('Observed result', note.result);
    field('Caido request IDs', note.requestIds.join(', '));
    field('Workspace receipt', note.receipt?.name ?? 'none');
    if (note.receipt) field('Receipt SHA-256', note.receipt.sha256);
    if (!assets.length) field('Linked files', 'none');
    for (const asset of assets) {
      field('Linked asset', asset.assetId);
      field('Path', asset.relativePath);
      revision(field, asset);
      field('Reverse lookup', `/rig case asset ${asset.assetId}`);
    }
  });
}

function showAsset(ui, asset) {
  return showRecord(ui, `Asset ${visible(asset.id)}`, field => {
    field('Path', asset.relativePath);
    field('Engagement', asset.engagement);
    field('Saved project', asset.projectId);
    if (!asset.cases.length) field('Linked cases', 'none');
    for (const note of asset.cases) {
      field('Linked case', note.id);
      field('Question', note.question);
      revision(field, note);
      field('Open case', `/rig case open ${note.id}`);
    }
  });
}

async function showEvidence(ui, root, project, caseId, signal) {
  const note = await openCase(root, project, caseId);
  if (note.scopeId !== project.scopeId) throw new CaseError('This case belongs to a different saved scope.');
  const files = new Map();
  for (const entry of [...await assetsForCase(root, project, note), ...await receiptFileChoices(project, note)]) {
    files.set(`${entry.sha256} ${entry.relativePath}`, entry);
  }
  if (!files.size) throw new CaseError('This case has no linked file or verified receipt file to inspect.');
  const entries = [...files.values()];
  const choices = entries.map((e, i) => `${i + 1}. ${visible(e.relativePath)} · ${e.sha256.slice(0, 12)}`);
  const chosen = await ui.select(`Private JXScout evidence · ${visible(project.engagement)} · ${visible(note.id)}\nChoose a saved revision. Values stay in this terminal.`, choices, { signal });
  const file = entries[choices.indexOf(chosen)];
  if (!file || signal?.aborted) return;
  const view = await openSavedFileIndex(root, project, file);
  try {
    let section = 'words', offset = 0;
    while (!signal?.aborted) {
      const { rows, total } = await view.page(section, offset);
      if (signal?.aborted) return;
      const labels = rows.map((r, i) => `${offset + i + 1}. ${r.kind === null ? '' : `${visible(r.kind)}: `}${visible(r.preview)}${r.length > 60 ? '…' : ''}`);
      const swap = section === 'words' ? 'Show matches' : 'Show words';
      const options = [...labels, swap];
      if (offset + rows.length < total) options.push('Next records');
      if (offset) options.push('Previous records');
      options.push('Close');
      const heading = `Private JXScout evidence · ${visible(note.id)} · ${section}\n${visible(file.relativePath)}\nSHA-256: ${file.sha256}\n${total} stored ${total === 1 ? section.slice(0, -1) : section}${total ? ` · showing ${offset + 1}–${offset + rows.length}` : ' · indexed file, no stored rows'}`;
      const next = await ui.select(heading, options, { signal });
      if (next == null || next === 'Close' || signal?.aborted) return;
      if (next === swap) { section = section === 'words' ? 'matches' : 'words'; offset = 0; }
      else if (next === 'Next records') offset += rows.length;
      else if (next === 'Previous records') offset = Math.max(0, offset - view.pageSize);
      else {
        const row = rows[labels.indexOf(next)];
        if (!row) return;
        let start = 0;
        while (!signal?.aborted) {
          const detail = await view.value(section, row.id, start);
          if (signal?.aborted) return;
          await showRecord(ui, `${section === 'words' ? 'Stored word' : 'Stored match'} · private`, field => {
            if (row.kind !== null) {
              field('Kind', row.kind);
              field('Stored position', row.position);
              field('Marked uninteresting', row.uninteresting ? 'yes' : 'no');
            }
            field(row.length > view.chunkSize ? `Value at character ${start + 1} of ${row.length}` : 'Value', detail);
          }, signal);
          if (row.length <= view.chunkSize || signal?.aborted) break;
          const parts = ['Back to records'];
          if (start + view.chunkSize < row.length) parts.push('Next part');
          if (start) parts.push('Previous part');
          const nav = await ui.select('Stored value · continue reading?', parts, { signal });
          if (nav === 'Next part') start += view.chunkSize;
          else if (nav === 'Previous part') start -= view.chunkSize;
          else break;
        }
      }
    }
  } finally { view.close(); }
}

export async function handleCaseCommand(args, ctx, root) {
  if (ctx.mode !== 'tui' || !ctx.hasUI) return;
  const ui = ctx.ui;
  if (!ctx.isIdle()) return ui.notify('Finish the current turn before opening the case form.', 'warning');
  try {
    const [action, argument] = args;
    if (action === 'evidence') {
      if (args.length !== 3) return ui.notify('Use /rig case evidence <engagement> <case-id>.', 'warning');
      const project = await getCaseProject(root);
      if (project.engagement !== argument) throw new CaseError('Engagement mismatch. No saved evidence was read.');
      await showEvidence(ui, root, project, args[2], ctx.signal);
      return;
    }
    if (!(action === 'save' && args.length === 1) && !(['open', 'link', 'asset'].includes(action) && args.length <= 2)) {
      return ui.notify(usage, 'warning');
    }
    const project = await getCaseProject(root);
    if (action === 'save') return await save(ui, root, project, ctx.signal);
    const prompt = action === 'asset' ? 'Open asset · asset ID' : action === 'link' ? 'Link a saved file · case ID' : 'Open case · case ID';
    const id = argument ?? await ui.input(prompt, 'rigcase-…');
    if (id == null || ctx.signal?.aborted) return;
    if (action === 'asset') return await showAsset(ui, await openAsset(root, project, id.trim()));
    const note = await openCase(root, project, id.trim());
    if (action === 'link') return await link(ui, root, project, note, ctx.signal);
    await showCase(ui, note, project, await assetsForCase(root, project, note));
  } catch (error) {
    ui.notify(error instanceof CaseError ? visible(error.message) : 'Could not complete the case command.', 'error');
  }
}
