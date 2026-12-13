import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Power, RefreshCw, Terminal } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageShell } from "@/components/PageShell";
import { DockedPanel } from "@/components/DockedPanel";
import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { BrowserTerminal } from "@/components/BrowserTerminal";

interface Shell {
  name: string;
  createdAt: string;
  attached: number;
}

const NAME_PATTERN = "[A-Za-z0-9_\\-]{1,32}";

function started(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toISOString().slice(5, 16).replace("T", " ") + "Z";
}

function openIn(attached: number) {
  return attached ? `open in ${attached} tab${attached > 1 ? "s" : ""}` : "not open";
}

export function TerminalPage() {
  const [shells, setShells] = useState<Shell[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [terminating, setTerminating] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/terminal/sessions");
      const data = await res.json();
      if (data.ok) setShells(data.sessions);
      else setMessage(data.message || "Could not list the shells.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not list the shells.");
    }
  }, []);

  // Keep the list, including which shells are open elsewhere, current.
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function post(path: string, body: Record<string, unknown>) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.ok) setMessage(data.message || "The request failed.");
      return data.ok ? (data as { session?: Shell }) : null;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "The request failed.");
      return null;
    } finally {
      setBusy(false);
      void load();
    }
  }

  async function createShell() {
    const reply = await post("/api/terminal/sessions", { name: newName.trim() });
    if (reply?.session) {
      setNewName("");
      setSelected(reply.session.name);
    }
  }

  async function renameShell(name: string) {
    const reply = await post("/api/terminal/sessions/rename", { name, newName: renameValue.trim() });
    if (reply?.session) {
      setRenaming(null);
      if (selected === name) setSelected(reply.session.name);
    }
  }

  async function terminateShell(name: string) {
    if ((await post("/api/terminal/sessions/terminate", { name })) && selected === name) setSelected(null);
  }

  return (
    <PageShell
      panel={
        <DockedPanel
          id="shells"
          title="Shells"
          actions={
            <Button variant="ghost" size="icon-xs" aria-label="Refresh" title="Refresh" onClick={() => void load()}>
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          }
        >
          <form
            className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              void createShell();
            }}
          >
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="name (optional)"
              pattern={NAME_PATTERN}
              maxLength={32}
              className="h-8 min-w-0 flex-1 font-mono text-sm"
            />
            <Button type="submit" size="sm" disabled={busy}>
              <Plus className="mr-1 h-3.5 w-3.5" />
              New
            </Button>
          </form>

          <ScrollArea className="min-h-0 flex-1">
            {shells.length === 0 ? (
              <p className="px-4 py-3 text-xs text-muted-foreground">No shells running.</p>
            ) : (
              shells.map((shell) =>
                renaming === shell.name ? (
                  <form
                    key={shell.name}
                    className="flex items-center gap-2 border-b border-border px-4 py-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void renameShell(shell.name);
                    }}
                  >
                    <Input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      pattern={NAME_PATTERN}
                      maxLength={32}
                      required
                      className="h-8 min-w-0 flex-1 font-mono text-sm"
                    />
                    <Button type="submit" size="sm" disabled={busy}>Save</Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setRenaming(null)}>
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <EntityRow
                    key={shell.name}
                    leading={<Terminal className="h-4 w-4 text-muted-foreground" />}
                    title={shell.name}
                    titleTextClassName="truncate font-mono"
                    subtitle={`${started(shell.createdAt)} · ${openIn(shell.attached)}`}
                    selected={selected === shell.name}
                    onClick={() => setSelected(shell.name)}
                    trailing={
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          title="Rename"
                          aria-label={`Rename ${shell.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setRenaming(shell.name);
                            setRenameValue(shell.name);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          title="Terminate"
                          aria-label={`Terminate ${shell.name}`}
                          className="text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTerminating(shell.name);
                          }}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    }
                  />
                ),
              )
            )}
          </ScrollArea>

          {message && (
            <div className="shrink-0 border-t border-red-500/40 bg-red-500/10 px-4 py-2 text-xs text-red-200">
              {message}
            </div>
          )}
          <p className="shrink-0 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
            Closing a tab leaves its shell running. Type <span className="font-mono">exit</span>, or use the power button, to end it.
          </p>

          <AlertDialog open={terminating !== null} onOpenChange={(open) => !open && setTerminating(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Terminate {terminating}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The shell and anything still running in it stop now. Tabs showing it are disconnected.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => terminating && void terminateShell(terminating)}
                >
                  Terminate
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DockedPanel>
      }
    >
      {selected ? (
        <BrowserTerminal autoConnect sessionName={selected} onClosed={() => void load()} />
      ) : (
        <EmptyState
          graphic={<Terminal className="h-10 w-10 text-muted-foreground" />}
          title="No shell open"
          message="Choose a shell from the list, or start a new one."
          action="New shell"
          onAction={() => void createShell()}
        />
      )}
    </PageShell>
  );
}
