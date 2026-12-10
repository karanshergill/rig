import { useEffect, useState } from "react";
import { Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Observation {
  citation: { instanceUrl: string; projectId: string; scopeId: string | null; requestId: string; responseId: string; httpql: string };
  url: string;
  statusCode: number;
  observedAt: string;
  title: string | null;
  links: { label: string; url: string }[];
  note: string | null;
}

type Source = "rig" | "browser";
type Result =
  | { ok: true; state: "ready"; observation: Observation; version: string }
  | { ok: true; state: "empty" | "pending" | "unchanged" }
  | { ok: false; message: string };
type State = { kind: "loading" | "empty" | "pending" } | { kind: "error"; message: string } | { kind: "ready"; observation: Observation };

function Evidence({ observation }: { observation: Observation }) {
  const { citation, links } = observation;
  return (
    <div className="min-w-0 space-y-3 border-t pt-3 text-sm [overflow-wrap:anywhere]">
      <div>
        <h3 className="font-medium">{observation.title || "No document title"}</h3>
        <p className="text-xs text-muted-foreground">HTTP {observation.statusCode} · {observation.observedAt}</p>
        <p className="font-mono text-xs">{observation.url}</p>
      </div>
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        {[["Caido instance", citation.instanceUrl], ["Project ID", citation.projectId], ["Scope ID", citation.scopeId ?? "None"], ["Request ID", citation.requestId], ["Response ID", citation.responseId], ["HTTPQL · paste into Caido", citation.httpql]].map(([label, value]) => (
          <div className="min-w-0" key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="whitespace-pre-wrap font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        <a className="text-foreground underline" href={citation.instanceUrl} target="_blank" rel="noreferrer">Open Caido</a>
        {" "}and paste the HTTPQL filter into this project’s HTTP History to open the cited exchange.
      </p>
      <div>
        <h4 className="font-medium">HTTP(S) links: referenced, not visited</h4>
        <p className="text-xs text-muted-foreground">Labels come from static HTML source. CSS and JavaScript are not evaluated.</p>
        {links.length ? (
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto text-xs">
            {links.map((link, index) => (
              <li key={index}><span>{link.label || "No source label"}</span><div className="font-mono text-muted-foreground">{link.url}</div></li>
            ))}
          </ul>
        ) : <p className="mt-2 text-xs">No HTTP(S) references reported.</p>}
      </div>
      {observation.note && <p className="text-xs text-muted-foreground">{observation.note}</p>}
    </div>
  );
}

export function PageObservationCard({ engagement }: { engagement: string }) {
  const [source, setSource] = useState<Source>("rig");
  const [linkedVisit] = useState(() => new URLSearchParams(window.location.search).get("pageVisit") ?? undefined);
  const visitId = source === "rig" ? linkedVisit : undefined;
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let timer: number | undefined;
    let request: AbortController | undefined;
    let closed = false;
    let knownVersion: string | undefined;
    setState({ kind: "loading" });
    async function refresh() {
      if (closed || request || document.visibilityState !== "visible") return;
      request = new AbortController();
      try {
        const response = await fetch("/api/page-observation", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ engagement, source, visitId, knownVersion }), signal: request.signal,
        });
        const result: Result = await response.json();
        if (closed) return;
        if (!result.ok) throw new Error(result.message);
        if (!response.ok) throw new Error(`Dashboard returned HTTP ${response.status}.`);
        if (result.state === "ready") {
          knownVersion = result.version;
          setState({ kind: "ready", observation: result.observation });
        } else if (result.state !== "unchanged") {
          knownVersion = undefined;
          setState({ kind: result.state });
        }
      } catch (error) {
        if (!closed) {
          knownVersion = undefined;
          setState({ kind: "error", message: error instanceof Error ? error.message : "Could not read the capture." });
        }
      } finally {
        request = undefined;
        if (!closed && document.visibilityState === "visible") timer = window.setTimeout(refresh, 10000);
      }
    }
    const visibilityChanged = () => { window.clearTimeout(timer); void refresh(); };
    void refresh();
    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      closed = true; request?.abort(); window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [engagement, source, visitId]);

  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base"><Paperclip className="h-4 w-4 text-muted-foreground" />Page observation</CardTitle>
        <CardDescription>{visitId ? `Showing the receipt for the linked RIG visit in ${engagement}.` :
          `Showing the most recently recorded ${source === "rig" ? "RIG page visit" : "user-activated browser document"} in ${engagement}.`} Caido supplies the citation. This view never opens or replays a page.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-1" role="group" aria-label="Recorded visit source">
          {(["rig", "browser"] as const).map(value => (
            <Button key={value} type="button" size="sm" variant={source === value ? "secondary" : "ghost"}
              aria-pressed={source === value} onClick={() => { if (source !== value) { setState({ kind: "loading" }); setSource(value); } }}>
              {value === "rig" ? "RIG visit" : "Browser visit"}
            </Button>
          ))}
        </div>
        {state.kind === "loading" && <p role="status" className="text-xs text-muted-foreground">Looking up the native receipt…</p>}
        {state.kind === "empty" && <p className="text-sm text-muted-foreground">{visitId ? "No capture for the linked visit in this scope." : source === "rig" ? "No RIG page visit recorded in this scope yet." : "No user-activated browser document recorded in this scope yet."}</p>}
        {state.kind === "pending" && <p role="status" className="text-sm text-muted-foreground">Visit recorded; waiting for its own response.</p>}
        {state.kind === "error" && <p role="alert" className="text-sm text-destructive [overflow-wrap:anywhere]">{state.message}</p>}
        {state.kind === "ready" && <Evidence observation={state.observation} />}
      </CardContent>
    </Card>
  );
}
