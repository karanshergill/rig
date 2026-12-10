// Browser terminal for the RIG dashboard: named tmux shells on this machine.
// The WebSocket frame protocol, upgrade handling and frame helpers are adapted from
// Paperclip's server/src/realtime/environment-custom-image-terminal-ws.ts (MIT; see
// ui-app/PAPERCLIP-LICENSE). Paperclip bridges each browser terminal to SSH; RIG bridges it
// to a tmux client, so a shell keeps running after its tab closes.
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import os from 'node:os';

const require = createRequire(import.meta.url);
const TERMINAL_PATH = '/api/terminal/ws';
const SHELL_NAME = /^[A-Za-z0-9_-]{1,32}$/;
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

export class TerminalError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function account() {
  const info = os.userInfo();
  return { user: info.username, home: info.homedir, shell: info.shell || '/bin/bash' };
}

// A clean login environment, so shells do not inherit the dashboard service's variables.
export function shellEnv(base = process.env) {
  const { user, home, shell } = account();
  return {
    HOME: home,
    USER: user,
    LOGNAME: user,
    SHELL: shell,
    PATH: `${home}/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
    LANG: 'C.UTF-8',
    LC_CTYPE: 'C.UTF-8',
    TERM: 'xterm-256color',
    ...(base.XDG_RUNTIME_DIR ? { XDG_RUNTIME_DIR: base.XDG_RUNTIME_DIR } : {}),
    ...(base.DBUS_SESSION_BUS_ADDRESS ? { DBUS_SESSION_BUS_ADDRESS: base.DBUS_SESSION_BUS_ADDRESS } : {}),
  };
}

function defaultRun(command, args) {
  return new Promise((resolve) => {
    execFile(command, args, { env: shellEnv(), timeout: 10_000, maxBuffer: 256 * 1024 }, (error, stdout, stderr) => {
      resolve({ code: error ? (typeof error.code === 'number' ? error.code : 1) : 0, stdout: String(stdout), stderr: String(stderr) });
    });
  });
}

function checkName(value, label = 'Shell name') {
  if (typeof value !== 'string' || !SHELL_NAME.test(value)) {
    throw new TerminalError(400, `${label} must be 1–32 letters, numbers, - or _.`);
  }
  return value;
}

export function createTmux({ run = defaultRun } = {}) {
  async function list() {
    const result = await run('tmux', ['list-sessions', '-F', '#{session_name}\t#{session_created}\t#{session_attached}']);
    if (result.code !== 0) {
      if (/no server running|error connecting|no such file/i.test(result.stderr)) return [];
      throw new TerminalError(500, 'Could not list the shells.');
    }
    return result.stdout.split('\n').filter(Boolean).map((line) => {
      const [name, created, attached] = line.split('\t');
      return { name, createdAt: new Date(Number(created) * 1000).toISOString(), attached: Number(attached) || 0 };
    }).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.name.localeCompare(b.name));
  }

  async function exists(name) {
    return (await run('tmux', ['has-session', '-t', `=${name}`])).code === 0;
  }

  // tmux's own session ID (such as $3) stays the same when a shell is renamed.
  // The trailing colon makes tmux read the target as a session, not a window.
  async function idOf(name) {
    const result = await run('tmux', ['display-message', '-p', '-t', `=${name}:`, '#{session_id}']);
    const id = result.stdout.trim();
    return result.code === 0 && /^\$\d+$/.test(id) ? id : null;
  }

  async function alive(id) {
    return (await run('tmux', ['has-session', '-t', id])).code === 0;
  }

  async function create(requested) {
    const shells = await list();
    let name = typeof requested === 'string' ? requested.trim() : '';
    if (!name) {
      let n = 1;
      while (shells.some((s) => s.name === `shell-${n}`)) n += 1;
      name = `shell-${n}`;
    }
    checkName(name);
    if (shells.some((s) => s.name === name)) throw new TerminalError(409, `A shell named ${name} is already running.`);
    // Start through systemd so the tmux server is not part of the dashboard service:
    // restarting the dashboard then leaves every shell running.
    const result = await run('systemd-run', ['--user', '--scope', '--quiet', '--collect', '--',
      'tmux', 'new-session', '-d', '-s', name, '-c', account().home]);
    if (result.code !== 0 || !await exists(name)) throw new TerminalError(500, 'Could not start the shell.');
    return (await list()).find((s) => s.name === name);
  }

  async function rename(name, newName) {
    checkName(name);
    checkName(newName, 'New name');
    if (!await exists(name)) throw new TerminalError(404, `No shell named ${name} is running.`);
    if (name === newName) return (await list()).find((s) => s.name === name);
    if (await exists(newName)) throw new TerminalError(409, `A shell named ${newName} is already running.`);
    const result = await run('tmux', ['rename-session', '-t', `=${name}`, newName]);
    if (result.code !== 0) throw new TerminalError(500, 'Could not rename the shell.');
    return (await list()).find((s) => s.name === newName);
  }

  async function terminate(name) {
    checkName(name);
    if (!await exists(name)) throw new TerminalError(404, `No shell named ${name} is running.`);
    const result = await run('tmux', ['kill-session', '-t', `=${name}`]);
    if (result.code !== 0) throw new TerminalError(500, 'Could not end the shell.');
  }

  return { list, exists, idOf, alive, create, rename, terminate };
}

// One tmux client per browser connection; closing it detaches without ending the shell.
function defaultSpawnShell({ id, cols, rows }) {
  const pty = require('node-pty');
  const proc = pty.spawn('tmux', ['attach-session', '-t', id], {
    name: 'xterm-256color', cols, rows, cwd: account().home, env: shellEnv(),
  });
  return {
    write: (data) => proc.write(data),
    resize: (c, r) => { try { proc.resize(c, r); } catch { /* the client may already have exited */ } },
    onData: (callback) => { proc.onData(callback); },
    onClose: (callback) => { proc.onExit(() => callback()); },
    close: () => { try { proc.kill(); } catch { /* already exited */ } },
  };
}

// The one check kept for now: only a page served by this dashboard may open a shell.
export function isDashboardOrigin(req) {
  const { origin, host } = req.headers;
  if (typeof origin !== 'string' || typeof host !== 'string') return false;
  let parsed;
  try { parsed = new URL(origin); } catch { return false; }
  const hostname = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
  return parsed.protocol === 'http:' && parsed.host === host && LOOPBACK_HOSTS.has(hostname);
}

// --- Frame helpers, adapted from Paperclip ---

function isWritableUpgradeSocket(socket) {
  return !socket.destroyed && socket.writable !== false && !socket.writableEnded && !socket.writableDestroyed;
}

function closeUpgradeSocket(socket) {
  if (!socket.destroyed) socket.destroy();
}

function rejectUpgrade(socket, statusLine, message) {
  const safe = message.replace(/[\r\n]+/g, ' ').trim();
  if (!isWritableUpgradeSocket(socket)) {
    closeUpgradeSocket(socket);
    return;
  }
  try {
    socket.once('finish', () => closeUpgradeSocket(socket));
    socket.end(`HTTP/1.1 ${statusLine}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${safe}`);
  } catch {
    closeUpgradeSocket(socket);
  }
}

function parseTerminalDimension(value, fallback) {
  if (!value || !/^\d{1,4}$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 9999 ? parsed : fallback;
}

function decodeClientMessage(data) {
  if (typeof data === 'string') return data;
  if (Buffer.isBuffer(data)) return data.toString('utf8');
  if (data instanceof ArrayBuffer) return Buffer.from(data).toString('utf8');
  if (ArrayBuffer.isView(data)) return Buffer.from(data.buffer, data.byteOffset, data.byteLength).toString('utf8');
  return '';
}

function readResizeDimensions(frame) {
  const cols = typeof frame.cols === 'number' && Number.isInteger(frame.cols) ? frame.cols : null;
  const rows = typeof frame.rows === 'number' && Number.isInteger(frame.rows) ? frame.rows : null;
  if (cols !== null && rows !== null && cols > 0 && rows > 0 && cols <= 9999 && rows <= 9999) return { cols, rows };
  return null;
}

export function attachTerminalWebSocket(server, { tmux, spawnShell = defaultSpawnShell } = {}) {
  const { WebSocket, WebSocketServer } = require('ws');
  const wss = new WebSocketServer({ noServer: true });

  const sendJson = (socket, frame) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify(frame));
  };
  const closeClient = (socket, code, reason) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    socket.close(code, reason.slice(0, 120));
  };
  const handleClientFrame = (socket, shell, raw) => {
    const text = decodeClientMessage(raw);
    if (!text) return;
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      shell?.write(text);
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
    if (parsed.type === 'input') {
      if (typeof parsed.data === 'string') shell?.write(parsed.data);
      return;
    }
    if (parsed.type === 'resize') {
      const dimensions = readResizeDimensions(parsed);
      if (dimensions) shell?.resize(dimensions.cols, dimensions.rows);
      return;
    }
    sendJson(socket, { type: 'error', message: 'Unsupported terminal frame.' });
  };

  wss.on('connection', (socket, req) => {
    const context = req.rigTerminalContext;
    let shell = null;
    let cleanedUp = false;

    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (shell) {
        shell.close();
        shell = null;
      }
    };
    const closeTerminal = (reason, code = 1000, socketReason = 'closed') => {
      sendJson(socket, { type: 'closed', reason });
      closeClient(socket, code, socketReason);
      cleanup();
    };

    try {
      shell = spawnShell(context);
    } catch {
      sendJson(socket, { type: 'error', message: 'Could not open the shell.' });
      closeClient(socket, 1011, 'shell error');
      cleanup();
      return;
    }
    shell.onData((data) => sendJson(socket, { type: 'output', data }));
    shell.onClose(() => {
      if (cleanedUp) return;
      // The tmux client exits either because the shell ended or because it was detached.
      tmux.alive(context.id)
        .then((alive) => closeTerminal(alive ? 'detached' : 'shell_exited'))
        .catch(() => closeTerminal('shell_exited'));
    });
    sendJson(socket, { type: 'ready', name: context.name });

    socket.on('message', (data) => handleClientFrame(socket, shell, data));
    socket.on('close', cleanup);
    socket.on('error', cleanup);
  });

  server.on('close', () => {
    for (const client of wss.clients) client.terminate();
    wss.close();
  });

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname !== TERMINAL_PATH) {
      rejectUpgrade(socket, '404 Not Found', 'not found');
      return;
    }
    if (!isDashboardOrigin(req)) {
      rejectUpgrade(socket, '403 Forbidden', 'only the dashboard page can open a shell');
      return;
    }
    const name = url.searchParams.get('session')?.trim() ?? '';
    if (!SHELL_NAME.test(name)) {
      rejectUpgrade(socket, '400 Bad Request', 'invalid shell name');
      return;
    }
    tmux.idOf(name).then((id) => {
      if (!id) {
        rejectUpgrade(socket, '404 Not Found', 'no such shell');
        return;
      }
      req.rigTerminalContext = {
        name,
        id,
        cols: parseTerminalDimension(url.searchParams.get('cols'), 80),
        rows: parseTerminalDimension(url.searchParams.get('rows'), 24),
      };
      wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
    }, () => rejectUpgrade(socket, '500 Internal Server Error', 'could not check the shell'));
  });

  return wss;
}
