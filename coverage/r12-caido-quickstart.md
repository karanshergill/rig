# R12 · Caido: Quickstart

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/quickstart/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 25 sidebar pages. Prior review directly used only the welcome/observation premise, not the OS, setup and feature-page distinctions.

**Accounting.** 25 page/section sets; 37 units. Prior missing → documented: 28; prior partial → documented: 2.

<a id="p01"></a>
## P01 · Welcome to Caido!

[Source collection](https://docs.caido.io/app/quickstart/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | What is Caido? | Describes the proxy as a place to see two-way browser/server exchanges; startup alone is not a capture. |
| P01.002 | M | D | Who is Caido for? | Beginners and experienced practitioners are both intended audiences; extensibility is a product claim, not a capability evaluation. |
| P01.003 | - | N | Get Started | Routes readers to operating-system-specific installers. |

<a id="p02"></a>
## P02 · Installing Caido on Windows

[Source](https://docs.caido.io/app/quickstart/windows) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Installing Caido on Windows | The Windows page specifies an x86-64 desktop installer and separates installation from setup. |

<a id="p03"></a>
## P03 · Installing Caido on Linux

[Source](https://docs.caido.io/app/quickstart/linux) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Installing Caido on Linux | Linux packages are architecture-specific; some distributions bundle Caido. |
| P03.002 | M | D | Debian Distributions | Debian packages differ for x86-64 and AArch64. |
| P03.003 | M | D | AppImage | The AppImage is a release artifact; the guide separates executable permission and sandbox startup errors from download success. |
| P03.004 | M | D | Arch User Repository | The Arch community package has third-party maintainers and is not represented as audited by Caido. |

<a id="p04"></a>
## P04 · Installing Caido on macOS

[Source](https://docs.caido.io/app/quickstart/mac) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Installing Caido on macOS | Intel and Apple Silicon have distinct builds. |
| P04.002 | M | D | Disk Image (.dmg) | The vendor disk image must match the CPU family. |
| P04.003 | M | D | Homebrew (Unofficial) | Homebrew distribution is expressly unofficial. |

<a id="p05"></a>
## P05 · Setup &amp; Next Steps

[Source](https://docs.caido.io/app/quickstart/setup) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Setup &amp; Next Steps | Registration grants access to account identity and subscription before the operator creates a named project and proceeds to configure certificate trust. |
| P05.002 | M | D | ADDITIONAL OPTIONS | The guide says extended sign-in and the paid Assistant option start selected; each can be deselected independently. |
| P05.003 | M | D | What's next? | Project creation and browser CA trust are prerequisites in this onboarding path, not proof a request was captured. |
| P05.004 | - | N | New to Caido? | Points new users to the feature overviews. |
| P05.005 | - | N | Documentation Overview | Distinguishes tutorials, reference, concepts and fault guidance by purpose. |

<a id="p06"></a>
## P06 · Command Palette

[Source](https://docs.caido.io/app/quickstart/command_palette) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Command Palette | The palette combines navigation and actions; invoking an action is different from switching views. |

<a id="p07"></a>
## P07 · Sitemap

[Source](https://docs.caido.io/app/quickstart/sitemap) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Sitemap | The tree is assembled from accessed content grouped by domain; it is not a complete server filesystem inventory. |

<a id="p08"></a>
## P08 · Scopes

[Source](https://docs.caido.io/app/quickstart/scopes) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | P | D | Scopes | Preset inclusions and exclusions apply to domains or subdomains in tables and operations, not universal authorization. |

<a id="p09"></a>
## P09 · Filters

[Source](https://docs.caido.io/app/quickstart/filters) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Filters | Filters operate on request/response attributes rather than just host membership. |

<a id="p10"></a>
## P10 · Intercept

[Source](https://docs.caido.io/app/quickstart/intercept) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Intercept | Intercept is an intervention point; a held, changed or dropped exchange is not untouched traffic. |

<a id="p11"></a>
## P11 · HTTP History

[Source](https://docs.caido.io/app/quickstart/http_history) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | P | D | HTTP History | HTTP History pairs proxied HTTP requests with their responses; associated guides distinguish edits and annotations. |

<a id="p12"></a>
## P12 · WS History

[Source](https://docs.caido.io/app/quickstart/ws_history) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | WS History | WebSocket history groups messages by stream; it is not the HTTP row model. |

<a id="p13"></a>
## P13 · Match &amp; Replace

[Source](https://docs.caido.io/app/quickstart/match_replace) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Match &amp; Replace | Rules can alter traversing requests and responses automatically; a displayed value can be derived. |

<a id="p14"></a>
## P14 · Replay

[Source](https://docs.caido.io/app/quickstart/replay) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Replay | Each send has its own request/response record; later comparisons refer to separate exchanges. |

<a id="p15"></a>
## P15 · Restricted chapter (content withheld)

[Source collection](https://docs.caido.io/app/quickstart/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p16"></a>
## P16 · Workflows

[Source](https://docs.caido.io/app/quickstart/workflows) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Workflows | Workflows distinguish automatic, user-initiated and conversion tasks; this overview is not a result of running one. |

<a id="p17"></a>
## P17 · Assistant

[Source](https://docs.caido.io/app/quickstart/assistant) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | Assistant | The paid assistant interprets traffic using a model; its output is distinct from the exchange itself. |

<a id="p18"></a>
## P18 · Environment

[Source](https://docs.caido.io/app/quickstart/environment) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | M | D | Environment | Collections of named values let the same request use different environmental context. |

<a id="p19"></a>
## P19 · Search

[Source](https://docs.caido.io/app/quickstart/search) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P19.001 | M | D | Search | Search includes Caido-generated as well as proxied traffic, unlike the HTTP History description. |

<a id="p20"></a>
## P20 · Findings

[Source](https://docs.caido.io/app/quickstart/findings) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P20.001 | M | D | Findings | Manual and process-generated findings share a repository; inclusion means worth attention, not verified. |

<a id="p21"></a>
## P21 · Exports

[Source](https://docs.caido.io/app/quickstart/exports) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P21.001 | M | D | Exports | Exports target external tools or client presentation rather than being the native project. |

<a id="p22"></a>
## P22 · Files

[Source](https://docs.caido.io/app/quickstart/files) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P22.001 | M | D | Files | Uploads make files available to an instance; this is a separate artifact from intercepted traffic. |

<a id="p23"></a>
## P23 · Plugins

[Source](https://docs.caido.io/app/quickstart/plugins) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P23.001 | M | D | Plugins | Plugin packages extend the application and have a management lifecycle independent of install. |

<a id="p24"></a>
## P24 · Workspace

[Source](https://docs.caido.io/app/quickstart/workspace) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P24.001 | M | D | Workspace | Workspace lists the instance’s projects and backups; they are not the same object. |

<a id="p25"></a>
## P25 · Support

[Source](https://docs.caido.io/app/quickstart/support) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P25.001 | - | N | Github: Issues and Roadmap | Issue search and roadmap are support links, not evidence of a fix. |
| P25.002 | - | N | Caido on Discord | Routes community questions to chat. |

