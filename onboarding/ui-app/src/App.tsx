import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Archive,
  Bot,
  CheckCircle2,
  FolderKanban,
  LayoutGrid,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  X,
  AlertTriangle,
  PanelLeftClose,
  PanelLeftOpen,
  Terminal as TerminalIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TerminalPage } from "@/components/TerminalPage";
import { AgentsPage } from "@/components/AgentsPage";
import { PageShell } from "@/components/PageShell";
import { PageObservationCard } from "@/components/PageObservationCard";
import { DockedPanel } from "@/components/DockedPanel";
import { EntityRow } from "@/components/EntityRow";
import { SidebarShell } from "@/components/SidebarShell";
import { SidebarNavItem } from "@/components/SidebarNavItem";
import { primarySidebarStyles } from "@/components/primary-sidebar-styles";
import { useSidebar } from "@/context/SidebarContext";

type View = "engagements" | "agents" | "board" | "health" | "terminal";

interface EngagementItem {
  engagement: string;
  workspace: string;
  state: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  caido?: { instanceUrl?: string; projectId?: string | null; scopeId?: string | null };
  error?: string;
}

interface ScopeData {
  id: string;
  name: string;
  allowlist: string[];
  denylist: string[];
  indexed?: boolean;
}

interface CaseItem {
  id: string;
  question: string;
  engagement: string | null;
  projectId: string | null;
  scopeId: string | null;
  reviewState: string;
  savedAt: string | null;
  expected: string | null;
  steps: string[];
  result: string | null;
  requestIds: string[];
  receipt: { name: string; sha256: string } | null;
  captureReviewMethod: string | null;
  captureReviewMethodSha256: string | null;
  column: "enrolled" | "reviewed" | "awaiting_review";
  review: {
    method: string | null;
    model: string | null;
    provider: string | null;
    finishedAt: string | null;
    payloadVerified: boolean | null;
    witnessVerified: boolean | null;
    stopReason: string | null;
    result: unknown;
  } | null;
}

interface OverviewData {
  ok: boolean;
  generatedAt: string;
  engagements: {
    ok: boolean;
    active: string | null;
    engagements: EngagementItem[];
    archived: string[];
  };
  cases: { ok: boolean; error?: string; items: CaseItem[] };
  services: {
    units: { name: string; status: string; scope?: string }[];
    caidoAuthReady: boolean;
    jxscout: {
      state: string;
      message: string;
      live?: {
        running: boolean;
        pid: number | null;
        scope: string | null;
        projectName: string | null;
        workingDirectory: string | null;
      };
    };
  };
  methods: { name: string; bytes: number; sha256: string }[];
}

function shortDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toISOString().replace("T", " ").slice(0, 16) + "Z";
}

function parseLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function StatusBadge({ status }: { status: string }) {
  const ok = ["scope_reviewed", "active", "matched"].includes(status);
  const warn = ["awaiting_scope", "preparing", "created", "unbound"].includes(status);
  const err = ["invalid", "inactive", "failed", "mismatch", "not_running"].includes(status);
  const cls = ok
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
    : warn
    ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
    : err
    ? "border-red-500/40 bg-red-500/10 text-red-300"
    : "border-border bg-muted text-muted-foreground";
  return (
    <Badge variant="outline" className={cls}>
      {status || "unknown"}
    </Badge>
  );
}

export function App() {
  const [view, setView] = useState<View>("engagements");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [scope, setScope] = useState<ScopeData | null>(null);
  const [scopeError, setScopeError] = useState<string | null>(null);
  const [scopeLoading, setScopeLoading] = useState(false);
  const [scopeEditing, setScopeEditing] = useState(false);
  const [allowText, setAllowText] = useState("");
  const [denyText, setDenyText] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [activeOnly, setActiveOnly] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseItem | null>(null);

  const loadScope = useCallback(async (slug: string | null) => {
    if (!slug) {
      setScope(null);
      setScopeError(null);
      setScopeEditing(false);
      return;
    }
    setScopeLoading(true);
    setScopeError(null);
    try {
      const res = await fetch(`/api/engagements/scope?engagement=${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (!data.ok || !data.scope) {
        setScope(null);
        setScopeError(data.message || "Could not read live Caido scope.");
      } else {
        setScope(data.scope);
      }
    } catch (err) {
      setScope(null);
      setScopeError(err instanceof Error ? err.message : "Scope request failed.");
    } finally {
      setScopeLoading(false);
    }
  }, []);

  const loadOverview = useCallback(
    async (refreshScope = true) => {
      try {
        const res = await fetch("/api/overview");
        const data: OverviewData = await res.json();
        if (!res.ok || !data.ok) throw new Error("Failed to load RIG overview.");
        setOverview(data);
        if (refreshScope) {
          await loadScope(data.engagements.active);
        }
      } catch (err) {
        setToast({
          text: err instanceof Error ? err.message : "Could not load RIG overview.",
          ok: false,
        });
      }
    },
    [loadScope]
  );

  useEffect(() => {
    loadOverview(true);
  }, [loadOverview]);

  // Keep the top bar and the rest of the overview current while the page is open: the main
  // agent's /rig commands and other tabs change engagement state on Boston. The scope is not
  // reread here, because reading it back from Caido also records the engagement's state.
  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const res = await fetch("/api/overview");
      const data: OverviewData = await res.json();
      if (res.ok && data.ok) setOverview(data);
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  async function apiPost(path: string, body: Record<string, unknown> = {}) {
    setBusy(true);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setToast({
        text: data.message || (data.ok ? "Done." : "Operation failed."),
        ok: Boolean(data.ok),
      });
      setScopeEditing(false);
      await loadOverview(true);
    } catch (err) {
      setToast({ text: err instanceof Error ? err.message : "Request failed.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveScope() {
    const slug = overview?.engagements.active;
    if (!slug) return;
    setBusy(true);
    try {
      const res = await fetch("/api/engagements/scope", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engagement: slug,
          allowlist: parseLines(allowText),
          denylist: parseLines(denyText),
        }),
      });
      const data = await res.json();
      setToast({
        text: data.message || (data.ok ? "Scope saved to Caido." : "Failed to save scope."),
        ok: Boolean(data.ok),
      });
      if (data.ok && data.scope) {
        setScope(data.scope);
        setScopeEditing(false);
      }
      await loadOverview(false);
    } catch (err) {
      setToast({ text: err instanceof Error ? err.message : "Could not save scope.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  const { sidebarOpen, toggleSidebar } = useSidebar();

  // How many agent sessions are open, for the sidebar's live count.
  const [agentsLive, setAgentsLive] = useState(0);
  useEffect(() => {
    async function poll() {
      const data = await (await fetch("/api/agents/live")).json();
      if (data.ok) setAgentsLive(data.liveTotal);
    }
    void poll();
    const timer = window.setInterval(() => void poll(), 5000);
    return () => window.clearInterval(timer);
  }, []);

  // Paperclip's "[" shortcut (ui/src/hooks/useKeyboardShortcuts.ts) shows or hides the sidebar,
  // except while typing in a field or the terminal.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "[" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      toggleSidebar();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  const allEngagements = overview?.engagements.engagements ?? [];
  const active = allEngagements.find((e) => e.active) ?? null;
  const others = allEngagements.filter((e) => !e.active);
  const archived = overview?.engagements.archived ?? [];
  const allCases = overview?.cases.items ?? [];
  const filteredCases = allCases.filter(
    (c) => !activeOnly || !active || c.engagement === active.engagement
  );

  return (
    <div className="paperclip-app-shell flex h-dvh flex-col overflow-clip bg-background text-foreground">
      <div className="app-main-row flex min-h-0 flex-1 overflow-clip">
      <SidebarShell open={sidebarOpen} resizable storageKey="rig.sidebar.width">
        <aside className="w-full h-full min-h-0 flex flex-col border-r border-border bg-background">
          <div className="flex h-(--sz-60px) shrink-0 items-center gap-2.5 px-5">
            <div className="h-7 w-7 shrink-0 rounded-md bg-primary text-primary-foreground font-bold flex items-center justify-center text-sm">
              R
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight leading-none">RIG</div>
              <div className="text-[11px] text-muted-foreground mt-0.5 truncate">Boston Control Plane</div>
            </div>
          </div>

          <nav className={primarySidebarStyles.nav}>
            <div className={primarySidebarStyles.group}>
              <SidebarNavItem
                label="Engagements"
                icon={FolderKanban}
                active={view === "engagements"}
                onClick={() => setView("engagements")}
              />
              <SidebarNavItem
                label="Agents"
                icon={Bot}
                active={view === "agents"}
                onClick={() => setView("agents")}
                liveCount={agentsLive}
              />
              <SidebarNavItem
                label="Case Board"
                icon={LayoutGrid}
                active={view === "board"}
                onClick={() => setView("board")}
                badge={allCases.length}
                badgeLabel="saved cases"
              />
              <SidebarNavItem
                label="System Health"
                icon={Activity}
                active={view === "health"}
                onClick={() => setView("health")}
              />
              <SidebarNavItem
                label="Terminal"
                icon={TerminalIcon}
                active={view === "terminal"}
                onClick={() => setView("terminal")}
              />
            </div>
          </nav>

          <div className="shrink-0 border-t border-border px-5 py-3 space-y-2">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
              Services
            </div>
            <div className="space-y-1.5">
              {(overview?.services.units ?? []).map((u) => (
                <div key={u.name} className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        u.status === "active" ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    {u.name.replace(/^rig-/, "")}
                  </span>
                  <span className="font-mono text-[11px]">{u.status}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </SidebarShell>

      {/* Main workspace */}
      <div className="app-content-column flex h-full min-w-0 flex-1 flex-col">
        <header className="h-(--sz-60px) shrink-0 flex items-center gap-3 border-b border-border px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon-sm"
            className="-ml-2 size-9 shrink-0 text-muted-foreground"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            title={sidebarOpen ? "Hide sidebar ( [ )" : "Show sidebar ( [ )"}
          >
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </Button>
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="text-xs text-muted-foreground">Active engagement</span>
            {active ? (
              <>
                <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-medium">
                  {active.engagement}
                </Badge>
                <StatusBadge status={active.state} />
              </>
            ) : (
              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-300">
                None selected
              </Badge>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => loadOverview(true)} disabled={busy}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Refresh
          </Button>
        </header>

        {toast && (
          <div
            className={`mx-6 mt-4 shrink-0 px-3.5 py-2.5 rounded-md border text-xs flex items-start justify-between gap-3 whitespace-pre-wrap ${
              toast.ok
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-red-500/40 bg-red-500/10 text-red-200"
            }`}
          >
            <span>{toast.text}</span>
            <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="app-content-row flex min-h-0 flex-1">
          {view === "terminal" && <TerminalPage />}
          {view === "agents" && <AgentsPage />}
          {view === "engagements" && (
            <PageShell
              panel={
                <DockedPanel
                  id="engagements"
                  title="Other engagements"
                  actions={<span className="text-xs text-muted-foreground">{others.length}</span>}
                >
                  <form
                    className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const slug = newSlug.trim();
                      if (!slug) return;
                      setNewSlug("");
                      apiPost("/api/engagements/prepare", { engagement: slug });
                    }}
                  >
                    <Input
                      value={newSlug}
                      onChange={(e) => setNewSlug(e.target.value)}
                      placeholder="new-engagement-slug"
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={63}
                      required
                      className="h-8 min-w-0 flex-1 text-sm"
                    />
                    <Button type="submit" size="sm" disabled={busy}>
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      New
                    </Button>
                  </form>

                  <ScrollArea className="min-h-0 flex-1">
                    {others.length === 0 ? (
                      <p className="px-4 py-3 text-xs text-muted-foreground">No other engagements.</p>
                    ) : (
                      others.map((item) => (
                        <EntityRow
                          key={item.engagement}
                          leading={<FolderKanban className="h-4 w-4 text-muted-foreground" />}
                          title={item.engagement}
                          subtitle={
                            <>
                              <StatusBadge status={item.state} /> {shortDate(item.updatedAt)}
                            </>
                          }
                          trailing={
                            <>
                              {item.state !== "invalid" && (
                                <Button
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => apiPost("/api/engagements/switch", { engagement: item.engagement })}
                                >
                                  Switch
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={busy}
                                title="Archive"
                                aria-label={`Archive ${item.engagement}`}
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Archive engagement "${item.engagement}"? Caido project and Beads history are preserved.`
                                    )
                                  ) {
                                    apiPost("/api/engagements/archive", { engagement: item.engagement });
                                  }
                                }}
                              >
                                <Archive className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          }
                        />
                      ))
                    )}
                  </ScrollArea>

                  {archived.length > 0 && (
                    <div className="shrink-0 space-y-2 border-t border-border px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Archived · {archived.length}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {archived.map((name) => (
                          <Badge key={name} variant="secondary" className="font-mono text-xs">
                            {name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </DockedPanel>
              }
            >
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Engagements</h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  One active engagement at a time. Scope is read from and saved directly to Caido.
                </p>
              </div>

              {/* Active Engagement Card (shown once) */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CardTitle className="text-base">
                        {active ? active.engagement : "No Active Engagement"}
                      </CardTitle>
                      {active && <StatusBadge status={active.state} />}
                    </div>
                    {active && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => apiPost("/api/engagements/clear-active", {})}
                        >
                          Clear Active
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={busy}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Archive engagement "${active.engagement}"? Caido project and Beads history are preserved.`
                              )
                            ) {
                              apiPost("/api/engagements/archive", { engagement: active.engagement });
                            }
                          }}
                        >
                          <Archive className="h-3.5 w-3.5 mr-1.5" />
                          Archive
                        </Button>
                      </div>
                    )}
                  </div>
                  {!active && (
                    <CardDescription>
                      Create a new engagement or switch to another one in the list on the right.
                    </CardDescription>
                  )}
                </CardHeader>
                {active && (
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Caido Project ID
                        </div>
                        <div className="font-mono text-xs mt-1 break-all">
                          {active.caido?.projectId || "not bound"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Caido Scope ID
                        </div>
                        <div className="font-mono text-xs mt-1">
                          {active.caido?.scopeId || "not bound"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          JXScout Collection
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {overview?.services.jxscout.live?.running && overview.services.jxscout.live.projectName ? (
                            <Badge
                              variant="outline"
                              className={
                                overview.services.jxscout.live.projectName === active.engagement
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-mono text-[11px]"
                                  : "border-amber-500/40 bg-amber-500/10 text-amber-300 font-mono text-[11px]"
                              }
                            >
                              live: {overview.services.jxscout.live.projectName}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-red-500/40 bg-red-500/10 text-red-300 text-[11px]">
                              not running
                            </Badge>
                          )}
                          <StatusBadge status={overview?.services.jxscout.state ?? "unverified"} />
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Updated
                        </div>
                        <div className="font-mono text-xs mt-1">{shortDate(active.updatedAt)}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{overview?.services.jxscout.message}</p>
                  </CardContent>
                )}
              </Card>

              {/* Caido Scope Card: clean view mode + explicit Edit toggle */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        Caido Scope
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {!active
                          ? "Select or create an engagement to view its Caido scope."
                          : scopeLoading
                          ? `Loading live Caido scope for ${active.engagement}...`
                          : scopeError
                          ? scopeError
                          : scope
                          ? `Preset "${scope.name}" (ID ${scope.id}) · ${scope.allowlist.length} in scope, ${scope.denylist.length} out of scope`
                          : "—"}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!active || busy || scopeLoading}
                        onClick={() => loadScope(active?.engagement ?? null)}
                      >
                        Reload
                      </Button>
                      {!scopeEditing ? (
                        <Button
                          size="sm"
                          disabled={!active || !scope || busy || scopeLoading}
                          onClick={() => {
                            if (!scope) return;
                            setAllowText(scope.allowlist.join("\n"));
                            setDenyText(scope.denylist.join("\n"));
                            setScopeEditing(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1.5" />
                          Edit Scope
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" disabled={busy} onClick={handleSaveScope}>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                            Save to Caido
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => setScopeEditing(false)}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!scopeEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-md border border-border bg-background/60 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            In Scope
                          </span>
                          <Badge variant="secondary">{scope?.allowlist.length ?? 0}</Badge>
                        </div>
                        {scope?.allowlist.length ? (
                          <ul className="space-y-1.5">
                            {scope.allowlist.map((pat) => (
                              <li
                                key={pat}
                                className="font-mono text-xs px-2.5 py-1.5 rounded border border-border border-l-2 border-l-emerald-500 bg-card break-all"
                              >
                                {pat}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-muted-foreground">No in-scope patterns.</p>
                        )}
                      </div>

                      <div className="rounded-md border border-border bg-background/60 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Out of Scope
                          </span>
                          <Badge variant="secondary">{scope?.denylist.length ?? 0}</Badge>
                        </div>
                        {scope?.denylist.length ? (
                          <ul className="space-y-1.5">
                            {scope.denylist.map((pat) => (
                              <li
                                key={pat}
                                className="font-mono text-xs px-2.5 py-1.5 rounded border border-border border-l-2 border-l-red-500 bg-card break-all"
                              >
                                {pat}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-muted-foreground">No out-of-scope exclusions.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="scope-allow">In Scope (one host/glob pattern per line)</Label>
                        <Textarea
                          id="scope-allow"
                          rows={6}
                          value={allowText}
                          onChange={(e) => setAllowText(e.target.value)}
                          placeholder={"*.example.com\napi.example.com"}
                          className="font-mono text-xs"
                          disabled={busy}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="scope-deny">Out of Scope (one host/glob pattern per line)</Label>
                        <Textarea
                          id="scope-deny"
                          rows={6}
                          value={denyText}
                          onChange={(e) => setDenyText(e.target.value)}
                          placeholder={"assets.example.com\nlogout.example.com"}
                          className="font-mono text-xs"
                          disabled={busy}
                        />
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Caido is the single source of truth. Saving updates Caido directly and immediately updates Caido→JXScout forwarding.
                  </p>
                </CardContent>
              </Card>
              {active && (
                <PageObservationCard
                  key={JSON.stringify([active.engagement, active.caido?.instanceUrl, active.caido?.projectId, active.caido?.scopeId])}
                  engagement={active.engagement}
                />
              )}
            </PageShell>
          )}
          {(view === "board" || view === "health") && (
          <PageShell>
          <div className="max-w-6xl w-full space-y-5">
          {view === "board" && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">Case Board</h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Saved cases from Beads (read-only) and capture-review results.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeOnly}
                    onChange={(e) => setActiveOnly(e.target.checked)}
                    className="rounded border-border"
                  />
                  Active engagement only
                </label>
              </div>

              {overview && !overview.cases.ok && (
                <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  {overview.cases.error || "Could not read Beads case store."}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                {(
                  [
                    { key: "enrolled", title: "Enrolled (Pending Review)" },
                    { key: "reviewed", title: "Reviewed (Awaiting Decision)" },
                    { key: "awaiting_review", title: "Awaiting Review (Unenrolled)" },
                  ] as const
                ).map((col) => {
                  const colItems = filteredCases.filter((c) => c.column === col.key);
                  return (
                    <Card key={col.key}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm">{col.title}</CardTitle>
                          <Badge variant="secondary">{colItems.length}</Badge>
                        </div>
                      </CardHeader>
                      <Separator />
                      <CardContent className="pt-3 space-y-2.5">
                        {colItems.length === 0 ? (
                          <p className="text-xs text-muted-foreground">No cases in this column.</p>
                        ) : (
                          colItems.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedCase(item)}
                              className="w-full text-left rounded-md border border-border bg-background/60 hover:border-primary/60 p-3 transition-colors space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs text-muted-foreground">{item.id}</span>
                                <Badge variant="outline" className="text-[11px]">
                                  {item.engagement || "unknown"}
                                </Badge>
                              </div>
                              <div className="text-sm font-medium leading-snug">{item.question}</div>
                              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                <span>{item.requestIds.length} req(s)</span>
                                <span className="font-mono">{shortDate(item.savedAt)}</span>
                              </div>
                            </button>
                          ))
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}

          {view === "health" && (
            <>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">System Health</h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Boston services, Caido auth, JXScout collection binding, and pinned methods.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Services</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {(overview?.services.units ?? []).map((u) => (
                      <div
                        key={u.name}
                        className="flex items-center justify-between pb-2 border-b border-border last:border-0 last:pb-0"
                      >
                        <span className="font-mono text-xs">
                          {u.name}.service{" "}
                          {u.scope && (
                            <span className="text-muted-foreground">({u.scope})</span>
                          )}
                        </span>
                        <StatusBadge status={u.status} />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Runtime &amp; Capture</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-border">
                      <span className="text-sm">Caido API Token Cache</span>
                      <StatusBadge status={overview?.services.caidoAuthReady ? "active" : "inactive"} />
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-border">
                      <span className="text-sm">JXScout Live Project</span>
                      {overview?.services.jxscout.live?.running && overview.services.jxscout.live.projectName ? (
                        <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-mono text-xs">
                          {overview.services.jxscout.live.projectName} (PID {overview.services.jxscout.live.pid})
                        </Badge>
                      ) : (
                        <StatusBadge status="inactive" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">JXScout Verified Binding</span>
                      <StatusBadge status={overview?.services.jxscout.state ?? "unverified"} />
                    </div>
                    <p className="text-xs text-muted-foreground">{overview?.services.jxscout.message}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Methods (SHA-256)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                          <th className="py-2 pr-3 font-medium">File</th>
                          <th className="py-2 px-3 font-medium">Bytes</th>
                          <th className="py-2 pl-3 font-medium">SHA-256</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(overview?.methods ?? []).map((m) => (
                          <tr key={m.name} className="border-b border-border last:border-0">
                            <td className="py-2 pr-3 font-mono text-xs">{m.name}</td>
                            <td className="py-2 px-3 font-mono text-xs">{m.bytes}</td>
                            <td className="py-2 pl-3 font-mono text-xs break-all text-muted-foreground">
                              {m.sha256}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
          </div>
          </PageShell>
          )}
        </div>
      </div>
      </div>

      {/* Paperclip Radix Sheet for Case Details */}
      <Sheet open={Boolean(selectedCase)} onOpenChange={(open) => !open && setSelectedCase(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selectedCase && (
            <>
              <SheetHeader>
                <div className="font-mono text-xs text-muted-foreground">
                  {selectedCase.id} · {selectedCase.engagement || "unknown"}
                </div>
                <SheetTitle>{selectedCase.question}</SheetTitle>
                <SheetDescription>
                  Saved {shortDate(selectedCase.savedAt)} · State: {selectedCase.reviewState}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Caido Project / Scope / Request IDs
                  </div>
                  <div className="font-mono text-xs">
                    {selectedCase.projectId || "—"} / scope {selectedCase.scopeId || "—"} / reqs:{" "}
                    {selectedCase.requestIds.join(", ") || "—"}
                  </div>
                </div>
                {selectedCase.expected && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Expected</div>
                    <pre className="p-2.5 rounded-md border border-border bg-background font-mono text-xs whitespace-pre-wrap">
                      {selectedCase.expected}
                    </pre>
                  </div>
                )}
                {selectedCase.result && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                      Observed Result
                    </div>
                    <pre className="p-2.5 rounded-md border border-border bg-background font-mono text-xs whitespace-pre-wrap">
                      {selectedCase.result}
                    </pre>
                  </div>
                )}
                {selectedCase.steps.length > 0 && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Steps</div>
                    <pre className="p-2.5 rounded-md border border-border bg-background font-mono text-xs whitespace-pre-wrap">
                      {selectedCase.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}
                    </pre>
                  </div>
                )}
                {selectedCase.receipt && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Receipt</div>
                    <pre className="p-2.5 rounded-md border border-border bg-background font-mono text-xs whitespace-pre-wrap">
                      {`${selectedCase.receipt.name}\nsha256: ${selectedCase.receipt.sha256}`}
                    </pre>
                  </div>
                )}
                {selectedCase.review && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                      Saved Capture Review
                    </div>
                    <pre className="p-2.5 rounded-md border border-border bg-background font-mono text-xs whitespace-pre-wrap">
                      {[
                        `method: ${selectedCase.review.method}`,
                        `model: ${selectedCase.review.provider}/${selectedCase.review.model}`,
                        `finished: ${shortDate(selectedCase.review.finishedAt)}`,
                        `payloadVerified: ${selectedCase.review.payloadVerified} · witnessVerified: ${selectedCase.review.witnessVerified}`,
                        `stopReason: ${selectedCase.review.stopReason}`,
                        "",
                        typeof selectedCase.review.result === "string"
                          ? selectedCase.review.result
                          : JSON.stringify(selectedCase.review.result, null, 2),
                      ].join("\n")}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
