# R02 · Mastermind hooks

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://labs.trace37.com/blog/mastermind-hooks-architecture/)

**Corpus.** First-party article snapshot; one title/deck plus every authored heading inside the post body, excluding sidebar/share/related posts. Independently parsed complete HTML with two parsers; 0 body headings (normalized outline digest e3b0c44298fc). Also audited the embedded introduction, six statically declared panels, and legend; no site code executed.

**Accounting.** 2 page/section sets; 9 units. Prior missing → documented: 0; prior partial → documented: 4.

<a id="p01"></a>
## P01 · Article title/deck and body

[Source collection](https://labs.trace37.com/blog/mastermind-hooks-architecture/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | - | N | Article introduction and embedded explainer | The wrapper contains a description and a first-party interactive explainer, not the hook specifications themselves. The eight units of that explainer appear below. |

<a id="p02"></a>
## P02 · Embedded explanatory panels and legend

[Source](https://labs.trace37.com/interactive/mastermind-hooks.html) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | P | D | Title and purpose | The embedded page describes lifecycle controls; the wrapper alone omits their different effects. |
| P02.002 | P | D | Context restoration | A resumed conversation is supplied with persisted state and recent worklog context. Restoring selected records is not restoring every previous model input. |
| P02.003 | C | D | Advisory policy | The diagram explicitly describes a warning rather than a block. Reported enforcement should not be stronger than that documented behavior. |
| P02.004 | C | D | Reportability gate | This separate control can stop an observation becoming reportable without triage. Its presence is not a measured proof of accuracy. |
| P02.005 | P | D | Event logging | The recorder produces machine-readable and human-readable records, with timestamps and session or actor markers. The two records can describe one event. |
| P02.006 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P02.007 | P | D | Conditional handoff | The handoff panel ties saving to compaction with custom instructions. It does not document an unconditional crash-recovery guarantee. |
| P02.008 | - | N | Event-type legend | Legend separating start/resume/compact, pre-action and post-result events; not another hook. |

