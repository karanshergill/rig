# R04 · Caido integration account

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://labs.trace37.com/blog/caido-ai-hunting-platform/)

**Corpus.** First-party article snapshot; one title/deck plus every authored heading inside the post body, excluding sidebar/share/related posts. Independently parsed complete HTML with two parsers; 35 body headings (normalized outline digest 8523eb1f69e4).

**Accounting.** 1 page/section sets; 36 units. Prior missing → documented: 9; prior partial → documented: 6.

<a id="p01"></a>
## P01 · Article title/deck and body

[Source collection](https://labs.trace37.com/blog/caido-ai-hunting-platform/) · 36 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Title and deck | This is the author's integration account, not a Caido product specification. Parts are deployed and others are proposed. |
| P01.002 | M | D | Framing and review credit | A Caido co-founder reviewed the described infrastructure and process. That is not independent replication of the author's research results. |
| P01.003 | C | D | Why linked Markdown | Human legibility was the reason for linked notes instead of relying only on databases. The notes are interpretations that can point back to native records. |
| P01.004 | M | D | Platform choice | The author cites startup, resource use and ease of viewing the proxy. This section provides the operator's rationale, not a controlled performance comparison. |
| P01.005 | M | D | Architecture boundaries | The UI, native data interface and plugin front/back ends have different responsibilities. A plugin presentation is not a replacement for the native evidence. |
| P01.006–010 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.011 | P | D | Output representations | The architecture presents records and human-readable outputs. Several representations of the same underlying event are not independent corroboration. |
| P01.012 | P | D | Adapter interface and partial results | The adapter validates structured inputs, surfaces service errors, and can return headers only or a shortened body. Mark previews as partial and retain the source record when auditing them. |
| P01.013 | P | D | Edited versus original records | A modified exchange can retain contextual properties of an original. It is still a derived observation and should not be cited as the unmodified original. |
| P01.014 | M | D | Plugin overview | The product-facing plugin bridges an operator interface and a backend. This describes what the UI offers, not evidence that every backend job finished. |
| P01.015 | M | D | Plugin backend | The backend runs in embedded QuickJS rather than Node.js; assumptions about one runtime do not transfer to the other automatically. |
| P01.016 | M | D | Plugin frontend | Status badges and tables expose work activity and counts of observations. Neither is a count of verified conclusions. |
| P01.017 | C | D | Event bridge and restart | The bridge retains recently handled native IDs to limit reprocessing across restarts. The described history is bounded; it is not unlimited exactly-once delivery. |
| P01.018 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.019 | M | D | Message versus finding identities | Message IDs and finding IDs are tracked separately with finite histories. Deduplication is attached to an identity namespace and retention window. |
| P01.020–022 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.023 | P | D | Result presentation | A native record, a note, a dashboard update and a notification may represent the same underlying observation. Count the observation, not its presentations. |
| P01.024 | P | X | Mixed section: boundary only | Review dispositions can change interpretive rules without changing the original observation. The autonomous offensive feedback design is not reproduced. |
| P01.025–026 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.027 | C | D | Temporary versus permanent | The author distinguishes a permanent baseline from per-project rules that can expire. An old observation must be interpreted with the rule version applicable at the time. |
| P01.028 | P | D | Noise control | The account describes avoiding duplicate rules and retiring temporary ones. These choices limit accumulation; they do not measure false negatives or precision. |
| P01.029 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.030 | P | D | Static-match signal | The author acknowledges the noise of low-information static matches. A notification is not a confirmation that the matched behavior occurred. |
| P01.031–032 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.033 | M | D | Implementation counts | Reported tools, scripts and services include shared infrastructure. These counts inventory implementation effort and are not independent observations or accuracy measurements. |
| P01.034 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.035 | C | D | Evolution and roadmap | Raw interface calls are distinguished from a proposed typed-client migration. The author also reports ongoing human intervention for issues including false positives. |
| P01.036 | M | D | Credits | Attribution to interface and tool maintainers identifies dependencies, not authorship or independent evaluation of every integration. |

