# R14 · Caido: Tutorials

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/tutorials/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 32 sidebar pages, including the landing page; the prior review described only teaching format and community-video provenance there. The three outbound attributed video panels are navigation, not first-party chapters or tests. Embedded example-definition disclosure panels are counted separately; operational content is intentionally excluded, not unreachable.

**Accounting.** 32 page/section sets; 220 units. Prior missing → documented: 112; prior partial → documented: 0.

<a id="p01"></a>
## P01 · Tutorials

[Source collection](https://docs.caido.io/app/tutorials/) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Tutorials | The collection introduces example projects, not a scored evaluation. |
| P01.002 | C | D | Community Tutorials | The vendor labels the community videos unendorsed; their authorship is distinct from the first-party written tutorials. |
| P01.003 | - | N | Got a tutorial? | Contribution instructions link to the editorial guide. |
| P01.004 | - | N | Community video 1 | First attributed community video; outbound teaching material, not an owned chapter or observed run. |
| P01.005 | - | N | Community video 2 | Second attributed community video; linked as community material rather than as a vendor result. |
| P01.006 | - | N | Community video 3 | Third attributed community video; not independently played or evaluated. |

<a id="p02"></a>
## P02 · Client compatibility example

[Source collection](https://docs.caido.io/app/tutorials/) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Client compatibility | This walkthrough assumes a client without native HTTP proxy settings; a browser setup result is not transferable. |
| P02.002 | M | D | Thick Clients | A thick client communicates intermittently and lacks native proxy configuration; its traffic need not resemble a browser’s. |
| P02.003–010 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P02.011 | M | D | Testing | The tutorial expects a new entry per execution of its teaching example; those are expected results rather than independently observed traffic. |
| P02.012 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p03"></a>
## P03 · Remote Hosting

[Source](https://docs.caido.io/app/tutorials/remote) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Remote Hosting | Remote hosting separates the GUI on the operator’s machine from the service handling local data. |
| P03.002 | M | D | Architecture | Desktop bundles GUI and server, but the CLI can run elsewhere. The tutorial expressly distinguishes shared access from true multi-user isolation. |
| P03.003 | M | D | Downloading &amp; Launching the Caido CLI | The CLI is distributed as a standalone binary or container image. |
| P03.004 | M | D | Standalone Binary | Standalone releases must match the host OS and architecture. |
| P03.005 | M | D | Docker Image Container | The container variant depends on Docker and host-backed storage for persistence. |
| P03.006 | M | D | Accessing the Instance via SSH | Tunneled access keeps the remote GUI behind the transport rather than making it publicly accessible. |
| P03.007 | M | D | Exposing an Instance to the Internet | Public guest access would be unauthenticated; the convenience of a shared domain does not supply access control. |
| P03.008 | M | D | Nginx Configuration | The reverse proxy and its domain/TLS configuration are deployment dependencies, not properties of a project file. |
| P03.009 | M | D | Docker &amp; Traefik Configuration | The alternative deployment uses a containerized reverse proxy, with certificate and port configuration separate from Caido. |
| P03.010 | M | D | Creating Remote Instances from the Desktop Application | Desktop manages the connection to a reachable remote instance; that does not move project data to the desktop. |

<a id="p04"></a>
## P04 · Exposing an Instance to the Internet

[Source](https://docs.caido.io/app/tutorials/instance_internet) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Exposing an Instance to the Internet | The tutorial warns that guest mode makes an internet-facing instance unauthenticated. |
| P04.002 | M | D | Nginx Configuration | A web server mediates access at a configured name; this is an example, not a verified deployment. |
| P04.003 | M | D | Docker | The alternative uses separate Caido and reverse-proxy services; a port conflict is a deployment issue. |
| P04.004 | M | D | Accessing Caido | Reaching the configured domain still leaves a distinct account authentication step. |

<a id="p05"></a>
## P05 · Unattended registration: ownership and dependencies

[Source collection](https://docs.caido.io/app/tutorials/) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Registration and deployment scope | The example concerns unattended registration; no instances were created here. |
| P05.002 | M | D | 1. Creating a Registration Key and Launching the Instance | The tutorial attributes automated claiming to a Team feature, and directs other plans to manual registration. |
| P05.003 | M | D | Creating a Registration Key | Registration keys have workspace ownership, expiry and a reuse policy. |
| P05.004 | M | D | Downloading the Caido CLI | CLI binaries are platform-specific release artifacts. |
| P05.005 | M | D | Launching the Instance with a Registration Key | A launched instance can be bound to a workspace with a registration credential; credential values are excluded. |
| P05.006 | M | D | 2. Creating a PAT and Setting Environment Variable | An access token has another job: authenticating a client rather than claiming an instance. |
| P05.007 | M | D | Creating a PAT | The example selects a Team resource owner and an expiration date. |
| P05.008 | M | D | Setting the Environment Variable | A credential in process environment is not part of a project or an evidence artifact. |
| P05.009 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P05.010 | M | D | Setting Up the Project | The client SDK and the target application version are not universally compatible. |
| P05.011–013 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P05.014 | - | N | Next Steps | Routes to further tutorials; not an execution result. |

<a id="p06"></a>
## P06 · Hosted CI: credentials and limitations

[Source collection](https://docs.caido.io/app/tutorials/) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Using Caido in GitHub Actions | The example requires a Team subscription and uses a hosted CI environment; no pipeline was run. |
| P06.002 | M | D | 1. Creating a Registration Key | A registration credential claims instances for a workspace. |
| P06.003 | M | D | Creating a Registration Key | Expiration and reuse are explicit key policy choices. |
| P06.004 | M | D | 2. Creating a Personal Access Token (PAT) | A personal access token answers a separate client-authentication question. |
| P06.005 | M | D | Creating a PAT | The token is issued with resource owner and expiry distinct from the registration key. |
| P06.006 | M | D | 3. Configuring GitHub Secrets | Repository secrets are the documented storage boundary for credentials used by CI. |
| P06.007 | M | D | Adding Secrets to Your Repository | Registration and access credentials are kept as separate secret entries, not embedded in the example’s source. |
| P06.008–015 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P06.016 | - | N | Unwritten example | The text explicitly marks this subsection as not yet supplied; there is no worked result here. |
| P06.017 | - | N | Next Steps | Links to an external example repository; not another chapter of this tutorial. |

<a id="p07"></a>
## P07 · Community model integration: provenance

[Source collection](https://docs.caido.io/app/tutorials/) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Using a Caido MCP Server | The page describes a bridge to model clients; implementation steps excluded. |
| P07.002 | M | D | Caido MCP Server | The server described here is community-developed and expressly not officially affiliated with Caido; it can expose project data. |
| P07.003–007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p08"></a>
## P08 · Model integration: package provenance

[Source collection](https://docs.caido.io/app/tutorials/) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Using Caido Skills | The tutorial concerns integration with external AI clients; it is not evidence any client has been authorized. |
| P08.002 | M | D | Agent Skills | A skill packages metadata and instructions in files; loaded instructions are context, not a permission boundary. |
| P08.003 | M | D | Caido Skills | The official package supplies client SDK material, distinct from the community bridge on the adjoining page. |
| P08.004 | M | D | Claude Code | The walkthrough selects one CLI but does not claim that is the only compatible client. |
| P08.005–006 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p09"></a>
## P09 · Introduction

[Source](https://docs.caido.io/app/tutorials/android_introduction) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Introduction | Physical devices, emulators, browsers and apps do not share a single HTTPS trust boundary. The tutorial warns of device/data risks and distinguishes user from system trust. |

<a id="p10"></a>
## P10 · Android virtual device: Setup &amp; Configuration

[Source collection](https://docs.caido.io/app/tutorials/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Setup &amp; Configuration | The documented emulator path depends on Android Studio. |
| P10.002 | M | D | Android Studio | A standard IDE install includes the SDK, emulator and device tooling; these are additional dependencies. |
| P10.003 | M | D | Creating an Android Virtual Device | The example names Android 11/API 30 and a particular system image, not a cross-version guarantee. |

<a id="p11"></a>
## P11 · Android virtual device: Browser traffic

[Source collection](https://docs.caido.io/app/tutorials/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Proxying Browser Traffic | Browser traffic is the worked check for a virtual device; browser CA trust is not proof of system-wide application trust. |

<a id="p12"></a>
## P12 · Adding Caido's CA Certificate to the System Partition

[Source collection](https://docs.caido.io/app/tutorials/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Adding Caido's CA Certificate to the System Partition | The guide distinguishes the emulator’s system-store case from the preceding browser exercise. |
| P12.002 | M | D | Renaming Caido's CA Certificate | The system trust store expects certificate filenames in a particular legacy subject-hash format. |
| P12.003 | M | D | Adding the Certificate | The guide limits this method to virtual devices at Android API level 33 or lower; no device was modified. |

<a id="p13"></a>
## P13 · Physical Android device: Setup &amp; Configuration

[Source collection](https://docs.caido.io/app/tutorials/) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Setup &amp; Configuration | The physical-device path still lists Android Studio as a prerequisite. |
| P13.002 | M | D | Android Studio | The IDE supplies the SDK and device-management tools, rather than being part of the Caido instance. |

<a id="p14"></a>
## P14 · Physical Android device: Browser traffic

[Source collection](https://docs.caido.io/app/tutorials/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Proxying Browser Traffic | The physical-browser example depends on device prompts, USB and Wi-Fi; device menus and actual network paths can differ. |

<a id="p15"></a>
## P15 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001–009 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p16"></a>
## P16 · Troubleshooting

[Source collection](https://docs.caido.io/app/tutorials/) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Troubleshooting | The guide calls its Android diagnoses non-exhaustive and configuration-specific. |
| P16.002 | M | D | Traffic Isn't Appearing in HTTP History | Missing history can be a route choice such as mobile data or VPN, not evidence that the app sent nothing. |
| P16.003–004 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P16.005 | M | D | Certificate Errors | Certificate failure has distinct identity and compatibility possibilities. |
| P16.006 | M | D | Verify the Certificate | Verification compares the certificate to the active instance and checks the Android naming convention. |
| P16.007–008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p17"></a>
## P17 · iOS Setup and Configuration

[Source collection](https://docs.caido.io/app/tutorials/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | iOS Setup and Configuration | The iOS example warns of device and data risk; it does not guarantee capture from every app. |
| P17.002 | M | D | Configuring Caido | The device needs to reach the host and the listener choice changes network exposure. |
| P17.003 | M | D | Configuring the Proxy Settings | Wi-Fi routing and trusting the installed profile are separate prerequisites; app-specific trust can still differ. |

<a id="p18"></a>
## P18 · Plugin example: interpretation and reporting

[Source collection](https://docs.caido.io/app/tutorials/) · 15 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | M | D | Plugin provenance | The page concerns a vendor-maintained plugin; the operational lab is excluded. |
| P18.002–008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P18.009 | M | D | Viewing Results | The example distinguishes ALLOW, DENY and UNCERTAIN and asks for manual review of uncertain results. Baseline and derived exchanges remain available separately. |
| P18.010 | M | D | Additional Configuration Options | Settings group filtering, inference and display policy separately. |
| P18.011 | M | D | Filtering | The documented default excludes some static files, so absence of a row is not evidence every request was considered. |
| P18.012 | M | D | Detection | Classification uses built-in logic or user-defined response patterns rather than an external ground-truth verdict. |
| P18.013 | M | D | Queue | Queue concurrency, throttling and timeout are execution conditions which can affect what completes. |
| P18.014 | M | D | General | Optional logging and whether all comparison variants were included affect auditability. |
| P18.015 | M | D | UI | The dashboard’s results table is configurable, so the visible columns are not a fixed reporting schema. |

<a id="p19"></a>
## P19 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P19.001–004 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p20"></a>
## P20 · Drop

[Source](https://docs.caido.io/app/tutorials/drop) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P20.001 | M | D | Drop | Drop shares selected project artifacts over an encrypted channel. The page lists sessions, rules, scope and filter presets; findings and files are described there as planned, not supported. |
| P20.002 | M | D | Collaboration | Share codes represent public keys. A recipient claims a message; the broker keeps it for at most seven days, so the inbox is not durable storage. |
| P20.003 | M | D | Self-Hosting | Messages are encrypted for the recipient before the centralized broker; self-hosting the broker is an alternative. |

<a id="p21"></a>
## P21 · Plugin example: selection and coverage

[Source collection](https://docs.caido.io/app/tutorials/) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P21.001 | M | D | Plugin provenance | The page describes an official plugin rather than a vendor accuracy evaluation. |
| P21.002 | M | D | Checks | Checks have descriptions and categorical tags; catalog presence is not execution evidence. |
| P21.003 | M | D | Selection boundary | Selections are independent for the two execution contexts, so a catalog is not a coverage denominator. |
| P21.004 | M | D | Check Presets | Presets save a selection; the preset alone does not show which inputs were examined. |
| P21.005 | M | D | Default coverage | The documented default concerns in-scope traffic rather than every exchange. |
| P21.006 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p22"></a>
## P22 · AI plugin: ownership and limits

[Source collection](https://docs.caido.io/app/tutorials/) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P22.001 | M | D | Shift | This is a vendor AI plugin; no model actions were performed. |
| P22.002 | M | D | Configuration | Provider credentials and call-budget limits belong to plugin configuration, not the traffic record. |
| P22.003 | M | D | Shift Core | Direct user input is distinct from unattended background activity. |
| P22.004–005 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P22.006 | M | D | AI Session Renaming | Generated session names are descriptions inferred from requests, not original record identifiers. |

<a id="p23"></a>
## P23 · Using LiteLLM with Shift

[Source](https://docs.caido.io/app/tutorials/litellm) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P23.001 | M | D | Using LiteLLM with Shift | The page warns specifically about LiteLLM PyPI versions 1.82.7 and 1.82.8 and recommends removing the affected versions and discusses credential rotation for systems exposed to the compromised package. This is a vendor-documented advisory, not an independent forensic determination. |
| P23.002 | M | D | LiteLLM Configuration | The sample gateway uses PostgreSQL to persist chat history, adding a storage boundary beyond Caido. |
| P23.003 | M | D | Caido Configuration | The gateway address and virtual key determine where the integration sends model traffic. |
| P23.004 | M | D | Shift Configuration | The model alias in the UI maps to a gateway-specific model identifier rather than proving which backend ran. |

<a id="p24"></a>
## P24 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P24.001–007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p25"></a>
## P25 · Notifications: external recipients and logs

[Source](https://docs.caido.io/app/tutorials/discord_notification) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P25.001 | M | D | External recipient | This notification example sends data outside Caido to a chat service; transport module objects differ from workflow exchange objects. |
| P25.002 | M | D | Creating an Active Workflow | The described workflow is manually invoked, not on every captured event. |
| P25.003 | M | D | Nodes and Connections | Input comes from the selected exchange rather than a complete project export. |
| P25.004 | M | D | Creating and Sending a Request | The webhook destination belongs to Discord, not to the originating project; a channel notification is a new external disclosure. |
| P25.005 | M | D | Script Breakdown | The outbound message and its response can produce backend logs as well as a third-party chat record. |
| P25.006 | M | D | Testing the Workflow | The tutorial tests the selected workflow on a chosen request rather than observing all traffic. |
| P25.007 | M | D | The Result | A chat message and a log entry are separate expected observations; neither was generated in this audit. |

<a id="p26"></a>
## P26 · Derived exchange example

[Source collection](https://docs.caido.io/app/tutorials/) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P26.001 | M | D | Derived exchange | The tutorial constructs a derived exchange rather than altering the historical original. |
| P26.002–005 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P26.006 | M | D | Testing the Workflow | The test checks workflow execution using an in-scope example; a success notification is not a verdict about underlying traffic. |
| P26.007 | M | D | The Result | The reported output is a generated finding, not an independent verification of it. |
| P26.008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p27"></a>
## P27 · Color Request Rows Workflow

[Source](https://docs.caido.io/app/tutorials/color_requests) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P27.001 | M | D | Color Request Rows Workflow | A color annotation is derived from a request condition; it does not change the HTTP exchange. |
| P27.002 | M | D | Creating a Passive Workflow | The example has a name and optional description and runs in the passive context. |
| P27.003 | M | D | Nodes and Connections | The row annotation is associated with the request object; the example does not require an explicit terminal node. |
| P27.004 | M | D | Coloring In-Scope GET Requests | The chosen color depends on the match result, not on independent verification. |
| P27.005 | M | D | Testing the Workflow | The documented test exercises a matching in-scope case; it does not demonstrate the nonmatching cases. |
| P27.006 | M | D | The Result | The expected result is a colored table row, not a separate captured event. |
| P27.007 | M | D | Full workflow | The expandable panel is an importable example definition, not a saved execution trace. |

<a id="p28"></a>
## P28 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 15 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P28.001–015 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p29"></a>
## P29 · Decode a JWT Workflow

[Source](https://docs.caido.io/app/tutorials/decode_jwt) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P29.001 | M | D | Decode a JWT Workflow | The example decodes a token; reading its content does not authenticate its issuer. |
| P29.002 | M | D | Creating a Convert Workflow | This is a named conversion with supplied input rather than an observed network exchange. |
| P29.003 | M | D | Nodes and Connections | Selected bytes are decoded and the results joined before display. |
| P29.004 | M | D | Decoding a JWT | The displayed representation combines header and payload; the walkthrough does not validate a signature. |
| P29.005 | M | D | Testing the Workflow | The tutorial supplies example input and expects a successful run; no invalid-token comparator is provided. |
| P29.006 | M | D | The Result | The output is joined decoded data, not evidence of token validity. |
| P29.007 | M | D | Full workflow | The expandable panel contains the portable conversion definition; not an independent test. |

<a id="p30"></a>
## P30 · MD5 Hash Input Workflow

[Source](https://docs.caido.io/app/tutorials/md5_hash) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P30.001 | M | D | MD5 Hash Input Workflow | A byte-input example computes an MD5 digest; the page is not a claim of collision resistance. |
| P30.002 | M | D | Creating a Convert Workflow | The digest is defined as a named conversion, not a traffic capture. |
| P30.003 | M | D | Nodes and Connections | The input passes through a hash stage to a conversion output. |
| P30.004 | M | D | MD5 Hashing | The selected output encoding affects the representation of the digest. |
| P30.005 | M | D | Testing the Workflow | The tutorial asks the operator to supply text and observe execution; it does not provide a comparative accuracy study. |
| P30.006 | M | D | The Result | The visible result is a digest in the output field rather than a second copy of the input. |
| P30.007 | M | D | Full workflow | The expandable panel supplies an importable example definition, not a captured digest run. |

<a id="p31"></a>
## P31 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P31.001–009 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p32"></a>
## P32 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/tutorials/) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P32.001–008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

