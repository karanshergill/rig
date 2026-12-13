import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Database, Map as MapIcon, RefreshCw, ShieldBan } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { PageShell } from "@/components/PageShell";
import { relativeTime } from "@/lib/utils";

interface ScopeEntry {
  id: number;
  key: string;
  pattern: string;
  list: "allow" | "deny";
  kind: "host" | "wildcard";
  status: "unobserved" | "observed" | "blocked" | "wildcard_unexpanded";
  provenance: string;
  caidoProjectId: string;
  caidoScopeId: string;
  sourceRef: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

interface BaselineCounts {
  total: number;
  unobserved: number;
  observed: number;
  wildcardUnexpanded: number;
  blocked: number;
}

interface WildcardHandoffItem {
  key: string;
  pattern: string;
  caidoProjectId: string;
  caidoScopeId: string;
}

interface BaselinePayload {
  engagement: string;
  entries: ScopeEntry[];
  counts: BaselineCounts;
  wildcardHandoff: WildcardHandoffItem[];
  readEpoch: number | null;
}

interface MapApiResponse {
  ok: boolean;
  engagement: string | null;
  hydra: { ok: boolean; nodeReady: boolean; indexerReady: boolean };
  baseline: BaselinePayload | null;
  message?: string;
}

function statusBadge(status: ScopeEntry["status"]) {
  if (status === "observed") {
    return <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-mono text-[11px]">observed</Badge>;
  }
  if (status === "wildcard_unexpanded") {
    return <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 font-mono text-[11px]">wildcard_unexpanded</Badge>;
  }
  if (status === "blocked") {
    return <Badge className="bg-red-500/15 text-red-300 border-red-500/30 font-mono text-[11px]">blocked</Badge>;
  }
  return <Badge variant="secondary" className="font-mono text-[11px]">unobserved</Badge>;
}

export function AppMapPage() {
  const [data, setData] = useState<MapApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/map");
      const json = (await res.json()) as MapApiResponse;
      if (!res.ok || !json.ok) throw new Error(json.message ?? "Could not load Application Map.");
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load Application Map.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSyncScope() {
    setSyncing(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/map/sync-scope", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ engagement: data?.engagement ?? undefined }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        state?: string;
        wrote?: boolean;
        message?: string;
        counts?: BaselineCounts;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.message ?? "Failed to sync scope into HydraDB.");
      }
      if (json.state === "awaiting_scope") {
        setNotice(json.message ?? "Paused at awaiting_scope — allowlist is empty, no map writes.");
      } else {
        setNotice(`Synced ${json.counts?.total ?? 0} ScopeEntry record(s) from Caido into HydraDB.`);
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to sync scope.");
    } finally {
      setSyncing(false);
    }
  }

  const baseline = data?.baseline ?? null;
  const counts = baseline?.counts ?? { total: 0, unobserved: 0, observed: 0, wildcardUnexpanded: 0, blocked: 0 };

  return (
    <PageShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight">Application Map</h1>
              <Badge variant="outline" className="font-mono text-[11px]">M0 · Baseline View</Badge>
              {data?.hydra ? (
                <Badge
                  variant="outline"
                  className={
                    data.hydra.nodeReady
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[11px]"
                      : "border-red-500/40 bg-red-500/10 text-red-300 text-[11px]"
                  }
                >
                  <Database className="mr-1 h-3 w-3" />
                  {data.hydra.nodeReady ? "HydraDB ready" : "HydraDB offline"}
                </Badge>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground">
              Declared Caido scope ledger in HydraDB. Available even with zero captures; observed surfaces and operations enrich this map in M1–M4.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => void handleSyncScope()}
              disabled={syncing || !data?.engagement || !data?.hydra?.nodeReady}
            >
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing…" : "Sync from Caido Scope"}
            </Button>
          </div>
        </div>

        {error ? (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{error}</div>
        ) : null}
        {notice ? (
          <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">{notice}</div>
        ) : null}

        {!loading && !data?.engagement ? (
          <EmptyState
            graphic={<MapIcon className="h-10 w-10 text-muted-foreground" />}
            title="No active engagement"
            message="Select or create an engagement first to build its Application Map."
          />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardHeader className="pb-1 pt-3">
                  <CardDescription className="text-xs">Total rules</CardDescription>
                  <CardTitle className="text-2xl font-semibold">{counts.total}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-1 pt-3">
                  <CardDescription className="text-xs">Unobserved hosts</CardDescription>
                  <CardTitle className="text-2xl font-semibold">{counts.unobserved}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-1 pt-3">
                  <CardDescription className="text-xs">Wildcards (04a)</CardDescription>
                  <CardTitle className="text-2xl font-semibold text-amber-300">{counts.wildcardUnexpanded}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-1 pt-3">
                  <CardDescription className="text-xs">Blocked (denylist)</CardDescription>
                  <CardTitle className="text-2xl font-semibold text-red-300">{counts.blocked}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-1 pt-3">
                  <CardDescription className="text-xs">Observed</CardDescription>
                  <CardTitle className="text-2xl font-semibold text-emerald-300">{counts.observed}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {baseline && baseline.wildcardHandoff.length > 0 ? (
              <div className="flex items-start gap-2.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                  <div className="font-medium">
                    04a · Subdomain Mapper Handoff ({baseline.wildcardHandoff.length} unexpanded wildcard{baseline.wildcardHandoff.length === 1 ? "" : "s"})
                  </div>
                  <p className="text-amber-200/80">
                    The Application Mapper keeps wildcards unexpanded and hands them off via the Main Agent to the Subdomain Mapper:{" "}
                    {baseline.wildcardHandoff.map((w) => (
                      <span key={w.key} className="mr-1.5 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px]">
                        {w.pattern}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            ) : null}

            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm">ScopeEntry Ledger</CardTitle>
                    <CardDescription className="text-xs">
                      Engagement <span className="font-mono">{data?.engagement}</span>
                      {baseline?.readEpoch != null ? ` · HydraDB epoch ${baseline.readEpoch}` : ""}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!baseline || baseline.entries.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground space-y-2">
                    <p>No ScopeEntry records synced into HydraDB for <span className="font-mono">{data?.engagement}</span> yet.</p>
                    <p>Click <strong>Sync from Caido Scope</strong> above to build the M0 baseline.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 pr-4 font-medium">Pattern</th>
                          <th className="py-2 pr-4 font-medium">List</th>
                          <th className="py-2 pr-4 font-medium">Kind</th>
                          <th className="py-2 pr-4 font-medium">Status</th>
                          <th className="py-2 pr-4 font-medium">Caido Citation</th>
                          <th className="py-2 font-medium">Synced</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {baseline.entries.map((entry) => (
                          <tr key={entry.key} className="hover:bg-muted/30">
                            <td className="py-2.5 pr-4 font-mono font-medium">
                              <span className="inline-flex items-center gap-1.5">
                                {entry.list === "deny" ? <ShieldBan className="h-3.5 w-3.5 text-red-400" /> : null}
                                {entry.pattern}
                              </span>
                            </td>
                            <td className="py-2.5 pr-4">
                              <Badge variant="outline" className="font-mono text-[10px]">
                                {entry.list}
                              </Badge>
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-muted-foreground">{entry.kind}</td>
                            <td className="py-2.5 pr-4">{statusBadge(entry.status)}</td>
                            <td className="py-2.5 pr-4 font-mono text-[11px] text-muted-foreground" title={entry.sourceRef}>
                              {entry.sourceRef.length > 22 ? `${entry.sourceRef.slice(0, 12)}…:${entry.caidoScopeId}` : entry.sourceRef}
                            </td>
                            <td className="py-2.5 text-muted-foreground">
                              {entry.lastSeenAt ? relativeTime(entry.lastSeenAt) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </PageShell>
  );
}
