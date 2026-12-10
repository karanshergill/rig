// Drives one saved Pi RPC session for the agents fixture and samples RIG's status notes every
// second, so the check sees what the dashboard showed while the agents worked.
import { spawn } from "node:child_process";
import { appendFileSync, readFileSync, readdirSync } from "node:fs";

const [prompt] = process.argv.slice(2);
const { AGENT_DIR, CWD, RIG_AGENT_LIVE_DIR: liveDir, SNAPSHOTS } = process.env;
const child = spawn("/home/me/.local/bin/pi", ["--mode", "rpc", "--approve", "--no-skills", "--no-prompt-templates",
  "--no-themes", "--no-context-files", "--provider", "github-copilot", "--model", "gpt-6.1-sol", "--agent-dir", AGENT_DIR],
  { cwd: CWD, env: { ...process.env, PI_OFFLINE: "1", PI_CODING_AGENT_DIR: AGENT_DIR }, stdio: ["pipe", "pipe", "inherit"] });
const sample = setInterval(() => {
  const notes = readdirSync(liveDir).filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(readFileSync(`${liveDir}/${name}`, "utf8")));
  appendFileSync(SNAPSHOTS, `${JSON.stringify({ at: new Date().toISOString(), notes })}\n`);
}, 1000);
const deadline = setTimeout(() => { console.error("timeout"); child.kill("SIGKILL"); process.exit(3); }, 300000);
let buffer = "";
child.stdout.on("data", (chunk) => {
  buffer += chunk;
  let i;
  while ((i = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, i);
    buffer = buffer.slice(i + 1);
    let record;
    try { record = JSON.parse(line); } catch { continue; }
    if (record.type === "agent_settled") { clearTimeout(deadline); setTimeout(() => child.stdin.end(), 300); }
  }
});
child.on("exit", (code) => { clearInterval(sample); process.exit(code ?? 0); });
child.stdin.write(`${JSON.stringify({ id: "p1", type: "prompt", message: prompt })}\n`);
