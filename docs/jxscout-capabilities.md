# JXScout Pro V2 Capabilities & RIG Integration Map

Comprehensive inventory of our installed `jxscout-pro-v2` binary (from `setup/jxscout/help.txt`, `coverage/r18-jxscout.md`, and the JXScout Pro V2 docs), mapped to current RIG status and target roles across the Application Mapper (`M2`), Subdomain Mapper (`04a`), and Investigator.

## 1. Ingestion & Asset Recovery

| Capability | CLI / Setting | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **Proxy / Caido plugin ingestion** | `--headless --project-name --working-directory` | **On** (via Caido scope-filtered plugin) | Core capture pipeline (`07` → `08b`) |
| **Automatic chunk discovery** | `shared_project_settings.jsonc`, `discover-chunks`, `--discover-google-lazy-loaded-chunks` | **On** (Google lazy chunks off) | **M2 (`08b`):** keep on; consider `--discover-google-lazy-loaded-chunks` for Google/Closure targets |
| **Source-map discovery & reversal** | `shared_project_settings.jsonc`, `reverse-sourcemap` | **On** | **M2 (`08b`):** reconstructs original TS/JS files into `reversed_source` |
| **Beautification** | `beautify` (automatic pipeline stage) | **On** | **M2 (`08b`):** readable JS/HTML for analyzers & agents |
| **JS Optimizer** (`json_parse`, `variable_inliner`, `string_concat`) | `beautifier.transformations` (`iterations: 3`) | **On** (in `shared_project_settings.jsonc`) | **M2 (`08b`):** resolves `"/api".concat("/users")`, inlines primitive variables, and expands bundler `JSON.parse("...")` so static analyzers uncover hidden routes/endpoints *(keep separate from raw byte citations)* |
| **Local folder ingestion** | `jxscout-pro-v2 -c fs-ingest --folder ...` | **Unused** | **Step `06` / Wayback / local bundles:** content-hashed recursive import into the full beautify + optimize + analyze + wordlist pipeline |
| **Selective raw HTTP file saving** | `http_request_ingestion` (host/path/method/per-endpoint cap) | **Off** | **Keep off:** Caido already owns raw HTTP retention; keeping this off prevents raw cookies/tokens from spilling into plain workspace files |
| **Untrack noisy files** | `untrack-files` | **Unused** | Drop vendor/CDN noise from a project and block re-ingestion |

## 2. Static Relationship Graph (Directly feeds M2 HydraDB edges)

| Capability | CLI (`jxscout-pro-v2 -c ...`) | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **Page → JS files** | `get-loaded-js-files` | **Unused** | **M2 (`08b`):** exact JS bundles loaded by each HTML `Surface` |
| **JS / reversed source → loader page(s)** | `get-js-file-loader-page` | **Unused** | **M2 (`08b`):** reverse lookup from a discovered endpoint/sink back to the `Surface` that loads it |
| **Page → iframes** | `get-loaded-iframes` | **Unused** | **M2 (`09b`):** direct `TrustBoundary` and `postMessage` `Channel` discovery |
| **Related assets graph** | `get-related-assets` | **Unused** | **M2 (`08b`–`09b`):** full asset neighborhood for any file |

## 3. Analyzers & Matches (Directly feeds M2 `Surface`, `Operation`, `Channel`)

| Capability | CLI / Setting | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **Built-in AST & regex analyzers** | `analyzer.built_in_analyzers`, `list-match-kinds`, `get-matches`, `analyze` | **Only manual** (`/rig case evidence`) | **M2 (`09b`):** pull `path`, `api_path`, `hostname`, `window_onmessage`, DOM/storage/channel matches with exact `(file, line, col)` bounds into HydraDB |
| **Custom & derived analyzers** | `analyzer.custom_analyzers` + derived rules | **Unused** | **M2 (`09b`):** add RIG-specific extractors (GraphQL operations, RPC methods, feature flags, role/permission checks, WebSocket/SSE URLs) |
| **Preprocess & skip scripts** | `analyzer` preprocess / skip config | **Unused** | Filter false-positive vendor matches before storage |
| **Match triage state** | `mark-matches-seen`, `mark-matches-unseen`, `mark-matches-uninteresting`, `mark-matches-interesting` | **Unused** | **M2 / Investigator:** track what has already been indexed or triaged across runs |
| **Retrigger analysis** | `retrigger-events`, `list-subscribers` | **Unused** | Re-run analyzers across the whole engagement after tuning rules or enabling the JS optimizer |

## 4. Wordlists (Feeds Subdomain Mapper, M2, and Investigator)

| Capability | CLI (`jxscout-pro-v2 -c ...`) | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **Target-specific wordlist generation** | `wordlist` (`--file-type js\|html\|reversed_source`, `--source js_variable_name\|html_body_text\|...`, `--path-glob`, `--min-length`, `--plurals`, `--sort-by-count`), `extract-words` | **Unused** | **Subdomain Mapper (`04a`):** target-derived subdomain prefixes; **Investigator:** directory/route discovery & mass-assignment / hidden JSON parameter wordlists from `js_variable_name` |

## 5. Event Hooks & Change Monitoring (Feeds M2 `10b` Drift & Real-Time Pipelines)

| Capability | CLI / Setting | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **9 lifecycle event hooks** | `hooks` in `settings.jsonc`: `js_file_saved`, `js_file_updated`, `js_file_beautified`, `html_file_saved`, `html_file_updated`, `html_file_beautified`, `reversed_source_map_file_saved`, `matches_created`, `finding_created` (with per-process `concurrency` & retry) | **Off** (`onboarding/jxscout-feed.mjs` disabled by policy) | **Optional M2 (`10b`) / Investigator trigger:** stays off unless explicitly enabled; when enabled, drives real-time HydraDB updates or targeted agent checks (e.g. `window_onmessage` origin check) |
| **URL & script-based file monitors** | `monitor`, `--monitoring`, `monitoring_notifier` (Discord webhook) | **Unused** | **M2 (`10b`) long-running engagements:** cron-scheduled detection of new JS bundles/chunks/matches (`BuildStamp` drift), including authenticated headless-browser monitor scripts |

## 6. Agent Integration, Testing & Project Operations

| Capability | CLI / Setting | Current in RIG | Best Role in RIG |
|---|---|---|---|
| **Auto-generated Agent Skills** | `agent_skills` in `~/.jxscout-pro/global_settings.jsonc` (writes `.agents/skills/` per project) | **Unused** | **Pi subagents:** Pi natively reads `.agents/skills/` — gives `application-mapper` and `investigator` exact `jxscout-pro-v2 -c` usage automatically |
| **HTTP Replay & Fuzzing** | `repeater` (replay raw HTTP file), `fuzz` (fuzz HTTP request template with wordlists/payloads) | **Unused** | **Investigator (post-map):** replay and wordlist-fuzz endpoints directly alongside Caido without standing up extra servers |
| **Pipeline concurrency & rate limits** | Stage concurrency (beautifier, analyzer, wordlist, hooks) & network rate limits | **Defaults** | Tune on Boston (4 vCPUs) if large engagements queue up pending wordlist/analyzer jobs |
| **Built-in Findings, Bookmarks, Journal & Backup** | `create-finding`, `get-findings`, `bookmark`, `journal`, `backup`, `restore` | **Unused** | Keep **HydraDB + Beads** as RIG's source of truth; use `backup`/`restore` for portable engagement archive snapshots |

## Recommended High-Leverage Upgrades

1. **JS Optimizer (Enabled):** `json_parse`, `variable_inliner`, `string_concat` (`iterations: 3`) in `~/.jxscout-pro/shared_project_settings.jsonc` so hidden concatenated/inlined API paths surface automatically.
2. **Drive M2 (`08b`–`09b`) through `jxscout-pro-v2 -c`**: use `get-loaded-js-files`, `get-loaded-iframes`, `get-related-assets`, and `get-matches` directly instead of re-implementing JS/HTML parsing from scratch.
3. **Wire `wordlist` (`--source js_variable_name`)** into the **Subdomain Mapper (`04a`)** and **Investigator** for target-specific parameter/route/subdomain discovery.
4. **Use REA specifically where JXScout stops**: `.wasm` modules, deep call-graph/crypto reconstruction, and native/Electron binaries.
