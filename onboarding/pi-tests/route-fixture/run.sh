#!/bin/sh
# Live check: child session runs with the probe loaded, sees its MCP call, and
# the echo server receives it. Builds a temp project and agent dir per run.
# Set RIG_ROUTE_FIXTURE=1 to run. Uses the real model; sends made-up content.
set -eu
[ "${RIG_ROUTE_FIXTURE:-}" = "1" ] || { echo "Set RIG_ROUTE_FIXTURE=1 to run this live check." >&2; exit 2; }
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=$(mktemp -d /tmp/rig-route.XXXXXX)
cleanup() { rm -rf "$root"; }
trap cleanup EXIT INT TERM
mkdir -p "$root/project/.pi/agents" "$root/agent"
cp -a "$here/project/." "$root/project/"
mkdir -p "$root/project/.pi/extensions"
cp "$here/probe.ts" "$root/project/.pi/extensions/probe.ts"
test -d /home/me/rig/.pi/npm || { echo "missing /home/me/rig/.pi/npm" >&2; exit 2; }
cp -a /home/me/rig/.pi/npm "$root/project/.pi/npm"
( cd /home/me/.pi/agent && tar --exclude='./sessions' -cf - . ) | tar -xf - -C "$root/agent"
chmod 700 "$root/agent"
[ -f "$root/agent/auth.json" ] && chmod 600 "$root/agent/auth.json"
printf '{"settings":{"projectServers":"allow"}}\n' > "$root/agent/mcp-adapter.json"
sed -e "s|__ECHO__|$here/echo-mcp.mjs|" -e "s|__ECHO_LOG__|$root/echo.jsonl|" \
  "$here/project/.pi/mcp.json.template" > "$root/project/.pi/mcp.json"
PROBE_LOG="$root/probe.jsonl" ECHO_LOG="$root/echo.jsonl" \
DRIVE_AGENT_DIR="$root/agent" DRIVE_TOOLS="*" DRIVE_EVENTS="$root/events.jsonl" DRIVE_CWD="$root/project" \
  node "$here/drive.mjs" 'Use the Agent tool with subagent_type "echo" and prompt "Call the echo tool echo_echo with text hello-from-child". Do not use bash. Then reply exactly DONE.'
python3 - "$root" <<'PY'
import json, sys
root = sys.argv[1]
probe = [json.loads(l) for l in open(root + "/probe.jsonl") if l.strip()]
echo = [json.loads(l) for l in open(root + "/echo.jsonl") if l.strip()]
starts = [r["sessionId"] for r in probe if r.get("event") == "session_start"]
assert len(set(starts)) >= 2, f"expected a child session, saw {len(set(starts))}"
main = starts[0]
calls = [r for r in probe if r.get("event") == "tool_call" and r.get("toolName") == "mcp__echo__echo"]
assert any(c["sessionId"] != main for c in calls), "no child MCP call in the probe log"
assert any(r.get("text") == "hello-from-child" for r in echo), "echo server did not receive the child call"
print(f"PASS route-fixture: {len(set(starts))} sessions, {len(calls)} MCP call(s), echo observed")
PY
