import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, CornerDownRight, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentFlowchart, type FlowNode } from "@/components/AgentFlowchart";
import { AgentRolesPanel } from "@/components/AgentRolesPanel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DockedPanel } from "@/components/DockedPanel";
import { EmptyState } from "@/components/EmptyState";
import { OrgChartControls, type OrgChartActions } from "@/components/OrgChartControls";
import { PageShell } from "@/components/PageShell";
import { RunTranscriptView } from "@/components/transcript/RunTranscriptView";
import { relativeTime } from "@/lib/utils";

interface RunningTool {
  name: string;
  summary: string;
  startedAt: string;
}

interface LiveState {
  state: "working" | "waiting";
  tools: RunningTool[];
  shell: string | null;
  openedAt: string;
  updatedAt: string;
}

interface AgentSession {
  id: string;
  file: string | null;
  role: "main" | "subagent";
  subagentType: string | null;
  title: string;
  engagement: string | null;
  model: string | null;
  toolCalls: number;
  startedAt: string | null;
  lastActivityAt: string;
  live: LiveState | null;
  description?: string;
  status?: string;
  parentId?: string;
  children: AgentSession[];
}

interface Listing {
  sessions: AgentSession[];
  liveMainAgents: number;
  liveShells: string[];
  liveTotal: number;
}

// A Paperclip TranscriptEntry, as the server converts it from Pi's saved session.
interface TranscriptEntry {
  kind: string;
  ts: string;
  [field: string]: unknown;
}

interface Detail {
  session: AgentSession;
  parent: { id: string; title: string; engagement: string | null } | null;
  version: string;
  unchanged?: boolean;
  entries?: TranscriptEntry[];
}

const POLL_MS = 3000;
const CHART_LIMIT = 12;

function roleLabel(session: AgentSession) {
  if (session.role === "subagent") return `Subagent ${session.subagentType ?? ""}`.trim();
  return session.engagement ? `Main agent · ${session.engagement}` : "Main agent";
}

function heading(session: AgentSession) {
  return session.role === "subagent" ? session.description ?? session.title : session.title;
}

function stateText(session: AgentSession) {
  if (session.live) {
    if (session.live.state === "waiting") return "waiting for you";
    const tool = session.live.tools[0];
    return tool ? `working: ${tool.name}` : "working";
  }
  if (session.role === "subagent") return session.status === "completed" ? "done" : session.status ?? "ended";
  return `ended ${relativeTime(session.lastActivityAt)}`;
}

function shortTime(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toISOString().slice(5, 16).replace("T", " ") + "Z";
}

// The bottom line of a card in the flowchart. Ended sessions show a fixed time, so the line only
// changes (and fades in) when the agent's state does.
function activityText(session: AgentSession) {
  if (session.live?.state === "working") {
    const tool = session.live.tools[0];
    return tool ? `working: ${tool.name} ${tool.summary}` : "working";
  }
  if (session.live) return "waiting for you";
  if (session.role === "subagent") return session.status === "completed" ? "done" : session.status ?? "ended";
  return `ended ${shortTime(session.lastActivityAt)}`;
}

function joinNames(names: string[]) {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

// Paperclip's live indicator (ui/src/components/SidebarNavItem.tsx).
function LiveDot() {
  return (
    <span className="relative flex h-2 w-2 shrink-0">
      <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-blue-600 dark:bg-blue-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600 dark:bg-blue-400" />
    </span>
  );
}

function StatusLine({ session, parent, onOpen }: {
  session: AgentSession;
  parent: Detail["parent"];
  onOpen: (id: string) => void;
}) {
  const live = session.live;
  const tool = live?.tools[0];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {live ? (
        <span className="flex items-center gap-1.5">
          <LiveDot />
          {live.state === "working" ? (
            <span className="text-blue-400">
              working now{tool ? <>: <span className="font-medium">{tool.name}</span> <span className="font-mono">{tool.summary}</span></> : null}
            </span>
          ) : (
            <span>waiting for you</span>
          )}
        </span>
      ) : (
        <span>{stateText(session)}</span>
      )}
      {live?.shell ? <span>shell <span className="font-mono">{live.shell}</span></span> : null}
      {session.startedAt ? <span>started {shortTime(session.startedAt)}</span> : null}
      <span>{session.toolCalls} tool call{session.toolCalls === 1 ? "" : "s"}</span>
      {session.model ? <span>{session.model}</span> : null}
      {parent ? (
        <button type="button" className="underline underline-offset-2 hover:text-foreground" onClick={() => onOpen(parent.id)}>
          delegated by: {parent.title}
        </button>
      ) : null}
    </div>
  );
}

export function AgentsPage() {
  const [view, setView] = useState<"sessions" | "roles">("sessions");
  const [listing, setListing] = useState<Listing | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    const res = await fetch("/api/agents");
    const data = await res.json();
    if (!data.ok) {
      setMessage(data.message || "Could not list the agent sessions.");
      return;
    }
    setMessage(null);
    setListing(data);
  }, []);

  useEffect(() => {
    void loadList();
    const timer = window.setInterval(() => void loadList(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [loadList]);

  // Open the newest session (live ones come first) until the operator picks one.
  useEffect(() => {
    if (!selectedId && listing?.sessions.length) setSelectedId(listing.sessions[0].id);
  }, [listing, selectedId]);

  // Follow the selected transcript; the server answers "unchanged" while Pi has saved nothing new.
  useEffect(() => {
    if (!selectedId) return;
    let version: string | undefined;
    let stopped = false;
    setDetail(null);
    setEntries([]);
    async function load() {
      const query = new URLSearchParams({ id: selectedId! });
      if (version) query.set("v", version);
      const res = await fetch(`/api/agents/session?${query}`);
      const data = await res.json();
      if (stopped) return;
      if (!data.ok) {
        setMessage(data.message || "Could not read the agent session.");
        return;
      }
      setDetail(data);
      if (!data.unchanged) {
        version = data.version;
        setEntries(data.entries ?? []);
      }
    }
    void load();
    const timer = window.setInterval(() => void load(), POLL_MS);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [selectedId]);

  const sessions = listing?.sessions ?? [];
  const session = detail?.session;

  // The flowchart shows the most recent main-agent sessions (open ones first) and keeps the
  // selected one in view.
  const shown = useMemo(() => {
    const recent = sessions.slice(0, CHART_LIMIT);
    const holder = sessions.find((s) => s.id === selectedId || s.children.some((c) => c.id === selectedId));
    return holder && !recent.includes(holder) ? [...recent, holder] : recent;
  }, [sessions, selectedId]);
  const byId = useMemo(() => new Map(shown.flatMap((s) => [s, ...s.children]).map((s) => [s.id, s])), [shown]);
  const roots = useMemo<FlowNode[]>(
    () => shown.map((s) => ({ id: s.id, children: s.children.map((c) => ({ id: c.id, children: [] })) })),
    [shown],
  );
  const working = useMemo(
    () => new Set([...byId.values()].filter((s) => s.live?.state === "working").map((s) => s.id)),
    [byId],
  );
  const activity = useMemo(() => new Map([...byId.values()].map((s) => [s.id, activityText(s)])), [byId]);
  const chart = useRef<OrgChartActions>(null);

  const renderCard = (id: string) => {
    const card = byId.get(id);
    if (!card) return null;
    return (
      <>
        <div className="flex min-w-0 items-center gap-2">
          {card.live ? (
            <LiveDot />
          ) : card.role === "main" ? (
            <Bot className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-sm font-medium">{roleLabel(card)}</span>
        </div>
        <div className="mt-1 truncate text-xs text-muted-foreground" title={heading(card)}>
          {heading(card)}
        </div>
      </>
    );
  };

  return (
    <PageShell
      panel={
        view === "sessions" ? (
        <DockedPanel
          id="agents"
          title="Agents"
          defaultWidth={440}
          actions={
            <div className="flex items-center gap-1">
              <OrgChartControls
                zoomIn={() => chart.current?.zoomIn()}
                zoomOut={() => chart.current?.zoomOut()}
                fit={() => chart.current?.fit()}
              />
              <Button variant="ghost" size="icon-sm" aria-label="Refresh" title="Refresh" onClick={() => void loadList()}>
                <RefreshCw className="size-4" />
              </Button>
            </div>
          }
        >
          {listing && sessions.length === 0 ? (
            <p className="px-4 py-3 text-xs text-muted-foreground">No agent sessions yet.</p>
          ) : (
            <div className="min-h-0 flex-1">
              <AgentFlowchart
                roots={roots}
                selectedId={selectedId}
                onSelect={setSelectedId}
                working={working}
                activity={activity}
                renderCard={renderCard}
                actionsRef={chart}
              />
            </div>
          )}
          {sessions.length > shown.length ? (
            <p className="shrink-0 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
              Showing the {CHART_LIMIT} most recent main-agent sessions.
            </p>
          ) : null}
        </DockedPanel>
        ) : undefined
      }
    >
      <Tabs value={view} onValueChange={(v) => setView(v as "sessions" | "roles")}>
        <TabsList>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="roles">Roles (.pi/agents)</TabsTrigger>
        </TabsList>
      </Tabs>
      {view === "roles" ? (
        <AgentRolesPanel />
      ) : (
        <>
      {listing && listing.liveMainAgents > 1 ? (
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-200">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {listing.liveMainAgents} main agents are open
            {listing.liveShells.length ? ` (shells ${joinNames(listing.liveShells)})` : ""}. Using{" "}
            <span className="font-mono">/rig start</span> in either one changes the engagement for both.
          </span>
        </div>
      ) : null}
      {message ? (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{message}</div>
      ) : null}

      {listing && sessions.length === 0 ? (
        <EmptyState
          graphic={<Bot className="h-10 w-10 text-muted-foreground" />}
          title="No agent sessions yet"
          message="Sessions appear here once the main agent runs on Boston."
        />
      ) : session ? (
        <>
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold tracking-tight">
              {session.role === "subagent" ? `${roleLabel(session)} — ${heading(session)}` : roleLabel(session)}
            </h1>
            <StatusLine session={session} parent={detail?.parent ?? null} onOpen={setSelectedId} />
          </div>
          <RunTranscriptView
            entries={entries}
            streaming={session.live?.state === "working"}
            emptyMessage={session.file ? "Nothing saved yet." : "Pi saves the session after its first prompt."}
          />
        </>
      ) : null}
        </>
      )}
    </PageShell>
  );
}
