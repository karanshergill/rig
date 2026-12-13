import { useCallback, useEffect, useMemo, useState } from "react";
import { FileCode2, Plus, RefreshCw, Save, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { relativeTime } from "@/lib/utils";

export interface AgentRole {
  slug: string;
  filename: string;
  relativePath: string;
  name: string;
  description: string;
  color: string;
  model: string;
  thinking: string;
  tools: string;
  maxTurns: number | null;
  content: string;
  parseError: string | null;
  updatedAt: string;
}

export interface AvailableModel {
  id: string;
  provider: string;
  model: string;
  context: string | null;
}

interface RolesPayload {
  ok: boolean;
  roles: AgentRole[];
  models: AvailableModel[];
  thinkingLevels: string[];
  message?: string;
}

function readFrontmatterValue(content: string, key: string): string {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return "";
  const end = normalized.indexOf("\n---", 4);
  if (end === -1) return "";
  const lines = normalized.slice(4, end).split("\n");
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon <= 0) continue;
    if (trimmed.slice(0, colon).trim() === key) {
      return trimmed.slice(colon + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

function setFrontmatterValue(content: string, key: string, value: string): string {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    const line = value ? `${key}: ${value}\n` : "";
    return `---\n${line}---\n\n${normalized}`;
  }
  const end = normalized.indexOf("\n---", 4);
  if (end === -1) return content;
  const fmLines = normalized.slice(4, end).split("\n");
  const rest = normalized.slice(end);
  const idx = fmLines.findIndex((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return false;
    const colon = trimmed.indexOf(":");
    return colon > 0 && trimmed.slice(0, colon).trim() === key;
  });
  if (value) {
    const replacement = `${key}: ${value}`;
    if (idx >= 0) fmLines[idx] = replacement;
    else fmLines.push(replacement);
  } else if (idx >= 0) {
    fmLines.splice(idx, 1);
  }
  return `---\n${fmLines.join("\n")}${rest}`;
}

function defaultTemplate(slug: string, defaultModel: string): string {
  return `---
name: ${slug}
description: Custom RIG specialist role
color: blue
model: ${defaultModel}
thinking: medium
max_turns: 40
tools: read, grep, find, bash
---

You are RIG's ${slug} specialist.
`;
}

export function AgentRolesPanel() {
  const [roles, setRoles] = useState<AgentRole[]>([]);
  const [models, setModels] = useState<AvailableModel[]>([]);
  const [thinkingLevels, setThinkingLevels] = useState<string[]>([
    "off", "minimal", "low", "medium", "high", "xhigh", "max",
  ]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [newSlug, setNewSlug] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (preferredSlug?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agents/roles");
      const data = (await res.json()) as RolesPayload;
      if (!res.ok || !data.ok) throw new Error(data.message ?? "Could not load agent roles.");
      setRoles(data.roles);
      setModels(data.models);
      if (data.thinkingLevels?.length) setThinkingLevels(data.thinkingLevels);
      setSelectedSlug((current) => {
        const target = preferredSlug ?? current;
        if (target && data.roles.some((r) => r.slug === target)) return target;
        return data.roles[0]?.slug ?? null;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load agent roles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const selected = useMemo(
    () => roles.find((r) => r.slug === selectedSlug) ?? null,
    [roles, selectedSlug],
  );

  useEffect(() => {
    if (selected) {
      setDraft(selected.content);
      setNotice(null);
      setError(null);
    }
  }, [selected?.slug]);

  const draftModel = useMemo(() => readFrontmatterValue(draft, "model"), [draft]);
  const draftThinking = useMemo(() => readFrontmatterValue(draft, "thinking"), [draft]);
  const isDirty = selected ? draft !== selected.content : false;

  const modelOptions = useMemo(() => {
    const list = models.map((m) => m.id);
    if (draftModel && !list.includes(draftModel)) {
      return [draftModel, ...list];
    }
    return list;
  }, [models, draftModel]);

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/agents/roles/${encodeURIComponent(selected.slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });
      const data = (await res.json()) as { ok: boolean; role?: AgentRole; message?: string };
      if (!res.ok || !data.ok || !data.role) {
        throw new Error(data.message ?? "Failed to save role file.");
      }
      setRoles((prev) => prev.map((r) => (r.slug === data.role!.slug ? data.role! : r)));
      setDraft(data.role.content);
      setNotice(`Saved ${data.role.relativePath}. Applies on the next subagent spawn.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save role file.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate() {
    const slug = newSlug.trim().toLowerCase();
    if (!slug) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const defaultModel = models.find((m) => m.model === "gpt-5.6-sol")?.id
        ?? models[0]?.id
        ?? "github-copilot/gpt-5.6-sol";
      const content = defaultTemplate(slug, defaultModel);
      const res = await fetch(`/api/agents/roles/${encodeURIComponent(slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as { ok: boolean; role?: AgentRole; message?: string };
      if (!res.ok || !data.ok || !data.role) {
        throw new Error(data.message ?? "Failed to create role file.");
      }
      setNewSlug("");
      await load(data.role.slug);
      setNotice(`Created ${data.role.relativePath}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create role file.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Agent Roles</h1>
          <p className="text-xs text-muted-foreground">
            Edit <span className="font-mono">.pi/agents/&lt;role&gt;.md</span> frontmatter, model, thinking level, and system prompt. Changes apply on the next subagent spawn.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {error ? (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{error}</div>
      ) : null}
      {notice ? (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">{notice}</div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Defined roles</CardTitle>
            <CardDescription className="text-xs">{roles.length} file{roles.length === 1 ? "" : "s"} in .pi/agents/</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              {roles.map((role) => {
                const active = role.slug === selectedSlug;
                return (
                  <button
                    key={role.slug}
                    type="button"
                    onClick={() => setSelectedSlug(role.slug)}
                    className={`w-full rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? "border-primary/60 bg-accent text-accent-foreground"
                        : "border-transparent hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{role.slug}</span>
                      {role.model ? (
                        <Badge variant="secondary" className="max-w-[120px] truncate font-mono text-[10px]">
                          {role.model.includes("/") ? role.model.split("/")[1] : role.model}
                        </Badge>
                      ) : null}
                    </div>
                    {role.description ? (
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{role.description}</p>
                    ) : null}
                  </button>
                );
              })}
              {!loading && roles.length === 0 ? (
                <p className="text-xs text-muted-foreground">No role files yet.</p>
              ) : null}
            </div>

            <div className="border-t border-border pt-3 space-y-2">
              <Label htmlFor="new-role-slug" className="text-xs">New role</Label>
              <div className="flex gap-1.5">
                <Input
                  id="new-role-slug"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="subdomain-mapper"
                  className="h-8 font-mono text-xs"
                  onKeyDown={(e) => { if (e.key === "Enter") void handleCreate(); }}
                />
                <Button size="sm" variant="secondary" className="h-8 px-2.5" onClick={() => void handleCreate()} disabled={saving || !newSlug.trim()}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {selected ? (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCode2 className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="font-mono text-sm">{selected.relativePath}</CardTitle>
                  {isDirty ? <Badge variant="outline" className="text-[10px]">Unsaved</Badge> : null}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Updated {relativeTime(selected.updatedAt)}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="role-model" className="text-xs">Model</Label>
                  <select
                    id="role-model"
                    value={draftModel}
                    onChange={(e) => setDraft((prev) => setFrontmatterValue(prev, "model", e.target.value))}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 font-mono text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Inherit default model</option>
                    {modelOptions.map((id) => (
                      <option key={id} value={id}>{id}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="role-thinking" className="text-xs">Thinking level</Label>
                  <select
                    id="role-thinking"
                    value={draftThinking}
                    onChange={(e) => setDraft((prev) => setFrontmatterValue(prev, "thinking", e.target.value))}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 font-mono text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Inherit</option>
                    {thinkingLevels.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role-markdown" className="text-xs">Role file (YAML frontmatter + Markdown prompt)</Label>
                <Textarea
                  id="role-markdown"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={18}
                  spellCheck={false}
                  className="font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  Validated for <span className="font-mono">strictAgentFiles</span> before saving.
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setDraft(selected.content); setError(null); setNotice(null); }}
                    disabled={!isDirty || saving}
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Reset
                  </Button>
                  <Button size="sm" onClick={() => void handleSave()} disabled={!isDirty || saving}>
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    {saving ? "Saving…" : "Save role"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-xs text-muted-foreground">
              Select a role or create a new one on the left.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
