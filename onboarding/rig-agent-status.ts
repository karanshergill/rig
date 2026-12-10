// RIG agent status: while a Pi session is open, keep a small note saying whether its agent is
// working and which tools are running, for the dashboard's Agents page. Subagent sessions
// load this extension too, so each one keeps its own note.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createStatusNote, type StatusNote } from "./agent-status.mjs";

export default function (pi: ExtensionAPI) {
  let note: StatusNote | undefined;

  pi.on("session_start", async (_event, ctx) => {
    note?.close();
    note = createStatusNote({
      sessionId: ctx.sessionManager.getSessionId(),
      sessionFile: ctx.sessionManager.getSessionFile() ?? null,
      parentSession: ctx.sessionManager.getHeader()?.parentSession ?? null,
      name: ctx.sessionManager.getSessionName() ?? null,
      cwd: ctx.sessionManager.getCwd(),
    });
  });
  pi.on("agent_start", async () => note?.working());
  pi.on("tool_execution_start", async (event) => note?.toolStarted(event.toolCallId, event.toolName, event.args));
  pi.on("tool_execution_end", async (event) => note?.toolEnded(event.toolCallId));
  pi.on("agent_settled", async () => note?.waiting());
  pi.on("session_shutdown", async () => {
    note?.close();
    note = undefined;
  });
}
