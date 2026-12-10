#!/bin/sh
# Live check for the dashboard's Agents page: a main agent delegates to a subagent while both
# keep RIG's status note, and Pi saves both sessions with their link. Builds a temp project
# and agent dir and uses the real model with made-up work. Set RIG_AGENTS_FIXTURE=1 to run.
# ROOT=<dir> picks the temp directory; KEEP=1 keeps it for a test dashboard to read; IDLE=1
# also opens a second main agent in tmux session agents-idle, for the two-agents warning.
set -eu
[ "${RIG_AGENTS_FIXTURE:-}" = "1" ] || { echo "Set RIG_AGENTS_FIXTURE=1 to run this live check." >&2; exit 2; }
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
onboarding=$(CDPATH= cd -- "$here/../.." && pwd)
root=${ROOT:-$(mktemp -d /tmp/rig-agents.XXXXXX)}
cleanup() {
  [ "${IDLE:-}" = "1" ] && tmux kill-session -t =agents-idle 2>/dev/null || true
  [ "${KEEP:-}" = "1" ] || rm -rf "$root"
}
trap cleanup EXIT INT TERM
mkdir -p "$root/project/.pi" "$root/agent" "$root/live"
cp -a "$here/project/." "$root/project/"
cp -a /home/me/rig/.pi/npm "$root/project/.pi/npm"
cp /home/me/rig/.pi/subagents.json "$root/project/.pi/subagents.json"
printf '{ "extensions": ["-builtin:mcp", "%s/rig-agent-status.ts"], "packages": ["npm:@tintinweb/pi-subagents@0.26.3"] }\n' "$onboarding" \
  > "$root/project/.pi/settings.json"
( cd /home/me/.pi/agent && tar --exclude='./sessions' -cf - . ) | tar -xf - -C "$root/agent"
chmod 700 "$root/agent"
[ -f "$root/agent/auth.json" ] && chmod 600 "$root/agent/auth.json"
sessions="$root/agent/sessions/--$(printf '%s' "$root/project" | sed 's|^/||; s|/|-|g')--"
echo "sessions: $sessions"
echo "live: $root/live"
export AGENT_DIR="$root/agent" CWD="$root/project" RIG_AGENT_LIVE_DIR="$root/live" SNAPSHOTS="$root/snapshots.jsonl"
if [ "${IDLE:-}" = "1" ]; then
  tmux new-session -d -s agents-idle -c "$root/project" \
    "PI_OFFLINE=1 PI_CODING_AGENT_DIR=$root/agent RIG_AGENT_LIVE_DIR=$root/live /home/me/.local/bin/pi --mode rpc --approve --no-skills --no-prompt-templates --no-themes --no-context-files --provider github-copilot --model gpt-6.1-sol --agent-dir $root/agent"
fi
node "$here/drive.mjs" 'Use the Agent tool with subagent_type "helper" and prompt "Run: sleep 25; ls -1 /home/me/rig/docs | head -3". When it has finished, run the bash command `sleep 20` yourself, then reply DONE.'
python3 - "$sessions" "$root/live" "$SNAPSHOTS" <<'PY'
import json, os, re, sys
sessions, live, snapshots = sys.argv[1:4]
def load(path):
    return [json.loads(line) for line in open(path) if line.strip()]
files = {os.path.join(sessions, n): load(os.path.join(sessions, n)) for n in os.listdir(sessions) if n.endswith('.jsonl')}
children = {f: e for f, e in files.items() if e[0].get('parentSession')}
mains = {f: e for f, e in files.items() if not e[0].get('parentSession')}
assert len(mains) == 1 and len(children) == 1, f"expected one main and one subagent session, saw {len(mains)} and {len(children)}"
(main, main_entries), = mains.items()
(child, child_entries), = children.items()
assert child_entries[0]['parentSession'] == main, "the subagent session does not point at the main session"
names = [e['name'] for e in child_entries if e.get('type') == 'session_info']
assert names and re.match(r'^helper#[0-9a-z]{8}$', names[-1]), f"unexpected subagent name {names}"
records = [e['data'] for e in main_entries if e.get('type') == 'custom' and e.get('customType') == 'subagents:record']
assert any(r.get('sessionFile') == child and r.get('status') == 'completed' for r in records), "no completed record for the subagent"
seen = load(snapshots)
def saw(pred):
    return any(pred(n) for s in seen for n in s['notes'])
assert saw(lambda n: n.get('sessionFile') == main and n['state'] == 'working' and any(t['name'] == 'Agent' for t in n['tools'])), "the main agent was never noted working on Agent"
assert saw(lambda n: n.get('sessionFile') == child and n['state'] == 'working' and any(t['name'] == 'bash' for t in n['tools'])), "the subagent was never noted working on bash"
assert saw(lambda n: n.get('sessionFile') == main and any(t['name'] == 'bash' and 'sleep 20' in t['summary'] for t in n['tools'])), "the main agent's own bash call was never noted"
left = [n for n in os.listdir(live) if n.endswith('.json')]
alive = []
for name in left:
    note = json.load(open(os.path.join(live, name)))
    if note.get('sessionFile') in (main, child) and os.path.exists(f"/proc/{note['pid']}"):
        alive.append(name)
assert not alive, f"notes of the finished run still point at a live process: {alive}"
print(f"PASS agents-fixture: main and subagent saved and linked; {len(seen)} status samples; {len(left)} note(s) left by exited processes")
PY
