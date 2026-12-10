# R18 · JXScout v2 tutorial

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.v2.jxscout.app/docs/tutorial/)

**Corpus.** 2026-12-03 static capture of the supplied v2 host, retaining trailing slashes. Landing page plus all 11 chapters in first-party sidebar order; independently checked each full HTML article (including long analyzer and hooks pages), its h1–h6 outline and boxed admonitions against the unit list, and its Next link against the next sidebar entry. One unit per article heading including title/intro, and per boxed note/warning/tip at its position. No sidebar, breadcrumb, page footer, code block, lab, screenshot-only element or link outside the collection counted as a section. Restricted units use neutral labels; some page links return to the collection. No software, examples or live targets used.

**Accounting.** 12 page/section sets; 78 units. Prior missing → documented: 47; prior partial → documented: 10.

<a id="p01"></a>
## P01 · Tutorial

[Source collection](https://docs.v2.jxscout.app/docs/tutorial/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | - | N | Tutorial | The v2 collection introduces worked feature guides; no benchmark is offered. |

<a id="p02"></a>
## P02 · Basic features

[Source](https://docs.v2.jxscout.app/docs/tutorial/basic-features/) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | P | D | Basic features | Static HTML and JavaScript become project files, independently of what the editor chooses to show. |
| P02.002 | M | D | Preparing for this guide | The walkthrough uses a new named project and its working directory; it assumes initial setup is complete. |
| P02.003 | M | D | Scope | Inclusion and exclusion are full-URL wildcard matches; a loose host substring can also match a different hostname. This is not a Caido host preset. |
| P02.004 | P | D | Overview | The saved asset tree and source-linked matches represent different records. A browser cache hit can leave no new proxy observation. |
| P02.005 | M | D | Cache note | A cached response can bypass the proxy; absence from the current capture does not establish non-use. |
| P02.006 | M | D | Beautification | Formatting is scheduled as its own event and yields a readable version rather than evidence of the original byte layout. |
| P02.007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P02.008 | P | D | Discovery and reversal of source maps | Reversed files reconstructed from a source map are placed in the project; they are not an independent capture of a source repository. |
| P02.009 | - | N | Conclusion | Recap and transition to later chapters. |

<a id="p03"></a>
## P03 · VSCode extension overview

[Source](https://docs.v2.jxscout.app/docs/tutorial/vscode-extension-overview/) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | VSCode extension overview | The editor is optional; its views navigate a project rather than containing the original collection. |
| P03.002 | P | D | Overview | Matches point to extracted text; the sitemap lists tracked assets; the default findings view may be empty. |
| P03.003 | - | N | Setting up the lab | Lab setup for the display exercises; not validation. |
| P03.004 | P | D | Matches view | A match links to a source location and shows the file path; displayed text is not an observed request. |
| P03.005 | M | D | Unseen matches | A seen marker follows reviewer interaction; ancestors can signal unseen children. Neither state assesses correctness. |
| P03.006 | M | D | Uninteresting matches | A reviewer can hide and redisplay values deemed uninteresting; hiding is not evidence of absence. |
| P03.007 | M | D | Project view/File view | File view follows the focused editor; project view includes other files. Counts from those views are not interchangeable. |
| P03.008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P03.009 | M | D | Static Assets Sitemap view | Sitemap entries distinguish URLs from local file paths; selecting a group can include descendants. |
| P03.010 | M | D | Relationships view | The relationship view is relative to the current file, unlike the whole-project sitemap. |
| P03.011 | M | D | Review-state note | A newly collected match can be distinguished from a previously marked-seen item. The indicator is not a correctness grade. |
| P03.012 | M | D | Instances view | The extension can switch between separate instances; the active connection matters when attributing a displayed result. |
| P03.013 | M | D | Filtering matches | Match filters include or exclude displayed results rather than rewriting the input assets. |
| P03.014 | M | D | Filtering assets | An asset filter can constrain the subsequent match view; resetting filters restores a wider view. |
| P03.015 | M | D | Quick pickers | Three command-palette pickers provide alternate access to existing project assets rather than new observations. |
| P03.016 | M | D | Bookmarks | Bookmarks group selected code or matches for later reference; they are annotations, not analyzer verdicts. |
| P03.017 | - | N | Conclusion | Recap of navigation features. |

<a id="p04"></a>
## P04 · Analyzer

[Source](https://docs.v2.jxscout.app/docs/tutorial/analyzer/) · 24 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | P | D | Analyzer | Project rules generate the matches shown by the extension; built-in and custom rules can coexist. |
| P04.002 | P | D | Concept | Matches record kind, value and zero-based source bounds in analyzed HTML, formatted JavaScript or reversed files—not necessarily in the original response bytes. |
| P04.003 | - | N | Setting up the lab | Lab setup for the configuration exercises. |
| P04.004 | M | D | Built-in analyzers | Built-in rules may use different parsing methods; custom rules can emit the same match kind, so the kind alone does not identify the producer. |
| P04.005 | M | D | Changing the VSCode matches view structure | The presentation tree is configurable independently of match generation. |
| P04.006 | M | D | An overview of settings | A read-only effective settings view reflects the merge of defaults, shared and project settings; changes reload automatically. |
| P04.007 | M | D | Updating the settings | The display structure can extend defaults or replace them; the effective configuration, not one override, determines what is visible. |
| P04.008 | M | D | Removing the HTML Manipulation node | Removing a built-in node requires replacing the displayed structure; that is not deletion of stored matches. |
| P04.009 | M | D | Grouping navigation nodes | Different kinds can appear under one parent label without changing their stored kinds. |
| P04.010 | M | D | Customizing icons | An icon can be a locally selected SVG; iconography is presentation, not evidence class. |
| P04.011 | M | D | Cleaning up | Removing the project display override returns the tree to inherited settings. |
| P04.012 | P | D | Analyzer customization basics | A disabled rule is visible as disabled in effective settings, independently of its previously produced rows. |
| P04.013 | C | D | Retriggering analysis | Existing matches persist in the database after a rule is disabled; regeneration revises the displayed results. |
| P04.014 | M | D | Ad-hoc testing | A single-file ad hoc comparison distinguishes current rule behavior from what is still stored for the wider project. |
| P04.015 | - | N | Conclusion | Intermediate recap of testing and regeneration. |
| P04.016 | M | D | Preprocess scripts | Preprocessing can discard individual match values before storage; missing rows are relative to that filter. |
| P04.017 | M | D | Project context note | A project-defined process receives the project name and absolute directory; enabling it exposes that project context. |
| P04.018 | M | D | Skip scripts | File-level skipping and value filtering have different scopes; old results from now-skipped files can remain until regeneration. |
| P04.019 | M | D | Per-file processing note | Filtering may launch work for every analyzed file, including each reversed source file; host differences can affect portability. |
| P04.020 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P04.021 | P | D | Custom derived analyzers | A derived match can restate an existing match under a new kind; two categories need not represent two independent observations. |
| P04.022–023 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P04.024 | - | N | Conclusion | Chapter recap. |

<a id="p05"></a>
## P05 · Project event handling

[Source collection](https://docs.v2.jxscout.app/docs/tutorial/) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Project events | Project lifecycle notifications and the evidence artifacts they refer to are different records. |
| P05.002 | - | N | Setting up the lab | The exercise sets up a dedicated project. |
| P05.003 | M | D | Handling an event | A handler result refers to an event; it is not an independent external observation. |
| P05.004 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P05.005 | M | D | Debugging errors and retrying | Failed hook processes are visible in Events; a source event and success of its handler are separate facts. |
| P05.006 | M | D | Reprocessing saved events | Reprocessing can produce another handler result for an existing event without producing a new external observation. |
| P05.007 | M | D | Reprocessing saved events | Reprocessing can produce another handler result for an existing event without producing a new external observation. |
| P05.008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p06"></a>
## P06 · Derived text collections

[Source collection](https://docs.v2.jxscout.app/docs/tutorial/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Derived collections | The project distinguishes vocabulary derived from assets from native exchanges. Membership in a derived list does not show a request occurred. |

<a id="p07"></a>
## P07 · Project monitoring and retention

[Source collection](https://docs.v2.jxscout.app/docs/tutorial/) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | File monitoring | File-update notifications concern changes to tracked material, not proof of new application behavior. |
| P07.002 | M | D | Backup and restore | A ZIP transfers project state between machines or working directories; sharing it is broader than sharing one report. |
| P07.003 | M | D | Monitoring mode | Monitoring mode reports internal events and assumes only monitors create requests. Other local activity can confound attribution; a mock notification tests delivery only. |
| P07.004 | M | D | Attribution warning | Other activity can cause notifications in monitoring mode because the process reports internal events, not only changes attributable to its monitors. |
| P07.005–007 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P07.008 | M | D | Configuring notifications | Notifications are configurable: the illustrated defaults notify on JavaScript changes and failures but not HTML changes. Silence is not comprehensive coverage. |

<a id="p08"></a>
## P08 · JavaScript optimization

[Source](https://docs.v2.jxscout.app/docs/tutorial/js-optimization/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | JavaScript optimization | The optional, off-by-default optimizer rewrites JavaScript during beautification (for example, inlining a primitive). Its output can change later matches and must not be cited as original bytes. |

<a id="p09"></a>
## P09 · Speeding up the pipeline

[Source](https://docs.v2.jxscout.app/docs/tutorial/speeding-up/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Speeding up the pipeline | The pipeline throttles local work and network requests separately. |
| P09.002 | M | D | Concurrency | Concurrency applies per stage; overrides can be project-specific or shared, so timing is configuration-dependent. |
| P09.003 | M | D | Rate limiting | Network rate limits are distinct from local worker limits; neither setting is a completion counter. |

<a id="p10"></a>
## P10 · Saving raw HTTP traffic

[Source](https://docs.v2.jxscout.app/docs/tutorial/saving-raw-http-files/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Saving raw HTTP traffic | Optional raw request/response files are subject to selectors and a per-endpoint/method cap. An empty or short folder is not a complete traffic history; plain files can expose request data to other readers. |

<a id="p11"></a>
## P11 · Project editor metadata

[Source collection](https://docs.v2.jxscout.app/docs/tutorial/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Agent skills | Per-project skill material can be created automatically and configured globally. These are instructions available to an editor, not capture evidence. |

<a id="p12"></a>
## P12 · File system ingestion

[Source](https://docs.v2.jxscout.app/docs/tutorial/file-system-ingestion/) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | C | D | File system ingestion | Local file imports use the same formatting and match pipeline without browser or proxy traffic. |
| P12.002 | M | D | Usage | Import attaches a recursively scanned folder to the selected running project; folder membership, not a capture session, supplies its provenance. |
| P12.003 | P | D | Options | Hidden entries are skipped by default, size limits can skip files, and hashing avoids unchanged repeats. Without real URLs the documented map/chunk discovery steps are unavailable. |
| P12.004 | C | D | URL provenance note | Local imports have no real URLs for source-map or chunk resolution, even when analyzer matches exist. |

