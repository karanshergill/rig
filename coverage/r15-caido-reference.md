# R15 · Caido: Reference

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/reference/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 13 sidebar pages. The sitemap also lists an empty legacy migration route; its native page metadata redirects outside this collection to the Burp migration overview, also a sidebar cross-link, not another missing Reference chapter. The separate developer SDK is likewise a cross-portal link. The prior review described the landing page; the history guide it cited belongs to Guides. Single help listings and tables count once unless the page has actual headings.

**Accounting.** 13 page/section sets; 79 units. Prior missing → documented: 74; prior partial → documented: 4.

<a id="p01"></a>
## P01 · Reference

[Source collection](https://docs.caido.io/app/reference/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Reference | The landing page promises concise technical lookup rather than a tutorial; the actual catalogs are child pages. |

<a id="p02"></a>
## P02 · CLI Options

[Source](https://docs.caido.io/app/reference/cli) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | CLI Options | A single help listing, not a chapter per flag. It distinguishes UI/traffic listeners, storage, debug or disabled logging, and flags that reset credentials or change trust. |

<a id="p03"></a>
## P03 · Command Palette Options

[Source](https://docs.caido.io/app/reference/command_palette) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | Command Palette Options | One table of 31 palette entries, grouped by category column rather than by heading; navigation and actions are not synonymous. |

<a id="p04"></a>
## P04 · Command Shortcuts

[Source](https://docs.caido.io/app/reference/command_shortcuts) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Command Shortcuts | Built-in bindings are configurable; installed plugins can extend the catalog. |
| P04.002 | M | D | Automate | The one row transfers the focused request to another interface; a shortcut is not evidence of execution. |
| P04.003 | M | D | Editor | Search, cancellation, undo and redo depend on current editor focus. |
| P04.004 | M | D | Findings | The listed action creates a manual finding, distinct from a process report. |
| P04.005 | M | D | Intercept | Forwarding and dropping are different decisions for an intercepted exchange. |
| P04.006 | M | D | Miscellaneous | Contains window/tab and palette actions; some default-binding cells are empty. |
| P04.007 | M | D | Navigation | Navigation entries select an interface rather than changing an exchange. |
| P04.008 | M | D | Proxy | The proxy shortcut changes interception state. |
| P04.009 | M | D | Replay | Session traversal and sending are separate actions within this table. |
| P04.010 | M | D | Request | Copying a URL, navigating to a stream and copying request/response material have different disclosure scopes. |
| P04.011 | M | D | Runtime | The row names the log-panel toggle but describes interception; the table alone cannot resolve this discrepancy. |
| P04.012 | M | D | Table | The two rows move the selection rather than reorder underlying records. |
| P04.013 | M | D | HTTP History | The history shortcut deletes selected requests; it is not a hide-row filter. |

<a id="p05"></a>
## P05 · Context Menu Options

[Source](https://docs.caido.io/app/reference/context_menu) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Context Menu Options | One table with 36 action rows, not 36 pages or headings. Copying selected text, a URL or a full request representation produces different artifacts. |

<a id="p06"></a>
## P06 · HTTPQL

[Source](https://docs.caido.io/app/reference/httpql) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | P | D | HTTPQL | Defines namespace, field, operator and value; the field list is evolving, not a frozen full schema. |
| P06.002 | M | D | Namespaces | Namespaces are project-specific; source is available only in Search and some namespaces take direct values. |
| P06.003 | M | D | Fields | The field catalog separates request and response namespaces from a numerical row identifier. |
| P06.004 | M | D | req | Request raw includes request line, headers and body; header, path, query and TLS fields are narrower predicates. |
| P06.005 | M | D | resp | Response length includes status line, headers and body; body-only matching means something different. |
| P06.006 | M | D | row | Row ID is the numerical request identifier in a traffic table, not a host identifier. |
| P06.007 | M | D | Operators | Equality, ordering, substring and regex operators differ in type and case handling; Rust regex features are limited. |
| P06.008 | M | D | Values | Some namespaces compare directly to a value rather than a field. |
| P06.009 | M | D | preset | Presets can be addressed by alias or display name. |
| P06.010 | M | D | source | Source values are lowercase and Search-specific; a disabled source can explain no results. |
| P06.011 | M | D | Combining Statements | Compound statements can use logical operations or explicitly grouped clauses. |
| P06.012 | M | D | Logical Operators | This subsection says the operators share priority; it does not settle mixed expressions unambiguously. |
| P06.013 | M | D | Logical Grouping | This adjacent subsection instead documents AND before OR. Parenthesize mixed filters and record the exact expression rather than assuming precedence. |
| P06.014 | M | D | Comments | Comments can explain or temporarily disable conditions, changing the actual filter. |

<a id="p07"></a>
## P07 · StreamQL

[Source](https://docs.caido.io/app/reference/streamql) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | StreamQL | StreamQL concerns WebSocket data rather than HTTP request/response records. |
| P07.002 | M | D | Namespaces | Message and stream namespaces are distinct; a preset takes its name or alias directly. |
| P07.003 | M | D | Fields | The catalog is divided into message fields and enclosing stream fields. |
| P07.004 | M | D | ws | Message fields include direction, frame type, timestamp, length and raw data. |
| P07.005 | M | D | stream | The enclosing stream supplies host, path, port, protocol, source and TLS state. |
| P07.006 | M | D | Operators | Operators are type-dependent; pattern matches follow SQLite-like or limited Rust regex semantics depending on the operator. |
| P07.007 | M | D | Values | Direct preset values and stream source values have different roles. |
| P07.008 | M | D | preset | A filter preset may be referenced by name or alias. |
| P07.009 | M | D | source | Stream source values are lowercase and lack autocomplete. |
| P07.010 | M | D | Combining Statements | Multiple conditions may be combined or grouped. |
| P07.011 | M | D | Logical Operators | The operator table claims equal priority for AND and OR. |
| P07.012 | M | D | Logical Grouping | The next subsection says AND has higher precedence; explicit groups avoid relying on contradictory descriptions. |
| P07.013 | M | D | Comments | Both single- and multiline comments can annotate or temporarily remove a condition. |

<a id="p08"></a>
## P08 · Match &amp; Replace

[Source](https://docs.caido.io/app/reference/match_replace) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Match &amp; Replace | The reference recommends checking un-prettified bytes when matching spacing. |
| P08.002 | M | D | Request Sections | Request fields distinguish path, method, query, first line, header and body. |
| P08.003 | M | D | Response Sections | Response status, first line, headers and body are separate rule sections. |
| P08.004 | M | D | Request Query Section Actions | Replacing a whole query differs from editing a named parameter. |
| P08.005 | M | D | Request Header/Response Header Section Actions | Whole-header edits differ from adding, updating or removing one named header. |
| P08.006 | M | D | Matcher | Full, string and limited Rust regex matching cover different amounts of content. |
| P08.007 | M | D | Replacer | A literal replacement and a computed workflow replacement have different provenance. |

<a id="p09"></a>
## P09 · Workflow-node reference tables

[Source collection](https://docs.caido.io/app/reference/) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | P | D | Passive Workflow Nodes | A 13-row passive-node table includes distinct operations for checking versus creating findings, and separate logging/annotation operations. |
| P09.002 | P | D | Active Workflow Nodes | A 12-row active-node table has explicit manual-workflow start/end and separate finding and logging operations. |
| P09.003 | P | D | Convert Workflow Nodes | A 23-row conversion catalog includes encoding, decoding and hashing; each row is an entry, not a child page. |

<a id="p10"></a>
## P10 · Workflow Node Data Types

[Source](https://docs.caido.io/app/reference/workflow_data_types) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Workflow Node Data Types | A connection is not sufficient for compatible data transfer; node input/output types matter. |
| P10.002 | M | D | Data Type Conversions | Exact matches and documented coercions differ; the editor exposes the declared type. |
| P10.003 | M | D | String | Supplying bytes to a string can replace invalid UTF-8, so conversion need not preserve exact bytes. |
| P10.004 | M | D | Bytes | Strings and decimal integer text can become bytes; bytes are not the same as a parsed integer. |
| P10.005 | M | D | Bool | Only specified textual/byte forms convert to true; nonzero integers also map to true. |
| P10.006 | M | D | Integer | Text and byte conversion accept signed and base-prefixed integer representations. |
| P10.007 | M | D | Float | A string can parse as a decimal or scientific-notation float; integers can also be converted. |
| P10.008 | M | D | Map | Maps have no cross-type conversion. |
| P10.009 | M | D | Array | Arrays have no cross-type conversion. |
| P10.010 | M | D | Request &amp; Responses | Request and response objects are not generally convertible to other types. |

<a id="p11"></a>
## P11 · Interpolation

[Source](https://docs.caido.io/app/reference/workflow_interpolation) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Interpolation | Interpolated text is evaluated, so a rendered field is derived rather than a literal template. |
| P11.002 | M | D | Inline Evaluation | Inline expressions insert their evaluated output where they occur. |
| P11.003 | M | D | Escaping | Escaping renders the delimiters literally instead of evaluating the expression. |
| P11.004 | M | D | Comments | Line and block comments handle closing delimiters differently. |
| P11.005 | M | D | Tagged Code Blocks | Only specially tagged fenced blocks are evaluated by the embedded engine. |
| P11.006 | M | D | Output Functions | Only expressly printed values enter the rendered field; evaluated code itself is hidden. |
| P11.007 | M | D | Javascript Engine | The evaluator is Caido’s runtime, not a full browser or Node.js environment. |
| P11.008 | M | D | Accessing Previous Nodes | An earlier node’s outputs may supply values through aliases. |
| P11.009 | M | D | Shared Context | Fields of one node share state and evaluate sequentially; later text can depend on previous field evaluation. |

<a id="p12"></a>
## P12 · Data Storage

[Source](https://docs.caido.io/app/reference/data_storage) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Data Storage | The platform-specific data root also holds backend logs; disclosure of this directory is broader than a project export. |
| P12.002 | M | D | Structure | Direct edits risk corruption and are not a supported interchange mechanism. |
| P12.003 | M | D | Files | Configuration/offline cache, sensitive settings and project/hosted-file metadata live in different SQLite databases. The page describes a static encryption secret, not a user-specified password. |
| P12.004 | M | D | Subdirectories | Per-project UUID directories separate main and raw databases from exports; copying WAL-mode data requires the write-ahead logs too. Hosted files and rendering binaries sit elsewhere. |

<a id="p13"></a>
## P13 · Download

[Source](https://docs.caido.io/app/reference/download_links) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Download | The vendor download domain supersedes older storage-bucket links. |
| P13.002 | M | D | Latest | The release manifest separates OS, architecture and format; the Base64 SHA-512 field may be absent on older releases, while file-based checksums are hex and downloads may redirect. |

