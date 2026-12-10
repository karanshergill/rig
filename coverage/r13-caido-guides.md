# R13 · Caido: Guides

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/guides/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 89 sidebar pages. Prior review identified Installation and cited the scope, history-edit and log guides, not the other chapters. Installation cross-links are inventoried under Quickstart rather than counted twice.

**Accounting.** 89 page/section sets; 267 units. Prior missing → documented: 234; prior partial → documented: 2.

<a id="p01"></a>
## P01 · Installation

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Installation | The Installation landing page routes all three platforms to Quickstart rather than containing the installation procedures. |

<a id="p02"></a>
## P02 · Importing Caido's CA Certificate

[Source](https://docs.caido.io/app/guides/ca_certificate_importing) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Importing Caido's CA Certificate | HTTPS visibility depends on trust in the instance CA, separately from routing traffic to it. |
| P02.002 | M | D | Chrome | Chrome uses its user-installed trusted-certificate store. |
| P02.003 | M | D | Firefox | Firefox imports an authority and requires website identity trust. |

<a id="p03"></a>
## P03 · Using the Caido Browser Extension

[Source](https://docs.caido.io/app/guides/caido_extension) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Using the Caido Browser Extension | The vendor extension toggles browser use of Caido; it does not install a CA. |
| P03.002 | M | D | Firefox | Firefox extension permissions include a private-window decision. |
| P03.003 | M | D | Configuring the Caido Browser Extension | The toolbar opens the saved-configuration interface. |
| P03.004 | M | D | Automatic Configuration | Auto-detection requires a running instance and confirmation to save. |
| P03.005 | M | D | Manual Configuration | Manual profiles name a host/port explicitly. |
| P03.006 | M | D | Enabling/Disabling Proxying | The toolbar state enables or disables proxying without deleting a profile. |

<a id="p04"></a>
## P04 · Using FoxyProxy

[Source](https://docs.caido.io/app/guides/foxyproxy) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Using FoxyProxy | FoxyProxy is a separate browser extension, not part of the instance. |
| P04.002 | M | D | Chrome | Chrome installation and making the extension visible are distinct steps. |
| P04.003 | M | D | Firefox | Firefox presents a separate private-window permission. |
| P04.004 | M | D | Configuring FoxyProxy | A named HTTP proxy profile stores the listener address. |
| P04.005 | M | D | Enabling/Disabling Proxying | Selecting a profile differs from disabling proxying entirely. |

<a id="p05"></a>
## P05 · Using ZeroOmega

[Source](https://docs.caido.io/app/guides/zeroomega) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Using ZeroOmega | ZeroOmega is an alternative browser profile switcher. |
| P05.002 | M | D | Chrome | Chrome installation includes optionally pinning the extension. |
| P05.003 | M | D | Firefox | Firefox installation includes a private-window permission. |
| P05.004 | M | D | Configuring ZeroOmega | Changing the proxy profile server does not take effect until applied. |
| P05.005 | M | D | Enabling/Disabling Proxying | Direct and proxy profiles select different browser routes. |

<a id="p06"></a>
## P06 · Using a Preconfigured Browser

[Source](https://docs.caido.io/app/guides/preconfigured_browser) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Using a Preconfigured Browser | An already-installed Chrome or Chromium can launch with Caido’s preconfiguration instead of manually importing the CA. |

<a id="p07"></a>
## P07 · Guest Mode

[Source](https://docs.caido.io/app/guides/guest_mode) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Guest Mode | Guest access is unauthenticated; network exposure is a security boundary. |
| P07.002 | M | D | Caido CLI | CLI guest access is off by default. |
| P07.003 | M | D | Desktop Application | Local desktop instances enable guest access by default; it is configurable. |
| P07.004 | M | D | Guest Mode Limitations | Guest projects are not saved, settings are shared among guests but separate from accounts, and only one plugin can be installed. |

<a id="p08"></a>
## P08 · Configuration File

[Source](https://docs.caido.io/app/guides/config) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Configuration File | A schema-backed configuration file can replace individual launch options; the certificate import format matters. |
| P08.002 | M | D | Example | The YAML example declares a target Caido version and separates storage and cloud-registration/sync settings; it is not a captured runtime configuration. |

<a id="p09"></a>
## P09 · Adding AI Provider

[Source](https://docs.caido.io/app/guides/ai) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Adding AI Provider | AI provider setup is distinct from the built-in Assistant. |
| P09.002 | M | D | Connect a provider with an API key | Bring-your-own credentials can be tested before saving; Bedrock has a plan restriction. |
| P09.003 | M | D | Sign in with a subscription | Subscription sign-in is experimental and offered only for the listed providers. |
| P09.004 | M | D | Connect a custom provider | Compatible custom endpoints require Team/Enterprise; an endpoint without authentication need not have an API key. |

<a id="p10"></a>
## P10 · CA Certificate Management

[Source](https://docs.caido.io/app/guides/ca_certificate_managing) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | CA Certificate Management | Each instance normally generates its own CA; import/export can transfer that trust identity rather than merely a public browsing preference. Regeneration requires reinstalling trust; other tools’ CA certificates are not supported by this guide. |

<a id="p11"></a>
## P11 · Changing the Data Storage Location

[Source](https://docs.caido.io/app/guides/data_location) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Changing the Data Storage Location | All projects live under the instance data directory; individual projects cannot be relocated independently by this setting. |
| P11.002 | M | D | Caido CLI | The CLI can select another data root at launch. |
| P11.003 | M | D | Desktop Application | Desktop records the data path in the edited instance’s advanced settings. |

<a id="p12"></a>
## P12 · Changing the Listening Address/Port

[Source](https://docs.caido.io/app/guides/listening_address) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Changing the Listening Address/Port | The default listener is loopback; a different binding can widen network access. |
| P12.002 | M | D | Caido CLI | The CLI sets the bind address and port at launch. |
| P12.003 | M | D | Desktop Application | Desktop offers loopback, all-interface and custom bind choices separately from port. |

<a id="p13"></a>
## P13 · Local observation boundaries

[Source collection](https://docs.caido.io/app/guides/) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Proxying Local Traffic | Browser loopback defaults can exclude otherwise expected local traffic; missing history is not a negative result. |
| P13.002 | M | D | FoxyProxy | Browser-extension selection affects which local exchanges reach the proxy. |
| P13.003 | M | D | ZeroOmega | A browser exception list can make a configured capture incomplete. |
| P13.004 | M | D | Chrome | Browser launch settings can affect whether a local exchange is visible. An empty table does not disprove the exchange. |
| P13.005 | M | D | Firefox | The source notes a restart requirement; the requested setting and the effective capture state can differ. |
| P13.006 | M | D | Local hostname example | A name can resolve to loopback without establishing that its exchange was captured. |

<a id="p14"></a>
## P14 · Domain Allowlist

[Source](https://docs.caido.io/app/guides/domain_allowlist) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Domain Allowlist | UI/API hostname admission is not the same as the traffic scope. |
| P14.002 | M | D | Caido CLI | CLI configures the interface-domain allowlist at launch. |
| P14.003 | M | D | Desktop Application | Desktop stores permitted domains in the instance configuration. |
| P14.004 | M | D | Docker | Containerized deployments supply the same policy via runtime or Compose overrides. |

<a id="p15"></a>
## P15 · Proxying WSL Traffic

[Source](https://docs.caido.io/app/guides/wsl) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | M | D | Proxying WSL Traffic | WSL and host desktop have separate trust and listener boundaries. |
| P15.002 | M | D | WSL | WSL has its own trust store and sees the host at a gateway address; the guide distinguishes network reachability from trust. |
| P15.003 | M | D | Proxy Configuration | CLI proxy variables are process-environment configuration, optionally persisted across shells. |

<a id="p16"></a>
## P16 · Invisible Proxying

[Source](https://docs.caido.io/app/guides/invisible_proxying) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Invisible Proxying | A remote endpoint/port mismatch can prevent correct traffic splitting. |
| P16.002 | M | D | Caido CLI | The CLI disables this mode by default. |
| P16.003 | M | D | Desktop Application | Local desktop instances enable it by default; it is an instance option. |

<a id="p17"></a>
## P17 · Upstream to Another Proxy

[Source](https://docs.caido.io/app/guides/upstream) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | Upstream to Another Proxy | An upstream proxy is a second recipient of traffic; the settings distinguish HTTP and SOCKS. |

<a id="p18"></a>
## P18 · Listening on Multiple Ports

[Source](https://docs.caido.io/app/guides/listening_ports) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | M | D | Listening on Multiple Ports | UI/API and traffic listeners may be separated; in that configuration the default traffic-splitting decision is not used. |

<a id="p19"></a>
## P19 · DNS Rewrites

[Source](https://docs.caido.io/app/guides/dns_rewrites) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P19.001 | M | D | DNS Rewrites | DNS rewrites are instance network settings, not changes to the external DNS record. |
| P19.002 | M | D | Upstream Servers | Custom recursive resolvers replace the usual local or ISP resolver for selected hosts. |
| P19.003 | M | D | Static IP | A fixed address is an alternative to resolver lookup. |
| P19.004 | M | D | Hosts | Host inclusions/exclusions and first-match rule ordering determine which rewrite applies. |

<a id="p20"></a>
## P20 · Running Multiple Instances

[Source](https://docs.caido.io/app/guides/multiple_instances) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P20.001 | M | D | Running Multiple Instances | Concurrent instances require separate storage roots and ports; their CA trust and browser configuration also differ. |

<a id="p21"></a>
## P21 · Running on a VPS

[Source](https://docs.caido.io/app/guides/vps) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P21.001 | M | D | Running on a VPS | The guide recommends loopback because the proxy lacks native access control; a remote installation is not automatically a secure shared service. |
| P21.002 | M | D | Hosting Caido on a Linux-Based VPS: | The example keeps the remote listener behind a tunnel; it is documentation, not evidence of any VPS configuration. |

<a id="p22"></a>
## P22 · Running in Docker

[Source](https://docs.caido.io/app/guides/docker) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P22.001 | M | D | Running in Docker | The documented prebuilt container image targets x86. |
| P22.002 | M | D | Launching the Docker Image | The guide distinguishes host port publication from the guest listener and notes an emulation option on Apple Silicon. |
| P22.003 | M | D | Project Persistence | Projects do not survive fresh runs by default; persistence depends on a writable volume with a suitable host path. |
| P22.004 | M | D | Building the Image | An example Dockerfile is an alternative to the distributed image, not proof of reproducibility. |

<a id="p23"></a>
## P23 · Caido 🤝 Kali Linux

[Source](https://docs.caido.io/app/guides/kali_linux) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P23.001 | M | D | Caido 🤝 Kali Linux | Kali includes Caido in the distribution repository. |
| P23.002 | M | D | Download &amp; Installation | The desktop and CLI packages can be obtained separately. |
| P23.003 | M | D | Launching Caido | The installed application can launch from the terminal independently of project setup. |

<a id="p24"></a>
## P24 · Caido 🤝 Parrot Security

[Source](https://docs.caido.io/app/guides/parrot_os) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P24.001 | M | D | Caido 🤝 Parrot Security | Parrot packages Caido as part of the distribution. |
| P24.002 | M | D | Native Support | The listed preinstalled variants include Security, WSL and Docker; virtual machine images are a separate deployment option. |
| P24.003 | M | D | Launching Caido | The desktop menu and terminal are alternative launch paths. |

<a id="p25"></a>
## P25 · Caido 🤝 Athena OS

[Source](https://docs.caido.io/app/guides/athena_os) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P25.001 | M | D | Caido 🤝 Athena OS | Athena is Arch-derived and bundles tools by role. |
| P25.002 | M | D | Native Support | Caido inclusion depends on the selected role; WSL/container editions are also mentioned. |
| P25.003 | M | D | Launching Caido | The desktop menu and application wheel both expose the tool. |

<a id="p26"></a>
## P26 · Caido 🤝 Exegol

[Source](https://docs.caido.io/app/guides/exegol) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P26.001 | M | D | Caido 🤝 Exegol | Exegol distributes a containerized environment, distinct from Caido’s own image. |
| P26.002 | M | D | Native Support | Caido is listed in free, advanced and private image families. |
| P26.003 | M | D | Launching Caido | The container distinguishes launching the desktop application from the CLI. |

<a id="p27"></a>
## P27 · Navigating Caido

[Source](https://docs.caido.io/app/guides/navigation) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P27.001 | M | D | Navigating Caido | The sidebar groups feature interfaces by category. |
| P27.002 | M | D | Toggling Navigation Menu Visibility | Collapsing the sidebar hides navigation without deleting any data. |

<a id="p28"></a>
## P28 · Using the Command Palette

[Source](https://docs.caido.io/app/guides/command_palette_guide) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P28.001 | M | D | Using the Command Palette | The palette searches the actions available to the user. |
| P28.002 | M | D | Opening the Command Palette | The shortcut differs between macOS and Windows/Linux. |
| P28.003 | M | D | Running a Command | Installed plugins may add commands beyond the documented list. |

<a id="p29"></a>
## P29 · Customizing the User Interface

[Source](https://docs.caido.io/app/guides/ui) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P29.001 | M | D | Customizing the User Interface | Appearance preferences affect how a user sees a project. |
| P29.002 | M | D | Customize the Sidebar | Sidebar entries and categories can be hidden, pinned or reordered and the default can be restored. |
| P29.003 | M | D | Resizing Panes | Pane dimensions change by moving a divider. |
| P29.004 | M | D | Adjusting the Font Size | Interface and editor fonts have separate controls. |
| P29.005 | M | D | Custom JavaScript and CSS | Custom CSS and JavaScript can change the UI beyond built-in appearance settings. |

<a id="p30"></a>
## P30 · Managing Elements

[Source](https://docs.caido.io/app/guides/elements) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P30.001 | M | D | Managing Elements | Workspace elements expose controls according to their type. |
| P30.002 | M | D | Context Menu Options | Context menus differ by selected element. |
| P30.003 | M | D | Buttons | Unlabeled buttons expose their names on hover. |

<a id="p31"></a>
## P31 · Sorting Traffic Table Rows

[Source](https://docs.caido.io/app/guides/sorting) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P31.001 | M | D | Sorting Traffic Table Rows | Only sortable column headings offer a click-to-toggle ordering affordance. |

<a id="p32"></a>
## P32 · Changing Request &amp; Response View Modes

[Source](https://docs.caido.io/app/guides/request_response_modes) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P32.001 | M | D | Changing Request &amp; Response View Modes | Pretty inserts formatting whitespace; Raw is the documented transmitted representation. A screenshot of Pretty is not raw evidence. |

<a id="p33"></a>
## P33 · Previewing Responses

[Source](https://docs.caido.io/app/guides/preview_responses) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P33.001 | M | D | Previewing Responses | Response previews depend on a separately installed rendering engine; panel output is a rendering, not the raw body. |

<a id="p34"></a>
## P34 · Creating Shortcuts

[Source](https://docs.caido.io/app/guides/shortcuts) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P34.001 | M | D | Creating Shortcuts | Shortcut bindings are configurable rather than a universal operator environment. |
| P34.002 | M | D | Set or Change a Shortcut | A binding captures the entered keystroke sequence for a selected action; it takes effect after saving. |
| P34.003 | M | D | macOS Shortcuts | The macOS system shortcut takes precedence over a colliding application binding. |
| P34.004 | M | D | Remove a Shortcut | Unsetting a binding removes the shortcut, not the command. |
| P34.005 | M | D | Assign the same shortcut to multiple commands | Some shared bindings are allowed; a conflict warning identifies precedence when incompatible. |

<a id="p35"></a>
## P35 · Viewing a Sitemap

[Source](https://docs.caido.io/app/guides/sitemap_viewing) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P35.001 | M | D | Viewing a Sitemap | The tree expands by domain and path; the lock icon denotes HTTPS, not an assessment verdict. |

<a id="p36"></a>
## P36 · Deleting Sitemap Nodes

[Source](https://docs.caido.io/app/guides/sitemap_deleting) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P36.001 | M | D | Deleting Sitemap Nodes | Deleting a parent permanently removes its child nodes as well. |

<a id="p37"></a>
## P37 · Defining a Scope

[Source](https://docs.caido.io/app/guides/scopes_defining) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P37.001 | C | D | Defining a Scope | Presets belong to projects and compare inclusions/exclusions with Host or destination IP, not URL paths. |
| P37.002 | M | D | Creating a New Scope Preset Manually | Presets receive a separately editable display name. |
| P37.003 | P | D | Defining Targets | Entries accept domains or IPs rather than path-level constraints; wildcards affect host coverage. |
| P37.004 | M | D | Creating a New Scope from the Context Menu | A context-menu preset records a request’s domain, not its full path. |

<a id="p38"></a>
## P38 · Applying a Scope

[Source](https://docs.caido.io/app/guides/scopes_applying) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P38.001 | M | D | Applying a Scope | A named preset must be selected to apply it; returning to Unset removes its application, not its definition. |

<a id="p39"></a>
## P39 · Managing Scopes

[Source](https://docs.caido.io/app/guides/scopes_managing) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P39.001 | M | D | Managing Scopes | Existing presets have an edit, copy and removal lifecycle. |
| P39.002 | M | D | Adding to Target Lists | An existing list can be edited explicitly or populated from a request domain. |
| P39.003 | M | D | Duplicating a Scope Preset | Duplication creates another preset rather than changing the old one. |
| P39.004 | M | D | Deleting a Scope Preset | Deletion removes the preset permanently. |

<a id="p40"></a>
## P40 · Writing HTTPQL Queries

[Source](https://docs.caido.io/app/guides/filters_httpql) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P40.001 | M | D | Writing HTTPQL Queries | HTTPQL conditions restrict table/operation inputs; request, response and row predicates are distinct. |
| P40.002 | M | D | Filtering Requests by Host | Host equality and subdomain matches select different sets. |
| P40.003 | M | D | Filtering Requests by Time | Creation-time comparisons express date or time boundaries. |
| P40.004 | M | D | Filtering Responses by Status Code | Status can be matched as an individual value or a bounded range. |
| P40.005 | M | D | Filter Requests by ID | Numerical row-ID predicates distinguish one request from earlier or later entries. |
| P40.006 | M | D | Filter by Request/Response Content | Raw matching spans the full request or response, not just displayed summary fields. |

<a id="p41"></a>
## P41 · Defining a Filter

[Source](https://docs.caido.io/app/guides/filters_defining) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P41.001 | M | D | Defining a Filter | A saved filter preset holds HTTPQL expressions. |
| P41.002 | M | D | Creating a New Filter Preset | Names and code aliases must be unique for referencing. |
| P41.003 | M | D | Defining Filters | Filter definitions cannot themselves use the preset namespace. |

<a id="p42"></a>
## P42 · Applying a Filter

[Source](https://docs.caido.io/app/guides/filters_applying) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P42.001 | M | D | Applying a Filter | The advanced table control indicates which saved filters are enabled; clearing one does not delete it. |

<a id="p43"></a>
## P43 · Intercepting Traffic

[Source](https://docs.caido.io/app/guides/intercept_traffic) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P43.001 | M | D | Intercepting Traffic | Queuing differs from forwarding, and request, response and WebSocket interception have separate controls. |
| P43.002 | M | D | Modifying Intercepted Traffic | Undo can restore the original while an exchange is held. |
| P43.003 | M | D | Forwarding Intercepted Traffic | Forwarded modifications carry an Edited state; connection and response timing limits affect forwarding. |
| P43.004 | M | D | Proxy timeouts | The guide specifies distinct limits: 10 seconds to connect, 30 seconds for the first byte, and 5 seconds for further incomplete-response data. A partial response differs from inability to connect. |
| P43.005 | M | D | Dropping Intercepted Traffic | Dropped traffic is not delivered to the intended recipient. |
| P43.006 | M | D | Sending Traffic to Other Interfaces | Handing a selection to another interface is separate from delivery to its original recipient. |
| P43.007 | M | D | Disabling Interception | Passive forwarding can be resumed for one type or all types. |
| P43.008 | M | D | Setting the Capture Scope in Intercept | Capture has all, in-scope and custom modes. In-scope consults all defined scopes, not just the currently selected view; custom passthrough may leave no record. |

<a id="p44"></a>
## P44 · HTTP History: Filtering Traffic Table Rows

[Source](https://docs.caido.io/app/guides/http_history_filtering) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P44.001 | M | D | Filtering Traffic Table Rows | HTTP History omits feature-generated traffic seen in Search; displayed columns and sortability are separate settings. |

<a id="p45"></a>
## P45 · HTTP History: Viewing Modifications

[Source](https://docs.caido.io/app/guides/http_history_modifications) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P45.001 | C | D | Viewing Modifications | Edited state marks modification; selectors expose original and changed request/response versions. |

<a id="p46"></a>
## P46 · Applying color to HTTP History table rows

[Source](https://docs.caido.io/app/guides/http_history_colors) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P46.001 | M | D | Applying color to HTTP History table rows | A chosen highlight color annotates a row; it is not a change to the HTTP exchange. |

<a id="p47"></a>
## P47 · Selecting a Traffic Source

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P47.001 | M | D | Selecting a Traffic Source | Rule applicability depends on the configured traffic sources and optional content condition. |

<a id="p48"></a>
## P48 · Adding a Header

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P48.001 | M | D | Adding a Header | Adding a header is a rule-mediated change associated with a selected source and collection, not proof of an original header. |

<a id="p49"></a>
## P49 · Modifying WebSocket Messages

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P49.001 | M | D | Modifying WebSocket Messages | WebSocket rules distinguish inbound versus outbound messages and full versus partial matches. |

<a id="p50"></a>
## P50 · Using Capturing Groups

[Source collection](https://docs.caido.io/app/guides/) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P50.001 | M | D | Using Capturing Groups | Numbered capturing groups preserve only matched subpatterns for substitution. |
| P50.002 | M | D | JSON Capturing Groups | The example separates a JSON key and value; the regex engine does not support look-around or pattern backreferences. |

<a id="p51"></a>
## P51 · Encoding Request Body Data

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P51.001 | M | D | Encoding Request Body Data | Body encoding produces transformed request or response content, not a raw copy. |

<a id="p52"></a>
## P52 · Testing Rules

[Source](https://docs.caido.io/app/guides/match_replace_testing) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P52.001 | M | D | Testing Rules | The Before editor allows rule tests on supplied text; rules apply in list order, and Pretty view can misrepresent their actual input. |

<a id="p53"></a>
## P53 · Sending HTTP Requests to Replay

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P53.001 | M | D | Sending HTTP Requests to Replay | A request can enter a Replay session from other interfaces; transfer alone does not establish that it was sent again. |

<a id="p54"></a>
## P54 · Resending Requests

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P54.001 | M | D | Resending Requests | Each resend is a separate action; a changed response is not necessarily the original exchange. |

<a id="p55"></a>
## P55 · Using Workflows in Replay

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P55.001 | M | D | Using Workflows in Replay | A placeholder can use a conversion workflow, making the submitted value different from the draft. |

<a id="p56"></a>
## P56 · Using Environment Variables in Replay

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P56.001 | M | D | Using Environment Variables in Replay | A variable-backed placeholder makes the selected environment part of the request context. |

<a id="p57"></a>
## P57 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P57.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p58"></a>
## P58 · Sending WebSocket Messages

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P58.001 | M | D | Sending WebSocket Messages | WebSocket Replay establishes a new stream with an HTTP upgrade rather than appending to an original captured stream. |

<a id="p59"></a>
## P59 · Creating a Replay Request from cURL

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P59.001 | M | D | Creating a Replay Request from cURL | Importing a cURL representation creates a new session; the imported text is not proof of transmission. |

<a id="p60"></a>
## P60 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P60.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p61"></a>
## P61 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P61.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p62"></a>
## P62 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P62.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p63"></a>
## P63 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P63.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p64"></a>
## P64 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P64.001–007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p65"></a>
## P65 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P65.001–005 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p66"></a>
## P66 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P66.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p67"></a>
## P67 · Customizing Result Columns with Extractors

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P67.001 | M | D | Customizing Result Columns with Extractors | Extractor columns are response-derived values; their matcher can be checked on supplied body text and a workflow may transform matches. |

<a id="p68"></a>
## P68 · Creating Workflows

[Source](https://docs.caido.io/app/guides/workflows_creating) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P68.001 | M | D | Creating Workflows | Manual and model-generated workflows have different authorship. |
| P68.002 | M | D | Generate a workflow with AI | AI generation requires a configured provider and a selected model; creation is not verification. |
| P68.003 | M | D | Create a Worflow manually | Manual definitions distinguish passive, active and conversion types and allow a description. |
| P68.004 | M | D | Adding Nodes | A visual connection links upstream output to downstream input; screen layout alone does not define data flow. |
| P68.005 | M | D | Editing Nodes | An alias is the unique reference within a workflow; saving the editor commits its definition. |

<a id="p69"></a>
## P69 · Creating Findings

[Source](https://docs.caido.io/app/guides/workflows_findings) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P69.001 | M | D | Creating Findings | Findings require a title and request reference; reporter, description and deduplication key are optional. None records proof by itself. |
| P69.002 | M | D | Creating a Finding with a Node | The editor exposes those fields and accepts Markdown in the description. |
| P69.003 | M | D | Creating a Finding with JavaScript | Code-created findings use the same finding object concept; the provenance is the producing process. |
| P69.004 | M | D | Viewing Findings | Generated findings are project-specific and appear in the Findings view. |

<a id="p70"></a>
## P70 · Passing Data Between Nodes

[Source](https://docs.caido.io/app/guides/workflows_references) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P70.001 | M | D | Passing Data Between Nodes | Downstream inputs reference upstream data by alias; not all output and input types are compatible. |

<a id="p71"></a>
## P71 · Using the JavaScript Node

[Source collection](https://docs.caido.io/app/guides/) · 35 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P71.001 | M | D | Using the JavaScript Node | Scripts run inside a workflow node; snippets are examples rather than a validated component. |
| P71.002 | M | D | Input | The input contract depends on workflow type. |
| P71.003 | M | D | NodeInput (Convert) | Convert input contains optional bytes and optional extra data. |
| P71.004 | M | D | NodeInputHTTP (Passive/Active) | HTTP-type nodes have request/response context and can receive typed static or upstream extras. |
| P71.005 | M | D | SDK | The SDK supplies conversion and application methods; availability differs by workflow type. |
| P71.006 | M | D | Logging to the Console | Console output goes to backend logs; DEBUG entries require debug mode. |
| P71.007 | M | D | Testing/Debugging JavaScript Node Workflows | The editor accepts mock request/response data for local checks; a passing mock is not a live observation. |
| P71.008 | M | D | Mock Examples | The panel supplies a request and a response for the editor; illustrative credentials in these mock messages do not justify submitting actual credentials. |
| P71.009 | M | D | Conversion | Converting bytes produces a string representation. |
| P71.010 | M | D | Convert Bytes to a String | The example returns and logs the converted string, not the original bytes. |
| P71.011 | M | D | Requests &amp; Responses | Request and response objects expose different accessors. |
| P71.012 | M | D | Obtaining Request Data | Current fields, headers, complete bytes, and a project query are distinct data sources. |
| P71.013 | M | D | Obtaining Response Data | A current response’s fields and raw representation differ from project-wide response query output. |
| P71.014 | M | D | Obtaining Request and Response Pair Data | A pair can be inspected together; the guide distinguishes current exchange from a project search. |
| P71.015 | M | D | Filtering Requests | Matching by element, scope or query selects different subsets. |
| P71.016–018 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P71.019 | M | D | Parsing JSON from Body Data | The example parses structured content and exposes field values to logs; logs need their own redaction. |
| P71.020 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P71.021 | M | D | Findings | Finding records have application-level operations distinct from packets. |
| P71.022 | M | D | Creating Findings | Creating a finding and preventing duplicate findings are separate examples. |
| P71.023 | M | D | Obtaining Finding Data | The latest finding overall can differ from the last for a particular request and reporter. |
| P71.024 | M | D | Projects | Project information is available separately from exchange metadata. |
| P71.025 | M | D | Obtaining Project Data | The example obtains current project identifier, version, name and storage path. |
| P71.026 | M | D | Environments | Variables belong to selectable environments, not to the individual request. |
| P71.027 | M | D | Set an Environment Variable | A write can default to the global environment unless an environment is specified. |
| P71.028 | M | D | Obtain Environment Variable Data | Enumeration can expose actual values as well as a secret flag; a flag is not automatically log redaction. |
| P71.029 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P71.030 | M | D | Scopes | Scope presets are accessed in project context. |
| P71.031 | M | D | Obtaining Scope Preset Data | A listing of names and a detailed preset record are different outputs. |
| P71.032 | M | D | Updating a Scope Preset | Changing a denylist mutates the preset rather than the captured evidence. |
| P71.033 | M | D | Additional Input | An extra map supplies named supplemental inputs. |
| P71.034 | M | D | Referencing Output of an Upstream Node | An extra may come from an upstream output alias rather than a literal. |
| P71.035 | M | D | Static Data | Static extras declare both the input type and the supplied value. |

<a id="p72"></a>
## P72 · Using the Shell Node

[Source collection](https://docs.caido.io/app/guides/) · 21 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P72.001 | M | D | Using the Shell Node | Shell nodes cross into command execution on the instance; their output is not native traffic evidence. |
| P72.002 | M | D | Shell Node Editor | The shell and runtime script are separate from the optional initialization script. By default the latter can load the operator’s shell profile and local environment. |
| P72.003 | M | D | Input | Convert data and HTTP context reach the shell in different representations. |
| P72.004 | M | D | Testing/Debugging Shell Node Workflows | The editor accepts mock exchanges; each run and the shell node’s execution details can be inspected separately in the log view. |
| P72.005 | M | D | Convert Workflows | Conversion operates on provided bytes, not necessarily traffic. |
| P72.006 | M | D | Base64 Encoding | The same encoding example is shown for multiple shells; portability depends on the selected environment. |
| P72.007 | M | D | Passive/Active Workflows | The following examples share HTTP workflow context rather than conversion-only input. |
| P72.008 | M | D | Environment Variables | Working project, URL and header values enter the command environment and can be sensitive. |
| P72.009 | M | D | URL to File | Writing a URL produces another file with potentially sensitive query text. |
| P72.010 | M | D | Project Name to File | A saved project name is an ownership clue, not the exchange itself. |
| P72.011 | M | D | Specific Header to File | An exported individual header may contain a secret. |
| P72.012 | M | D | All Headers to File | A complete header dump discloses more than a selected field. |
| P72.013 | M | D | All Headers to File Formatted | Reformatting all headers produces a derivative rather than raw message bytes. |
| P72.014–015 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P72.016 | M | D | Requests &amp; Responses | Raw request/response properties reach standard input in a JSON envelope with Base64 data; encoding is not redaction. |
| P72.017 | M | D | Request to File | A complete request copied to a file becomes a second data store. |
| P72.018 | M | D | Request Headers to File | A header-only file omits the request body. |
| P72.019 | M | D | Response to File | A complete response file has a different disclosure scope from a body-only excerpt. |
| P72.020 | M | D | Response Headers to File | Response headers survive in a header-only export and may be sensitive. |
| P72.021 | M | D | Response Body to File | A body-only file omits status and header context. |

<a id="p73"></a>
## P73 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/guides/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P73.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p74"></a>
## P74 · Prompting the Assistant to Explain Requests

[Source](https://docs.caido.io/app/guides/assistant_explain) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P74.001 | M | D | Prompting the Assistant to Explain Requests | The paid Assistant sends submitted traffic to OpenAI; the guide warns of retention for up to 30 days and accidental disclosure from context-menu actions. |

<a id="p75"></a>
## P75 · Changing the LLM Model

[Source](https://docs.caido.io/app/guides/assistant_model) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P75.001 | M | D | Changing the LLM Model | The Assistant article describes model-dependent credit ratios and cumulative conversation cost; its supported models/credentials should not be conflated with the separate AI Providers guide. |

<a id="p76"></a>
## P76 · Disabling the Assistant

[Source](https://docs.caido.io/app/guides/assistant_disable) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P76.001 | M | D | Disabling the Assistant | Disabling the Assistant is a login-permission choice; the guide says Assistant data is then no longer sent to OpenAI, not that all application networking stops. |

<a id="p77"></a>
## P77 · Creating Environment Variables

[Source](https://docs.caido.io/app/guides/environment_variables) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P77.001 | M | D | Creating Environment Variables | Global variables span projects; custom variables depend on selecting the environment. Editing and saving a value is distinct from selecting it. |

<a id="p78"></a>
## P78 · Search: Filtering Traffic Table Rows

[Source](https://docs.caido.io/app/guides/search_filtering) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P78.001 | M | D | Filtering Traffic Table Rows | Search includes feature-generated exchanges as well as proxy traffic; active filters are displayed separately from column settings. |

<a id="p79"></a>
## P79 · Search: Viewing Modifications

[Source](https://docs.caido.io/app/guides/search_modifications) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P79.001 | P | D | Viewing Modifications | Search offers original and modified views as in HTTP History; this distinct guide was not cited before. |

<a id="p80"></a>
## P80 · Exporting Request Data

[Source](https://docs.caido.io/app/guides/exports_requests) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P80.001 | M | D | Exporting Request Data | Exporting all records differs from exporting displayed rows, which is tier-limited and affected by HTTPQL filters. Both JSON and CSV are offered. |
| P80.002 | M | D | JSON Format | The JSON example carries IDs, encoded raw data and exchange metadata; encoded bytes still disclose their underlying contents. |
| P80.003 | M | D | CSV Format | The CSV flattens response fields beside request fields and includes source, edit state and parent links; a row can retain lineage despite the format change. |

<a id="p81"></a>
## P81 · Uploading Files

[Source](https://docs.caido.io/app/guides/files_uploading) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P81.001 | M | D | Uploading Files | Uploaded files become available to the instance’s hosted-file selector, not just the browser doing the upload. |

<a id="p82"></a>
## P82 · Installing Plugins

[Source](https://docs.caido.io/app/guides/plugins_installing) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P82.001 | M | D | Installing Plugins | Packages may come from a ZIP or the store; community entries execute third-party code and require acknowledging risk. |
| P82.002 | M | D | Browse Plugins | An Official badge identifies the maintainer; version, author, downloads and quality rating are separate signals. |

<a id="p83"></a>
## P83 · Enabling/Disabling Plugins

[Source](https://docs.caido.io/app/guides/plugins_managing) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P83.001 | M | D | Enabling/Disabling Plugins | Frontend and backend plugin components can be enabled independently; installed alone does not mean running. |

<a id="p84"></a>
## P84 · Saving Projects

[Source](https://docs.caido.io/app/guides/projects_backups) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P84.001 | M | D | Saving Projects | A backup is a self-contained project file. Creation is tier-limited; all plans can restore. |
| P84.002 | M | D | Creating Backups | The start notification differs from completion; download is a separate action. |
| P84.003 | M | D | Restoring a Project from a Backup | Workspace can restore an existing backup or import an external backup file. |

<a id="p85"></a>
## P85 · Recovering Read-Only Projects

[Source](https://docs.caido.io/app/guides/projects_recovering) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P85.001 | M | D | Recovering Read-Only Projects | A downgrade to Basic keeps only the first three projects writable; deletion without a prior backup may be unrecoverable. |

<a id="p86"></a>
## P86 · Deleting Data in Caido

[Source](https://docs.caido.io/app/guides/data_deleting) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P86.001 | M | D | Deleting Data in Caido | Manual database surgery is explicitly discouraged as a corruption risk, not a supported UI/CLI deletion feature. |
| P86.002 | M | D | Finding a Project | The project catalog identifies the owning project by UUID; a display name alone is not the on-disk database. |
| P86.003 | M | D | Preparing the Project Database | The procedure relates main and raw databases and requires referential-integrity safeguards with the application stopped. |
| P86.004 | M | D | Deleting Requests | Traffic spans multiple tables; deleting one row is not a complete, safe erasure claim. |
| P86.005 | M | D | Determining Requests &amp; Responses to Delete | The example identifies a selected set of records before mutating it. |
| P86.006 | M | D | Cleaning Requests Raw | Raw request records are stored separately from request metadata. |
| P86.007 | M | D | Cleaning Responses Raw | Raw response records have their own references, separate from raw requests. |
| P86.008 | M | D | Cleaning Sitemap Entries | Sitemap entries can independently refer to the selected request. |
| P86.009 | M | D | Cleaning Requests | Request removal also affects scoped-request and metadata records. |
| P86.010 | M | D | Cleaning Responses | Response rows are distinct from both request rows and raw response data. |

<a id="p87"></a>
## P87 · Viewing Logs

[Source](https://docs.caido.io/app/guides/logs_viewing) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P87.001 | C | D | Viewing Logs | Client and server produce distinct logs; debug mode matters and sensitive logs should be shared privately only with verified staff. |
| P87.002 | M | D | Backend Logs | Backend files are in the instance logs directory; the desktop can record backend activity for a session. |
| P87.003 | M | D | Frontend Logs | Frontend evidence comes from the developer console and must be saved independently. |

<a id="p88"></a>
## P88 · Contributing to the Documentation

[Source](https://docs.caido.io/app/guides/documentation) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P88.001 | M | D | Contributing to the Documentation | Documentation is open to community contributions, using GitHub, Git and pnpm. |
| P88.002 | M | D | Creating a Workspace | Contributors work on a fork and branch rather than directly publishing to production. |
| P88.003 | M | D | Style Guidelines | The authoring guide requires registering pages in the appropriate sidebar; Markdown is the normal source format. |
| P88.004 | M | D | Publishing | A contribution requires a license agreement and pull-request review before publication. |

<a id="p89"></a>
## P89 · Joining Caido's Discord Server

[Source](https://docs.caido.io/app/guides/discord) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P89.001 | - | N | Joining Caido's Discord Server | Account linking is the route to Discord support roles. |
| P89.002 | M | D | Customer Support | Individual subscriptions have priority channels; Teams can request a private support channel. |

