# R01 · Mastermind ecosystem

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://labs.trace37.com/blog/mastermind-ai-ecosystem/)

**Corpus.** First-party article snapshot; one title/deck plus every authored heading inside the post body, excluding sidebar/share/related posts. Independently parsed complete HTML with two parsers; 40 body headings (normalized outline digest e978527c3f49).

**Accounting.** 1 page/section sets; 41 units. Prior missing → documented: 7; prior partial → documented: 12.

<a id="p01"></a>
## P01 · Article title/deck and body

[Source collection](https://labs.trace37.com/blog/mastermind-ai-ecosystem/) · 41 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | P | D | Title and deck | This is an operator-authored architecture snapshot. Tool and role counts describe the reported installation, not a measurement of coverage. |
| P01.002 | M | D | Credit and authorship | The author credits outside tool and method creators separately from the claimed original integration; those credits are not third-party validation. |
| P01.003 | C | D | What the platform is | The coordinator is distinguished from the tools and from the durable records of reviewed work. The article describes one system, not a comparison group. |
| P01.004 | P | D | Integration boundaries | A common interface exposes different native systems. The shared protocol does not give a browser observation and a stored HTTP record the same provenance. |
| P01.005 | P | D | Tool registry and written methods | Method documents can be edited independently of the server. The output-reduction example concerns the size of one tool result, not retention of all relevant evidence. |
| P01.006 | P | D | Proxy history | The article describes queries over native proxy history rather than a second copy of all HTTP evidence. A filtered view is not a coverage denominator. |
| P01.007 | M | D | Browser observations | Screenshots, console records and browser-visible network events record different aspects of a session; none is automatically the exact original wire exchange. |
| P01.008 | P | D | Static asset descriptors | The analyzer emits descriptors and local scores. Both are interpretations of collected code, not evidence that the described behavior occurred. |
| P01.009 | C | D | Division of responsibilities | The author assigns coordination and detailed investigation to different roles. This is an intended responsibility boundary, not proof the model always respected it. |
| P01.010 | P | D | Structure of the method catalog | Entries describe the evidence a claim needs and include known false positives. A catalog entry documents intent; it is not the result of a test. |
| P01.011 | M | D | Personas | The author uses personas to influence persistence and communication. No controlled comparison isolates the effect of persona text. |
| P01.012–021 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.022 | M | X | Mixed section: boundary only | Here persistence means continuing an investigation, not saving data to disk. The operational continuation rules are not reproduced. |
| P01.023 | M | D | Server inventory | Registrations carry metadata such as risk and input schema. Registration alone does not demonstrate install state, authorization, or success. |
| P01.024 | P | D | Memory system | Short-lived work state and accumulated historical records have distinct storage roles. A successful write to one does not establish retention in the other. |
| P01.025 | M | D | Working memory fallback | The article describes falling back from Redis to an in-process dictionary. Continued availability in that process is not evidence of recovery after the process restarts. |
| P01.026 | P | D | Persistent history | The database includes historical outcomes and agent relationships, not just current state. A stored interaction is not necessarily a reviewed finding. |
| P01.027 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.028 | C | D | Guardrails overview | The source documents separate policy decisions about the permitted subject and the permitted action. |
| P01.029 | C | D | Execution policy | For operations requiring a human decision, the described timeout cancels rather than supplying approval. |
| P01.030 | P | D | Target policy | Scope behavior is configurable: declaring a scope list is not the same as demonstrating that every operation was blocked outside it. |
| P01.031 | C | D | Triage gate | The reported gate looks for demonstrated impact rather than a changed status or a pattern match. It states a standard of proof, not a measured false-positive rate. |
| P01.032–033 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.034 | M | D | Strategic knowledge | The author distinguishes reference knowledge and rules about when to involve a person from observations about a current case. Prior advice has different provenance from new evidence. |
| P01.035 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.036 | P | D | Historical outcomes | Reasons for unsuccessful attempts are recorded alongside successes. A historical outcome is not new evidence about another environment. |
| P01.037–038 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.039 | P | D | Rule library | A library match is an indication for interpretation. Its size alone says nothing about precision or how much material was observed. |
| P01.040 | P | D | Differentiating claims | The author attributes lower noise to triage and specialized methods. No calibrated baseline in this section quantifies the improvement. |
| P01.041 | M | D | Closing interpretation | The conclusion attributes value to the combination of methods, memory, and tools; it does not isolate any one component's causal contribution. |

