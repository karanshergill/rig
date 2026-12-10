# R10 · pi-mcp-adapter

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://github.com/nicobailon/pi-mcp-adapter)

**Corpus.** Captured the supplied repository page and pinned the default-branch source on 2026-12-03. Ordered units are title/opening plus every body heading and meaningful disclosure-panel summary; fenced examples, link menus and banners are not units. Compared parsed CommonMark/HTML heading and summary counts with an independent fence-aware scan of raw source. Empty grouping headings are navigation; examples are not evidence of execution. Revision f7a63f37d9168bd9b79c7c633f22591e02badd1c. Primary README has 12 headings; pre-title banner omitted. All nine top-level reference pages in docs/ are included, notably built-in comparison, trust, authentication, output retention and measurement. The host replacement reference is on R08, not another adapter page. Did not traverse individual packages, scripts, linked external servers, media, changelog or historical issues.

**Accounting.** 10 page/section sets; 115 units. Prior missing → documented: 87; prior partial → documented: 16.

<a id="p01"></a>
## P01 · README.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/README.md) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | Pi MCP Adapter | The adapter connects Pi to MCP servers; the introduction claims this conserves conversation context but gives no token estimate. |
| P01.002 | M | D | What's new in 7.0 | Background jobs require server support for MCP Tasks and automatic protocol negotiation. Search can return schemas selectively, and extraction returns requested values from longer results. |
| P01.003 | P | D | Why This Exists | One proxy, estimated at about 200 tokens, replaces upfront tool definitions. Pi discovers tools as needed rather than carrying every server’s catalog in context. |
| P01.004 | P | D | pi-mcp-adapter vs Pi's built-in MCP | In a reported test with 100 configured servers, the adapter ran only the three used and stopped them after ten idle minutes; built-in MCP kept all 100 running. |
| P01.005 | M | D | Install | Installation requires a Pi restart. A third-party bridge also supports the adapter in DeepSeek Harness without modifying it. |
| P01.006 | M | D | What happens on first run | The adapter reads shared project and global formats. Its guided importer previews file changes; imported project definitions remain subject to project trust. |
| P01.007 | P | D | Quick Start | Cached metadata lets Pi find the screenshot tool and describe its options without a live connection. By default, calling the tool connects its server. |
| P01.008 | M | D | Common tasks | Per-server settings can expose selected tools directly, filter the available tools, or keep the server running. A separate approval setting prompts before destructive calls. |
| P01.009 | M | D | Commands | With automatic authentication enabled, a connection or tool call can trigger OAuth and retry once. Choosing a server from the sign-in picker requires an interactive session. |
| P01.010 | P | D | How It Works | A disk cache supports tool lookup while servers are disconnected. The next call reconnects an idle server, and the server itself validates the arguments. |
| P01.011 | M | D | Limitations | Each Pi session normally runs separate server processes, though a multiplexer allows sharing. Sampling accepts only text and rejects requests for tools or additional context. |
| P01.012 | - | N | Documentation | This index points to references on configuration, authentication, tool use, scripting, interfaces, and extensions; it defines no additional behavior. |

<a id="p02"></a>
## P02 · docs/pi-builtin-comparison.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/pi-builtin-comparison.md) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | P | D | pi-mcp-adapter vs Pi's built-in MCP | Both clients read Pi’s MCP configuration. From Pi 0.99 onward, the installed adapter replaces the built-in client unless the host supplies its own adapter configuration. |
| P02.002 | P | D | In short | The adapter starts servers on demand and offers optional meaning-based tool search. Unlike the built-in client, it leaves codemode off by default. |
| P02.003 | P | D | Running servers | Built-in enabled servers stay connected. Uncached adapter discovery starts up to ten servers at a time; active calls, pending approvals and open tool pages defer idle shutdown. |
| P02.004 | M | D | Adding and configuring servers | The adapter installs servers without reloading the session and checks their tools after any required sign-in. Guided setup previews configuration changes before writing them. |
| P02.005 | M | D | What servers can do | The adapter supports prompt templates, input forms, and interactive tool pages. Background jobs require a server advertising the Tasks extension over the 2026-07-28 protocol. |
| P02.006 | P | D | How the model finds and calls tools | From Pi 0.99, search covers every cached MCP tool. The adapter uses a classifier only when semantic ranking is requested; reusable scripts require codemode. |
| P02.007 | M | D | Security | Pi hooks see individually exposed calls, not every inner proxy or runtime-adapter call. The adapter offers a separate approval broker; its OS credential store has no plaintext fallback. |
| P02.008 | M | D | Connections | The adapter can fall back to legacy SSE and supports Unix-domain sockets through rmcp-mux. |
| P02.009 | M | D | Measured with 100 servers | With tools cached, the benchmark reports zero adapter server processes at startup versus 100 built-in processes. The 7.0 GB built-in estimate counts shared pages repeatedly. |
| P02.010 | M | D | Measured token cost | Reported median costs for closing and commenting on 23 issues were 21.5¢ with adapter defaults, 11.0¢ with codemode, and 3.9¢ built-in, across three runs per setup. |

<a id="p03"></a>
## P03 · docs/auth.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/auth.md) · 36 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Authentication | The adapter uses the MCP SDK for OAuth 2.1 with PKCE and supports headers, bearer tokens and secret commands for servers without OAuth. |
| P03.002 | M | D | Overview | The SDK discovers authorization endpoints and refreshes tokens. Without a pre-registered client, URL-only configurations use dynamic registration when the server supports it. |
| P03.003 | M | D | Features | Browser authentication requires the S256 PKCE challenge and validates state. Headless sessions can accept a pasted redirect or authorization code instead of a local callback. |
| P03.004 | - | N | Configuration | Groups connection settings for automatic detection, pre-registered clients and machine authentication; the heading adds no configuration rule. |
| P03.005 | M | D | Minimal Configuration (Recommended) | An HTTP server URL alone enables OAuth detection and dynamic registration where supported. The adapter neither supplies nor hosts a client metadata document by default. |
| P03.006 | M | D | Optional Configuration | For a pre-registered client, the configuration can specify a client ID and secret, requested scopes, provider-specific authorization parameters and a fixed callback address. |
| P03.007 | M | D | Configuration Options | An explicit client ID takes priority over a metadata URL. Provider-specific parameters cannot replace fields the flow manages, including state, scope and redirect address. |
| P03.008 | M | D | Non-Interactive client_credentials | The client credentials grant needs neither browser nor callback. It ignores the redirect address but retains client name and homepage for dynamic registration. |
| P03.009 | - | N | Usage | Groups sign-in, credential import, remote authentication and subsequent server use; the heading defines no additional behavior. |
| P03.010 | M | D | Step 1: Authenticate | Sign-in is manual by default. With automatic authentication enabled, a tool operation that requires sign-in triggers OAuth, then gets one retry. |
| P03.011 | M | D | Import a sign-in from Pi's built-in MCP | Interactive imports copy tokens and registration only for an exact URL match lacking adapter credentials. Refresh-token rotation can subsequently sign Pi’s own client out. |
| P03.012 | M | D | Remote/headless authentication | When a remote browser cannot reach the callback, the same Pi session accepts the redirect and checks saved state. Code-only completion is also available. |
| P03.013 | M | D | Step 2: Use the Server | The SDK attaches and refreshes tokens. Within one process, logout prevents earlier OAuth work from restoring cleared credentials; separate processes can still race. |
| P03.014 | - | N | How It Works | Introduces the flow diagram and implementation details for discovery, registration, callbacks and credentials; the heading adds no separate behavior. |
| P03.015 | M | D | Authentication Flow | The diagram shows discovery and registration before browser authorization; the callback receives a code that Pi exchanges for tokens. |
| P03.016 | M | D | Auto-Discovery | The SDK looks for protected-resource metadata at the standard discovery location or uses a metadata reference from an authentication challenge in a 401 response. |
| P03.017 | M | D | Client ID Metadata Documents and Dynamic Registration | A supported operator-hosted metadata document can replace dynamic registration. For cached dynamic clients with tokens, a redirect mismatch triggers re-registration during browser sign-in, not refresh. |
| P03.018 | M | D | Callback Server | The loopback listener validates callback state and expires pending authorizations after five minutes. Dynamic registration normally lets the operating system select the port. |
| P03.019 | M | D | Token Storage | The adapter binds credentials to the server URL and defaults to the OS store without plaintext fallback. The optional encrypted store requires a separate key. |
| P03.020 | M | D | Pi provider tokens | From Pi 0.99.2, user-global servers can use provider tokens fetched per request. Token-bearing requests stay on the configured origin and refuse redirects. |
| P03.021 | M | D | Headers, bearer tokens, and secret commands | Missing header credentials fail closed. Configured OAuth service headers are same-origin and refuse redirects; dynamically generated transport headers have a different scope. |
| P03.022 | - | N | Security Considerations | Groups notes on OAuth checks and credential handling without specifying additional behavior of its own. |
| P03.023 | M | D | PKCE | The adapter uses the S256 method for PKCE across all its OAuth flows. |
| P03.024 | M | D | State Parameter | Each OAuth flow gets a fresh, cryptographically random state value that the adapter checks when the callback arrives. |
| P03.025 | M | D | Issuer Metadata Validation | Explicitly configured HTTPS metadata supersedes resource discovery but still undergoes issuer matching by default. The issuer-check exception applies only to the selected server. |
| P03.026 | M | D | Credential Stores | OAuth credentials default to OS storage; encrypted file storage requires explicit selection. Successful migration removes legacy plaintext files, and in-memory entries last until Pi exits. |
| P03.027 | M | D | URL Validation | Changing the server URL invalidates credentials associated with the previous URL and requires fresh authentication. |
| P03.028 | - | N | Troubleshooting | Groups authentication problems and their documented remedies without defining any additional authentication behavior. |
| P03.029 | M | D | "No OAuth tokens found" | When no OAuth tokens are available, the adapter provides an authentication flow for the named server. |
| P03.030 | M | D | "Failed to discover OAuth endpoints" | The SDK discovers OAuth endpoints from the MCP server automatically. Failed discovery may indicate that the server requires a pre-registered client ID. |
| P03.031 | M | D | "Dynamic client registration not supported" or "Dynamic Client Registration rejected (HTTP 403)" | Some providers require a pre-registered ID and any issued secret. Figma has not approved Pi for its remote server; the documented alternative is its desktop server. |
| P03.032 | M | D | Callback server already in use | Fallback registration uses an OS-assigned loopback port. Pre-registered clients must follow provider redirect rules, including explicit permission for dynamic loopback ports. |
| P03.033 | M | D | Browser doesn't open | If the browser does not launch, the adapter displays the authorization address so authentication can continue in a manually opened browser. |
| P03.034 | M | D | Architecture | Separate modules handle credential storage, the SDK provider, HTTP callbacks and transport-based flow coordination. The storage module imports legacy tokens in one direction only. |
| P03.035 | M | D | SDK Integration | The adapter implements the SDK’s OAuth client provider interface and supplies that provider to the streamable HTTP client transport. |
| P03.036 | - | N | References | Lists SDK documentation and authorization standards for reference without adding adapter-specific requirements. |

<a id="p04"></a>
## P04 · docs/configuration.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/configuration.md) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | - | N | Configuration | Introduces configuration sources, precedence, project trust, settings, and script tools without defining behavior of its own. |
| P04.002 | M | D | Setup panel | The panel manages connections and tool exposure; setup previews file changes. Its Figma option uses the desktop server because Figma has not approved Pi for remote access. |
| P04.003 | M | D | File Layout | On Pi 0.99 and later, the adapter translates supported server entries from Pi’s configuration files but writes adapter-specific changes to separate files. |
| P04.004 | P | D | Pi's built-in MCP | On Pi 0.99 and later, the adapter normally takes over session connections. Pi’s command-line sign-ins can be imported, but subsequent authentication changes do not synchronize. |
| P04.005 | M | D | Precedence | Current-directory settings override ancestor and global settings. Ancestor lookup is opt-in, uses the deepest matching configured root, and cannot be extended by project files. |
| P04.006 | M | D | Project Config | Project overrides merge by field. Changing the endpoint drops inherited credentials; an enabled server starts only if the merged definition specifies exactly one command, URL, or socket. |
| P04.007 | M | D | Import Existing Configs | Shared files load automatically. OpenCode requires an explicit import, supports V1 entries only, and gives project fields precedence over their global counterparts. |
| P04.008 | M | D | Project server trust | Untrusted project servers are blocked. In trusted projects, default interactive approval is per effective definition; unattended sessions skip unapproved entries. Project files cannot relax that policy. |
| P04.009 | M | D | Check servers from a shell | Diagnostics allow each enabled server 15 seconds to connect and list tools. Failure or missing sign-in produces a nonzero exit; blocked and disabled servers do not. |
| P04.010 | P | D | Lifecycle Modes | Lazy mode uses cached tool listings while disconnected. Unlike eager mode, both keep-alive modes refresh remote HTTP catalogs and reconnect when the session expires. |
| P04.011 | M | D | How idle shutdown works | For local stdio servers, the idle timeout is a minimum. Running calls and open tool pages prevent shutdown; the next call restarts a stopped server. |
| P04.012 | M | D | Settings | Servers can override the global request timeout. Tool progress resets the timer for ordinary calls, while task-based calls time each task request separately. |
| P04.013 | M | D | Script tools | On Pi 0.99.0 or later, scriptTools registers saved scripts for discovery by search unless declared up front. Each call rereads the script file. |

<a id="p05"></a>
## P05 · docs/servers.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/servers.md) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | - | N | Server options | Introduces server configuration, transports, protocol negotiation, process sharing and installation; it points elsewhere for authentication details without defining behavior. |
| P05.002 | M | D | Fields | A server entry selects exactly one transport: command, socket or URL. For ordinary tool calls, requestTimeoutMs sets a timeout that restarts on progress. |
| P05.003 | M | D | Custom HTTPS trust | caFile replaces the default trust roots for the configured HTTPS origin. Requests using those roots reject redirects; separate interactive OAuth requests use their usual trust settings. |
| P05.004 | M | D | macOS local-network access | On macOS 15 or later, selected connection errors for literal private or link-local IP addresses gain a privacy hint, not a diagnosis. Hostnames are not checked. |
| P05.005 | M | D | Protocol version negotiation | Legacy negotiation is the default. Automatic mode probes for the newer revision and requires evidence before falling back; pinning the revision rules out legacy and SSE fallback. |
| P05.006 | M | D | Task-augmented tool calls | When a 2026-07-28 server advertises Tasks, interactive calls can return a task ID while the adapter polls. Each request times out independently of total task duration. |
| P05.007 | M | D | Stdio environment boundaries | Disabling inheritEnv limits inheritance for the stdio server and negotiation process. SDK defaults and configured values remain; cache and credential helpers still inherit the host environment. |
| P05.008 | M | D | Shared MCP processes with rmcp-mux | Each Pi session closes only its own socket on shutdown. The separately managed rmcp-mux daemon owns the shared server process, routing and socket permissions. |
| P05.009 | M | D | Install from one URL | Installation validates the endpoint and connects before saving a new entry globally by default. Existing URL entries stay unchanged; name conflicts and failed connections leave nothing saved. |

<a id="p06"></a>
## P06 · docs/tools.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/tools.md) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | - | N | Using MCP tools | Introduces proxy and direct tool access, discovery, approvals, and output limits without specifying how any of them work. |
| P06.002 | P | D | The mcp tool | The proxy lists, describes, and calls tools. Its ranked search covers only MCP tools and returns 12 matches per page by default; regex results are unranked. |
| P06.003 | P | D | Search keywords | Server keywords extend literal matching in the adapter’s ranked and regex searches, even offline. They do not affect Pi’s own search or change tool schemas. |
| P06.004 | M | D | MCP output schemas | Both call paths validate structured results against advertised output schemas. The adapter supports draft-07 and 2020-12, defaulting to 2020-12 when no draft is specified. |
| P06.005 | P | D | Direct Tools | Tools use the proxy by default. The directTools setting can register every tool or select tools by original MCP name; server settings override the global default. |
| P06.006 | P | D | Search-activated direct tools | Successful searches activate matching direct tools without deactivating earlier matches. Failed calls activate nothing; from Pi 0.99 onward, activation persists on the session branch. |
| P06.007 | P | D | Codemode and tool_search | From Pi 0.99 onward, cached proxy tools without an existing direct registration become discoverable as deferred tools. Codemode access still requires separate enablement. |
| P06.008 | M | D | Tool Approval | Approval rules keep matching tools visible but gate execution. A broker can deny a call despite a cached grant; an approval prompt cannot be completed headlessly. |
| P06.009 | M | D | Output Guard | By default, model-facing text exceeding 50 KiB or 2,000 lines becomes a preview. The full text remains in a temporary file without automatic cleanup. |

<a id="p07"></a>
## P07 · docs/extension-api.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/extension-api.md) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Extension API, plugins, and SDK | Trusted extensions can register protocol methods and stream handlers. The adapter matches notifications to requests and manages connections without handing extensions the client or transport. |
| P07.002 | M | D | Agent Plugins | Plugin directories need a valid manifest. The loader prefixes server names and skips invalid entries individually; changes to environment inheritance belong in adapter overrides. |
| P07.003 | M | D | Local Claude plugin bundles | Configured local bundles can supply servers, skills, or both. The first bundle wins name conflicts unless Pi configuration overrides it; component symlinks cannot point outside the bundle. |
| P07.004 | M | D | Pi package manifests | Only packages listed in Pi settings contribute servers. The adapter prefixes their names, ignores package settings and imports, and gives user, global, and project configuration precedence. |
| P07.005 | M | D | Runtime registration from other extensions | Pi 0.99 and later can replace a runtime server when its definition changes. The adapter’s registration event instead rejects duplicate names and lasts only for the session. |
| P07.006 | M | D | Runtime tool calls from other extensions | Extensions can call tools without a model turn. Event-based calls respect approvals, disabled servers, and output filtering; calls through Pi’s execution API return the full result. |
| P07.007 | M | D | SDK configuration | Each factory and session gets a separate configuration copy without ambient file merging. Explicit local Claude bundles remain readable; relative paths resolve when the factory is created. |
| P07.008 | M | D | Host-managed embedding | The host supplies transports. Only approved calls reach its callback, which can dispatch each request once; a lost response leaves execution uncertain, and dropped connections stay closed. |
| P07.009 | M | D | Runtime status snapshots | The first status snapshot follows synchronization of Pi’s directly registered tools. Reading status neither connects lazy servers nor starts authentication; shutdown produces an empty snapshot. |

<a id="p08"></a>
## P08 · docs/prompts-and-ui.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/prompts-and-ui.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | - | N | Prompts, elicitation, and MCP UI | Introduces server prompts, requests for user input, and interactive windows without specifying how the adapter handles them. |
| P08.002 | M | D | MCP Prompts | The adapter registers cached templates as Pi commands, checks required arguments before requesting a prompt, and combines replies into one message while retaining role labels. |
| P08.003 | M | D | MCP Elicitation | Pi validates forms and lets users revise answers. The requesting server’s timeout pauses during input; browser links require terminal UI mode and explicit consent. |
| P08.004 | M | D | Executor approvals | At Executor’s default endpoint, Pi collects approval decisions directly and gives the model only the outcome. Calls needing approval fail if dialogs are unavailable. |
| P08.005 | M | D | Executor accounts | With user consent in the terminal UI, Pi opens Executor’s account link, checks the connection once, and retries only a single call that has not run. |
| P08.006 | M | D | Executor app tools | With Pi 0.99 or later at Executor’s default endpoint, the adapter registers up to 1,000 deferred app tools per server. Approval applies to each app tool’s path. |
| P08.007 | M | D | MCP UI Integration | Global window suppression leaves UI sessions active; disabling UI for one server prevents its sessions and refreshes its tool list because its offerings may change. |
| P08.008 | M | D | Local Example: Interactive Visualizer | After local installation and a Pi restart, the example displays charts in Glimpse on macOS or in a browser, demonstrating streaming and two-way messaging. |

<a id="p09"></a>
## P09 · docs/protocol-extensions.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/protocol-extensions.md) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Protocol extensions | Companions can use declared requests, streams and notifications over shared MCP connections. Registration neither connects nor subscribes, and companions must reconnect explicitly after disconnection. |

<a id="p10"></a>
## P10 · docs/scripting.md

[Source](https://github.com/nicobailon/pi-mcp-adapter/blob/f7a63f37d9168bd9b79c7c633f22591e02badd1c/docs/scripting.md) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | - | N | MCP scripting | Introduces classifier-based search, scripting MCP calls, and saving scripts as reusable tools; the overview adds no separate behavior. |
| P10.002 | M | D | Semantic search | Word search stays local. Semantic search sends the query and tool metadata, but not results, to a classifier that ranks tools without running them. |
| P10.003 | M | D | Moving from a System One key | Pi now supplies provider credentials. Migration preserves the server allowlist but requires provider-qualified model names; a previously stored adapter key remains in the OS credential store. |
| P10.004 | M | D | Typed values from tool results | For allowlisted servers, extraction sends Cloudflare up to 100 KiB of result text for 1–16 typed fields. Values below 0.80 confidence return as null. |
| P10.005 | M | D | Scripting MCP calls with Pi's codemode | Codemode scripts can combine untruncated MCP results. Pi applies permissions to each tool call and limits the script output shown to the model to 10,000 tokens by default. |
| P10.006 | M | D | Script tools | Script tools expose named workflows with validated inputs. Project approval covers the configuration entry, not file contents; each call reads the current script without prompting over edits. |
| P10.007 | M | D | Saving a script as a tool | Saving requires an interactive terminal and two review stages before writing. If the configuration write fails, the adapter removes the new script or restores its predecessor. |
| P10.008 | M | D | Moving from the adapter's own script tool | Pi’s codemode replaces the adapter’s script tool. Legacy configurations still load with a notice, but child sessions using codemode no longer have an MCP-only equivalent. |

