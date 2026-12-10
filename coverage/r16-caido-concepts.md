# R16 · Caido: Concepts

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/concepts/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 16 sidebar pages. Prior review sampled the landing purpose and Instance chapter, not the other ownership/authentication/runtime chapters. Native traffic-routing diagram labels were read from the published page asset without running the application or scripts.

**Accounting.** 16 page/section sets; 93 units. Prior missing → documented: 75; prior partial → documented: 1.

<a id="p01"></a>
## P01 · Concepts

[Source collection](https://docs.caido.io/app/concepts/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | Concepts | Concepts explains why features exist and relate; the prior review sampled only the instance boundary. |

<a id="p02"></a>
## P02 · Caido CLI vs Desktop

[Source](https://docs.caido.io/app/concepts/cli_vs_desktop) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Caido CLI vs Desktop | The GUI is a client and the CLI handles proxying and processing; installation packaging does not change these responsibilities. |
| P02.002 | M | D | Caido CLI | The standalone service can present its GUI to a browser and has CLI-only configuration options. |
| P02.003 | M | D | Desktop Application | Desktop runs the CLI in the background, adds a webview and instance management, and can still be accessed by a browser. |

<a id="p03"></a>
## P03 · Using Caido Offline

[Source](https://docs.caido.io/app/concepts/offline) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Using Caido Offline | Authenticated offline use is documented for seven days; initial launch, some updates, new-device authentication and refresh need cloud access. Offline guest use has separate limits. |

<a id="p04"></a>
## P04 · Instance

[Source](https://docs.caido.io/app/concepts/instance) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | C | D | Instance | An instance is a data directory containing projects, settings, secrets and plugins, not a synonym for a project. |
| P04.002 | M | D | Local vs Remote | Local and remote distinguish where the server runs, not different project file formats. |
| P04.003 | M | D | Local Instances | An additional local instance is separated by its data root; the desktop manages the local CLI in the background. |
| P04.004 | M | D | Remote Instances | A remote server can be accessed and managed by a separate desktop client. |
| P04.005 | M | D | Client/server | A browser and the desktop GUI may access the same listening server; changing client does not transfer data ownership. |

<a id="p05"></a>
## P05 · Registration

[Source](https://docs.caido.io/app/concepts/instance_registration) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Registration | First launch registers an OAuth client; an unclaimed instance can be claimed by anyone with access, and login requires a claim. |
| P05.002 | M | D | Human Claim | The human chooses a name and workspace; a Team workspace admits team members. Unclaimed listeners should not be left reachable. |
| P05.003 | M | D | Machine claim | Concepts dates Team automatic claiming to v0.56.0, whereas the headless tutorial names v0.55.3. Check the actual installed version rather than resolving this discrepancy by assumption. |

<a id="p06"></a>
## P06 · Authentication

[Source](https://docs.caido.io/app/concepts/instance_authentication) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Authentication | The GUI/API has OAuth access control, while the guide explicitly warns that proxy traffic itself is unprotected. |
| P06.002 | M | D | User Authentication | A user Device Authorization consent flow is distinct from the instance’s own cloud login; a PAT can stand in for dashboard consent. |
| P06.003 | M | D | Instance Authentication | The instance uses its own client credential to retrieve workspace metadata, independently of user consent. |

<a id="p07"></a>
## P07 · Collaboration

[Source](https://docs.caido.io/app/concepts/collaboration) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Collaboration | Sharing access to one remote instance and exchanging selected artifacts are different collaboration models. |
| P07.002 | M | D | Remote Hosting | Remote users see changes to shared data; some operations, including project deletion, are irreversible despite history in other features. |
| P07.003 | M | D | Drop | Drop users keep separate instances and manually choose what to send; that preserves isolation at the cost of synchronization effort. |

<a id="p08"></a>
## P08 · Personal Access Token

[Source](https://docs.caido.io/app/concepts/pat) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Personal Access Token | A PAT is a long-lived authentication credential, not a project or an ordinary user preference. |
| P08.002 | M | D | How It Works | It replaces the human approval step in device authorization, rather than changing the identity of the instance. |
| P08.003 | M | D | Resource Ownership | Personal and Team ownership grant access to different resources. Team admins can view Team tokens; the page says only the creator can revoke a token. |
| P08.004 | M | D | Security Considerations | The author recommends expiry, secret storage and revocation when no longer needed, not committing credentials to source. |

<a id="p09"></a>
## P09 · GraphQL

[Source collection](https://docs.caido.io/app/concepts/) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | GraphQL | GUI activity creates queries, mutations and subscriptions at the CLI; UI reads and state-changing actions are distinct. |
| P09.002 | M | D | GraphQL Playground | The public schema is intended for integrations but stability across releases is expressly not guaranteed. |
| P09.003 | M | D | Authentication | Most operations execute in a user/instance session and require a credential; a public schema is not public data access. |
| P09.004–013 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p10"></a>
## P10 · Caido Cloud

[Source](https://docs.caido.io/app/concepts/cloud) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Caido Cloud | The cloud dashboard/API handles registration and authentication; the vendor publishes a cloud API specification. |
| P10.002 | M | D | Data Collection | Caido disclaims collecting instance project data, while listing account identity, IP, API action/timing metadata and Assistant token usage. It separately describes opt-out UI analytics and account deletion by request. |
| P10.003 | M | D | Endpoints Used | The page distinguishes required cloud API connectivity from optional sync, updates, plugin downloads and browser downloads. |
| P10.004 | M | D | Location &amp; Security | Vendor-stated US hosting, encrypted daily backups retained 30 days and possible 30-day Assistant retention apply to distinct datasets; not an independently verified privacy audit. |

<a id="p11"></a>
## P11 · Web traffic and trust boundaries

[Source collection](https://docs.caido.io/app/concepts/) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Proxying Web Traffic | Whether a client supports proxy settings and whether the connection uses TLS are separate determinants of what is observable. |
| P11.002 | M | D | Proxy-Aware Clients | A proxy-aware client explicitly chooses a proxy in its settings; network reachability alone does not select it. |
| P11.003 | M | D | HTTP | The cleartext transcript shows an HTTP request and returned response through a configured client, as an illustration only. |
| P11.004 | M | D | HTTPS | The TLS case distinguishes a tunnel from readable content: seeing encrypted traffic is not evidence that the client trusts the proxy CA. |
| P11.005 | M | D | Thick Clients | A proxy-unaware application expects a direct connection rather than generating an explicit proxy tunnel request. |
| P11.006–007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p12"></a>
## P12 · Traffic Splitting

[Source](https://docs.caido.io/app/concepts/traffic_splitting) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Traffic Splitting | The default single port distinguishes API/UI operations from traffic to forward; not all events on that port are application exchanges. |
| P12.002 | M | D | Traffic Split Algorithm | The diagram and text use listener identity and protocol context; the documented behavior differs between a specific bind address and all interfaces. |
| P12.003 | M | D | Is TLS Client Hello? | A TLS greeting does not by itself represent a decrypted application request; the diagram conditions routing on proxy mode. |
| P12.004 | M | D | Is CONNECT Method? | A connection request is interpreted differently from an ordinary request; the latter requires further evaluation. |
| P12.005 | M | D | Host/Port in URI? | An explicit URI may carry its own authority; the default port depends on its scheme. |
| P12.006 | M | D | Host/Port in Header? | The host-header branch uses a different default port rule from a full URI. |
| P12.007 | M | D | Host IP/Port Matches Caido Listener? | The example table distinguishes management/API, proxy and error outcomes based on address/port agreement. |
| P12.008 | M | D | Upstream Determination Algorithm | The separate upstream diagram selects an address from tunnel authority, URI or protocol-specific metadata and has explicit error branches. A routing decision need not yield an upstream connection. |

<a id="p13"></a>
## P13 · Workflows

[Source](https://docs.caido.io/app/concepts/workflows_intro) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Workflows | Saved workflows execute on the server side rather than in the desktop rendering client. |
| P13.002 | M | D | Passive Workflows | Passive execution is triggered by matching traffic and can stop when a condition fails. |
| P13.003 | M | D | Active Workflows | Active workflows take exchange input but require user initiation. |
| P13.004 | M | D | Convert Workflows | Convert workflows take bytes and return a derived output; a network exchange is not required. |

<a id="p14"></a>
## P14 · Understanding Nodes

[Source](https://docs.caido.io/app/concepts/workflows_nodes) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Understanding Nodes | Nodes represent conditions or actions and have typed inputs/outputs. |
| P14.002 | M | D | Connecting Nodes | Connections determine the execution sequence and conditional branches. |
| P14.003 | M | D | Aliases | Alias is the unique reference in the workflow; the displayed node name is cosmetic. |
| P14.004 | M | D | Input Types | Inputs are either supplied values or reference values. |
| P14.005 | M | D | 1. Constant Value Type | A constant is supplied directly, independent of upstream output. |
| P14.006 | M | D | 2. Reference Value Type | A reference uses a previous node’s output rather than a pasted literal. |
| P14.007 | M | D | Categories | Colors group node roles; availability depends on workflow type. |
| P14.008 | M | D | Start/End Nodes | The yellow category marks entry and exit boundaries. |
| P14.009 | M | D | Control Nodes | Green nodes determine execution branches. |
| P14.010 | M | D | Code Nodes | Red nodes execute shell or JavaScript code; their capabilities differ from fixed transforms. |
| P14.011 | M | D | Miscellaneous Nodes (Blue) | Blue nodes include conversions and filters; the catalog is described as evolving. |

<a id="p15"></a>
## P15 · JavaScript in Caido

[Source collection](https://docs.caido.io/app/concepts/) · 20 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | - | N | JavaScript in Caido | Opening links distinguish runtime background from node function usage. |
| P15.002 | M | D | Why JavaScript? | Caido cites reduced front/back-end language switching and user familiarity, not measured performance, as reasons for JavaScript. |
| P15.003 | M | D | QuickJS | QuickJS lacks built-in TypeScript and does not include every browser or Node module. |
| P15.004 | M | D | Typing | JavaScript runtime types differ from editor/external type-assistance mechanisms. |
| P15.005 | M | D | JSDoc | JSDoc annotates parameters and returns for authoring; annotations are not runtime proof. |
| P15.006 | M | D | Convert Type Function | JSDoc example distinguishes input bytes, SDK and possible asynchronous output; a declaration is not a test. |
| P15.007 | M | D | TypeScript | TypeScript is supported for external authoring such as the starter kit rather than natively by QuickJS. |
| P15.008 | M | D | Type Aliases | Type aliases describe a data shape without changing the underlying runtime values. |
| P15.009 | M | D | Classes | Class declarations describe constructors, properties and methods; they are not stored exchange records. |
| P15.010 | M | D | SDK | The SDK exposes backend methods to node code; it is a narrower environment than arbitrary browser APIs. |
| P15.011 | M | D | Convert Type JavaScript Node Function | This conversion example logs and returns a string representation, leaving logs and returned data as distinct outputs. |
| P15.012 | M | D | Passive &amp; Active Type JavaScript Node Function | The HTTP example checks whether a request exists before logging its host; a response is not guaranteed. |
| P15.013 | M | D | JavaScript Node Functions | The function contract selected by Caido depends on workflow type. |
| P15.014 | M | D | Convert Type JavaScript Node Function | The convert form accepts byte input and permits synchronous or promise-returned data. |
| P15.015 | M | D | Function Breakdown &amp; Declaration Associations | The annotation permits an immediate value or a promise; the example converts input and reports to the backend console. |
| P15.016 | M | D | Passive &amp; Active Type JavaScript Node Function | The HTTP form accepts a request/response pair when present; code must not assume both exist. |
| P15.017 | M | D | Function Breakdown &amp; Declaration Associations | The HTTP example models an optional result and logs from request context rather than assuming both halves of an exchange. |
| P15.018–020 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p16"></a>
## P16 · Control order versus data provenance

[Source collection](https://docs.caido.io/app/concepts/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Workflow Execution and Data Flow | The page separates control order from where typed values originate. |
| P16.002 | M | D | Workflow Execution | Nodes execute sequentially along a chosen branch and stop at an explicit exit or when no further node exists. |
| P16.003 | M | D | Workflow Data Flow | Earlier typed output may be referenced by alias even without a direct edge between the producer and consumer. |

