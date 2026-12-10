import childProcess from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buffer } from 'node:stream/consumers';
import { parseArgs } from 'node:util';

const UNIT = 'rig-jxscout.service';
const EXE = '/home/me/.jxscout-pro/bin/jxscout-pro-v2';
const ENDPOINT = 'http://127.0.0.1:3334';
const LOCAL = os.endianness() === 'LE' ? '0100007F:0D06' : '7F000001:0D06';
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const { promises: files } = fs;

function requireEvidence(condition) {
  if (!condition) throw new Error('Unavailable runtime evidence');
}

// No workspace value becomes a command, unit name, PID, or systemctl option.
async function showUnit(scopeFlag, signal) {
  const stdout = await new Promise((resolve, reject) => {
    childProcess.execFile('/usr/bin/systemctl', [scopeFlag, 'show', '--no-pager',
      '--property=LoadState,ActiveState,SubState,MainPID,InvocationID', UNIT], {
      signal, timeout: 2500, maxBuffer: 4096, encoding: 'utf8', env: { PATH: '/usr/bin:/bin', LC_ALL: 'C', XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR ?? `/run/user/${process.getuid()}` },
    }, (err, out) => err ? reject(err) : resolve(out));
  });
  const fields = Object.fromEntries(stdout.trimEnd().split('\n').map(line => line.split('=')));
  if (fields.LoadState === 'not-found' || (fields.LoadState === 'loaded' && ['inactive', 'failed'].includes(fields.ActiveState))) return null;
  requireEvidence(fields.LoadState === 'loaded' && fields.ActiveState === 'active' && fields.SubState === 'running' &&
    /^[1-9][0-9]{0,9}$/u.test(fields.MainPID ?? '') && /^[a-f0-9]{32}$/u.test(fields.InvocationID ?? '') && !/^0+$/u.test(fields.InvocationID));
  return { pid: fields.MainPID, invocation: fields.InvocationID };
}

async function unit(signal) {
  const sysUnit = await showUnit('--system', signal);
  if (sysUnit) return sysUnit;
  return showUnit('--user', signal).catch(() => null);
}

// procfs files generally report size zero. Bound the actual read, not st_size.
async function procText(filename, limit, signal) {
  const bytes = await buffer(fs.createReadStream(filename, { end: limit, signal }));
  requireEvidence(bytes.length <= limit);
  return decoder.decode(bytes);
}

async function startTime(proc, pid, signal) {
  const stat = await procText(`${proc}/stat`, 4096, signal);
  // comm is parenthesized and may itself contain spaces or ')'. Field 22 is starttime.
  const end = stat.lastIndexOf(') ');
  requireEvidence(stat.startsWith(`${pid} (`) && end >= 0);
  const fields = stat.slice(end + 2).trimEnd().split(' ');
  requireEvidence(/^[RSDI]$/u.test(fields[0]) && /^\d+$/u.test(fields[19] ?? ''));
  return fields[19];
}

async function sameNode(host, processView, directory) {
  const [a, b] = await Promise.all([host, processView].map(p => files.stat(p, { bigint: true })));
  return (directory ? a.isDirectory() && b.isDirectory() : a.isFile() && b.isFile()) && a.dev === b.dev && a.ino === b.ino;
}

async function collectionArgs(proc, signal) {
  const cmd = await procText(`${proc}/cmdline`, 32 * 1024, signal);
  requireEvidence(cmd.endsWith('\0'));
  // Only interpret the known headless invocation. Unknown switches or repeated
  // identity flags are not evidence of which collection the binary selected.
  const { values } = parseArgs({ args: cmd.slice(0, -1).split('\0').slice(1), options: {
    headless: { type: 'boolean' }, 'proxy-host': { type: 'string' }, 'proxy-port': { type: 'string' },
    'project-name': { type: 'string', multiple: true }, 'working-directory': { type: 'string', multiple: true },
  } });
  const names = values['project-name'], dirs = values['working-directory'];
  requireEvidence(names?.length === 1 && names[0].trim() && dirs?.length === 1 && path.posix.isAbsolute(dirs[0]));
  return { name: names[0], dir: dirs[0] };
}

async function ownsListener(proc, signal) {
  // The endpoint must exist in this workbench's network namespace, and its
  // socket must belong to this service PID. A different namespace's loopback is not ours.
  const table = await procText('/proc/self/net/tcp', 1024 * 1024, signal);
  const [header, ...rows] = table.trim().split('\n');
  requireEvidence(/^sl\s+local_address\s+rem_address\s+st\s/u.test(header));
  const pending = new Set();
  for (const row of rows) {
    const fields = row.trim().split(/\s+/u);
    requireEvidence(/^[0-9A-F]{8}:[0-9A-F]{4}$/u.test(fields[1] ?? '') && /^[0-9A-F]{2}$/u.test(fields[3] ?? '') && /^\d+$/u.test(fields[9] ?? ''));
    if (fields[1] === LOCAL && fields[3] === '0A') {
      requireEvidence(/^[1-9]\d*$/u.test(fields[9]));
      pending.add(`socket:[${fields[9]}]`);
    }
  }
  if (!pending.size) return false;
  const listeners = pending.size;
  let count = 0;
  for await (const entry of await files.opendir(`${proc}/fd`)) {
    signal.throwIfAborted();
    requireEvidence(++count <= 4096 && /^\d+$/u.test(entry.name));
    pending.delete(await files.readlink(`${proc}/fd/${entry.name}`));
    // Ambiguous reuse-port listeners must not yield a match for one owner.
    if (!pending.size) return true;
  }
  requireEvidence(pending.size === listeners); // Partial ownership is inconclusive.
  return false;
}

async function inspect(binding, signal) {
  const first = await unit(signal);
  if (!first) return 'not_running';
  const proc = `/proc/${first.pid}`;
  const start = await startTime(proc, first.pid, signal);
  const account = os.userInfo();
  const status = await procText(`${proc}/status`, 32 * 1024, signal);
  const uids = /^Uid:[\t ]+(\d+)[\t ]+(\d+)[\t ]+(\d+)[\t ]+(\d+)$/mu.exec(status);
  requireEvidence(account.username === 'me' && uids?.slice(1).every(id => id === String(account.uid)) &&
    await files.readlink(`${proc}/exe`) === EXE && await sameNode(EXE, `${proc}/exe`, false));

  const { name, dir } = await collectionArgs(proc, signal);
  let result;
  if (!await ownsListener(proc, signal)) result = 'not_listening';
  else if (!binding) result = 'unbound';
  else if (binding.projectName !== name || binding.workingDirectory !== dir || binding.service !== UNIT || binding.endpoint !== ENDPOINT) result = 'mismatch';
  // Compare only the selected, already canonical path. Never traverse a path
  // supplied solely by foreign argv, or equate same spellings on other mounts.
  else result = await sameNode(dir, `${proc}/root${dir}`, true) ? 'matched' : 'mismatch';

  requireEvidence(await startTime(proc, first.pid, signal) === start);
  const last = await unit(signal);
  requireEvidence(last?.pid === first.pid && last.invocation === first.invocation);
  return result;
}

// Read-only, point-in-time diagnostic. No dependency/endpoint override or cache.
export async function inspectJxscoutRuntime(binding) {
  const deadline = new AbortController();
  let timer;
  try {
    return await Promise.race([inspect(binding, deadline.signal), new Promise(resolve => {
      timer = setTimeout(() => { deadline.abort(); resolve('unverified'); }, 6500);
    })]);
  } catch { return 'unverified'; }
  finally { clearTimeout(timer); }
}
