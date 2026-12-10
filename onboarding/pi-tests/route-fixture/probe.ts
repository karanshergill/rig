// Live-check probe. Logs one JSON line per event to PROBE_LOG.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { appendFileSync } from "node:fs";

const LOG = process.env.PROBE_LOG;
const log = (record: Record<string, unknown>) => {
  if (!LOG) return;
  appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), pid: process.pid, ...record }) + "\n");
};

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (event: any, ctx: any) => {
    log({ event: "session_start", reason: event.reason, sessionId: ctx.sessionManager.getSessionId(), cwd: ctx.sessionManager.getCwd() });
  });
  pi.on("tool_call", async (event: any, ctx: any) => {
    log({ event: "tool_call", sessionId: ctx.sessionManager.getSessionId(), toolName: event.toolName, toolCallId: event.toolCallId, input: event.input ?? null });
    if (process.env.BLOCK_AGENT === "1" && event.toolName === "Agent") {
      log({ event: "tool_blocked", sessionId: ctx.sessionManager.getSessionId(), toolName: event.toolName });
      return { block: true, reason: "BLOCKED_BY_ROUTE_FIXTURE" };
    }
  });
  pi.on("tool_result", async (event: any, ctx: any) => {
    log({ event: "tool_result", sessionId: ctx.sessionManager.getSessionId(), toolName: event.toolName, toolCallId: event.toolCallId, isError: event.isError ?? null });
  });
}
