import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { Readable } from 'node:stream';
import test from 'node:test';
import { inspectJxscoutRuntime } from '../jxscout-runtime.mjs';

const unit = 'rig-jxscout.service';
const dir = '/home/me/rig/workspaces/selected/jxscout';
const exe = '/home/me/.jxscout-pro/bin/jxscout-pro-v2';
const proc = '/proc/123';
const binding = { projectName: 'selected', workingDirectory: dir, service: unit, endpoint: 'http://127.0.0.1:3334' };
const header = '  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode';
const local = os.endianness() === 'LE' ? '0100007F:0D06' : '7F000001:0D06';
function tcp(address = local, state = '0A', ino = '738') {
  return `   0: ${address} 00000000:0000 ${state} 00000000:00000000 00:00000000 00000000  1001  0 ${ino}`;
}

// Only this test file intercepts builtins; no real systemctl, PID, or socket is
// used, and neither an argument nor an environment variable can redirect production.
function fixture(t, o = {}) {
  const unexpected = [];
  const deny = path => { unexpected.push(path); throw Error('Unexpected fixture access'); };
  t.after(() => assert.deepEqual(unexpected, []));
  let units = 0, stats = 0;
  t.mock.method(childProcess, 'execFile', (bin, args, options, done) => {
    if (bin !== '/usr/bin/systemctl' || args.at(-1) !== unit || !(args.includes('--system') || args.includes('--user')) || !args.includes('show') || options.shell) deny(bin);
    const again = units++ > 0;
    if (o.noUnit) return done(new Error('unavailable'));
    done(null, `LoadState=loaded\nActiveState=${o.stopped ? 'inactive' : 'active'}\nSubState=${o.stopped ? 'dead' : 'running'}\nMainPID=${again && o.replaced ? 124 : 123}\nInvocationID=${(again && o.restarted ? 'b' : 'a').repeat(32)}\n`);
  });
  t.mock.method(os, 'userInfo', () => ({ username: 'me', uid: 1001 }));
  const argv = o.argv ?? ['--headless', '--project-name', o.name ?? 'selected', '--working-directory', o.dir ?? dir,
    '--proxy-host', '127.0.0.1', '--proxy-port', '3334'];
  t.mock.method(fs, 'createReadStream', filename => {
    let data;
    switch (filename) {
      case `${proc}/stat`:
        data = `123 (worker ) name) S ${'0 '.repeat(18)}${stats++ && o.reused ? 12 : 11} 0\n`;
        break;
      case `${proc}/cmdline`: data = [exe, ...argv, ''].join('\0'); break;
      case `${proc}/status`: data = `Name:\tjxscout\nUid:\t1001\t${o.euid ?? 1001}\t1001\t1001\n`; break;
      case '/proc/self/net/tcp': data = `${header}\n${(o.rows ?? [tcp()]).join('\n')}\n`; break;
      default: return deny(filename);
    }
    return Readable.from([Buffer.from(data)]);
  });
  t.mock.method(fs.promises, 'opendir', async filename => filename === `${proc}/fd` ? [{ name: '8' }] : deny(filename));
  t.mock.method(fs.promises, 'readlink', async filename => {
    if (filename === `${proc}/exe`) return o.exe ?? exe;
    if (filename !== `${proc}/fd/8`) return deny(filename);
    if (o.deniedFd) throw Error('Permission denied');
    return `socket:[${o.fdInode ?? 738}]`;
  });
  t.mock.method(fs.promises, 'stat', async filename => {
    const executable = [exe, `${proc}/exe`].includes(filename);
    if (!executable && ![dir, `${proc}/root${dir}`].includes(filename)) return deny(filename);
    return { dev: 11n, ino: executable ? 7n : filename.startsWith(proc) && o.otherMount ? 9n : 8n,
      isDirectory: () => !executable, isFile: () => executable };
  });
}

for (const [description, observation, expected, selected = binding] of [
  ['the selected project owns the exact listener', {}, 'matched'],
  ['equals-form identity flags select the same collection', { argv: ['--project-name=selected', `--working-directory=${dir}`] }, 'matched'],
  ['same directory but another live project', { name: 'other' }, 'mismatch'],
  ['same project but another live directory', { dir: '/another/collection' }, 'mismatch'],
  ['same path spelling refers to another directory in the process mount', { otherMount: true }, 'mismatch'],
  ['a binding for another service cannot redirect the inspection', {}, 'mismatch', { ...binding, service: 'other.service' }],
  ['a binding for another endpoint cannot redirect the inspection', {}, 'mismatch', { ...binding, endpoint: 'http://127.0.0.1:3335' }],
  ['listener proven but no selected binding', {}, 'unbound', null],
  ['inactive service even without a binding', { stopped: true }, 'not_running', null],
  ['service manager unavailable', { noUnit: true }, 'unverified'],
  ['unreadable descriptors do not establish ownership', { deniedFd: true }, 'unverified'],
  ['wrong effective uid', { euid: 1002 }, 'unverified'],
  ['wrong executable', { exe: '/another/jxscout' }, 'unverified'],
  ['ambiguous collection name', { argv: ['--project-name', 'other', '--project-name=selected', `--working-directory=${dir}`] }, 'unverified'],
  ['no live collection directory', { argv: ['--project-name=selected'] }, 'unverified'],
  ['wildcard bind is not an exact loopback listener', { rows: [tcp('00000000:0D06')] }, 'not_listening'],
  ['different port on the right interface', { rows: [tcp(local.replace('0D06', '0D07'))] }, 'not_listening'],
  ['established stream is not a listener', { rows: [tcp(local, '01')] }, 'not_listening'],
  ['different process owns the listener despite the configured proxy flags', { fdInode: 737 }, 'not_listening'],
  ['unowned listener sharing the endpoint', { rows: [tcp(), tcp(local, '0A', '739')] }, 'unverified'],
  ['no listener and no selected binding', { rows: [] }, 'not_listening', null],
  ['PID changed mid-inspection', { replaced: true }, 'unverified'],
  ['invocation changed despite the same reported PID', { restarted: true }, 'unverified'],
  ['reused process ID', { reused: true }, 'unverified'],
]) {
  test(description, async t => {
    fixture(t, observation);
    assert.equal(await inspectJxscoutRuntime(selected), expected);
  });
}
