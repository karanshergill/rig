// Drives one Pi RPC session. Env: DRIVE_AGENT_DIR, DRIVE_TOOLS, DRIVE_CWD, DRIVE_EVENTS.
import { spawn } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";

const prompt = process.argv[2];
if (!prompt) { console.error("usage: drive.mjs <prompt>"); process.exit(2); }
const eventsPath = process.env.DRIVE_EVENTS;
if (eventsPath) writeFileSync(eventsPath, "");
const args = ["--mode", "rpc", "--no-session", "--approve",
  "--no-skills", "--no-prompt-templates", "--no-themes", "--no-context-files",
  "--provider", "github-copilot", "--model", "gpt-6.1-sol"];
if (process.env.DRIVE_AGENT_DIR) args.push("--agent-dir", process.env.DRIVE_AGENT_DIR);
if (process.env.DRIVE_TOOLS) args.push("--tools", process.env.DRIVE_TOOLS);
const child = spawn("/home/me/.local/bin/pi", args, {
  cwd: process.env.DRIVE_CWD ?? process.cwd(),
  env: { ...process.env, PI_OFFLINE: "1", ...(process.env.DRIVE_AGENT_DIR ? { PI_CODING_AGENT_DIR: process.env.DRIVE_AGENT_DIR } : {}) },
  stdio: ["pipe", "pipe", "pipe"]
});
let settled = false;
const deadline = setTimeout(() => { console.error("timeout"); child.kill("SIGKILL"); process.exit(3); }, 240000);
const onLine = (line) => {
  if (eventsPath) appendFileSync(eventsPath, line + "\n");
  let record; try { record = JSON.parse(line); } catch { return; }
  if (record.type === "agent_settled") { settled = true; clearTimeout(deadline); setTimeout(() => child.stdin.end(), 250); }
};
let buffer = "";
child.stdout.on("data", (chunk) => {
  buffer += chunk;
  let i;
  while ((i = buffer.indexOf("\n")) >= 0) { const line = buffer.slice(0, i); buffer = buffer.slice(i + 1); if (line.trim()) onLine(line); }
});
child.stderr.on("data", (d) => { if (eventsPath) appendFileSync(eventsPath, JSON.stringify({ stderr: String(d) }) + "\n"); });
child.on("exit", (code) => { clearTimeout(deadline); process.exit(settled ? 0 : (code ?? 4)); });
child.stdin.write(JSON.stringify({ id: "p1", type: "prompt", message: prompt }) + "\n");
