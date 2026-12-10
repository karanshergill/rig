# R03 · Private-program case account

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://labs.trace37.com/blog/autonomous-ctf-solve/)

**Corpus.** First-party article snapshot; one title/deck plus every authored heading inside the post body, excluding sidebar/share/related posts. Independently parsed complete HTML with two parsers; 15 body headings (normalized outline digest cee20eff0970).

**Accounting.** 1 page/section sets; 16 units. Prior missing → documented: 0; prior partial → documented: 6.

<a id="p01"></a>
## P01 · Article title/deck and body

[Source collection](https://labs.trace37.com/blog/autonomous-ctf-solve/) · 16 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Title and deck | Although the URL says CTF, the publication describes a redacted private-program challenge; it is not a public reproducibility benchmark. |
| P01.002 | C | D | Case framing and author roles | The author reports two investigated findings and 57 dead ends. A person checked the impact and submitted the report; the article does not establish a recipient's disposition. |
| P01.003 | P | D | Challenge assumptions | The stated starting condition matters when interpreting the demonstration. The public account does not make the private environment available for an independent check. |
| P01.004 | - | N | Findings introduction | A heading introduces two separate worked descriptions; it adds no independent result. |
| P01.005–008 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.009 | P | D | Timeline | The times are the investigator's account of one run. They are not a distribution of completion times or an independent log audit. |
| P01.010 | P | D | Negative results | Abandoned hypotheses were recorded, making it possible to see what was tried. A list of dead ends does not demonstrate exhaustive coverage. |
| P01.011 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.012 | P | X | Mixed section: boundary only | The author separates machine investigation from human validation and submission. The operational automation details are not reproduced. |
| P01.013 | P | D | Context recovery | The author reports more than fifteen compactions and reliance on persistent notes. Recovering from compaction is not the same as recovering from an arbitrary process or storage failure. |
| P01.014 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |
| P01.015 | P | D | Interpretation of the demonstration | The published demonstration uses a tester-controlled mailbox and abstracts private details. It does not independently establish an equivalent outcome without access to that mailbox. |
| P01.016 | P | D | Implications | Human judgment remains part of the described outcome. A successful first-party case cannot establish comparative accuracy or a general success rate. |

