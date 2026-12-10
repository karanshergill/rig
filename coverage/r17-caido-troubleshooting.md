# R17 · Caido: Troubleshooting

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.caido.io/app/troubleshooting/)

**Corpus.** First-party application documentation, captured 2026-12-03 (VitePress asset app.DSA6DCyq.js; not a Caido application version). Sidebar order; checked every extensionless chapter against the first-party sitemap after normalizing .html aliases. Full static first-party HTML, not search snippets. Units: each h2–h6 in the main article; h1 only with introductory content or as the sole section; each expandable summary, specially titled explanatory/example panel and separately captioned community video. Generic inline alerts, screenshot captions, table rows, code tabs, illustrations and link/video promotions belong to their enclosing unit. Excludes repeated chrome, other collections, linked labs, media playback and external destinations. Article heading order and counts independently checked against main-content HTML using CSS and XPath. A restricted section keeps its ordinal but no procedural title/link; for mixed pages the link can point to the collection. Documentation describes, not measured behavior. 9 sidebar pages. Prior review identified the troubleshooting purpose; its log citation points into Guides. This inventory follows the actual troubleshooting problem pages and bug-report chapter rather than crediting their coverage from that citation.

**Accounting.** 9 page/section sets; 44 units. Prior missing → documented: 38; prior partial → documented: 2.

<a id="p01"></a>
## P01 · Troubleshooting

[Source collection](https://docs.caido.io/app/troubleshooting/) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | C | D | Troubleshooting | The landing page offers candidate remedies and bug-reporting directions, not confirmed causes. |

<a id="p02"></a>
## P02 · Download Issues

[Source](https://docs.caido.io/app/troubleshooting/download) · 1 mapped unit.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | "This site can't be reached" | A download reachability error may reflect the storage provider’s firewall; the symptom alone does not establish the cause. |

<a id="p03"></a>
## P03 · Installation Issues

[Source collection](https://docs.caido.io/app/troubleshooting/) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | M | D | "The SUID sandbox helper binary was found, but is not configured correctly." | The helper error is associated with AppImage’s temporary mount and AppArmor permissions rather than proof the package is corrupt. |
| P03.002 | M | D | Create an AppArmor Profile for Caido (Preferred Method): | The scoped application profile is explicitly the preferred remediation, not a system-wide change. |
| P03.003–004 | - | X | Operational material | Excluded: exploitation, attack replication, or autonomous offensive operations. No procedural index. |

<a id="p04"></a>
## P04 · Startup Issues

[Source](https://docs.caido.io/app/troubleshooting/startup) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | "Instance is unreachable" | A failed subprocess or plugin component can present as an unreachable instance. Safe mode isolates frontend and backend components rather than proving one is faulty. |
| P04.002 | M | D | "Encountered an error when communicating with the destination server" | The guide associates this destination-server message with incorrect proxy configuration, including an incorrect proxy type. |
| P04.003 | M | D | "Could not initialize configuration" | The guide ties initial configuration and periodic token refresh to network availability; seven days offline is a distinct case from the first launch. |
| P04.004 | M | D | Launching Caido on Arch Linux with Hyprland | Electron compatibility under Hyprland may depend on XWayland rather than Caido’s data directory. |
| P04.005 | M | D | Blank Screen | GPU rendering is a candidate cause of a blank desktop window; it is not direct evidence of backend failure. |

<a id="p05"></a>
## P05 · Login Issues

[Source](https://docs.caido.io/app/troubleshooting/authentication) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | "You do not have access to this instance. Go to dashboard." - "Login URL generation failed: invalid authentication token." - "The instance is no longer valid." | Ownership by another account or deletion from the dashboard can produce similar login messages. |
| P05.002 | M | D | Use the Other Account | The existing owner’s account may still be able to use the instance. |
| P05.003 | M | D | Reset the Instance Credentials | Both the CLI and desktop expose an instance credential reset; the procedure is distinct from deleting project storage. |
| P05.004 | M | D | Delete the Data Storage Directory | Deleting the storage root resets the installation and is explicitly discouraged; it is not equivalent to resetting a token. |
| P05.005 | M | D | "Date mismatch: make sure your device's date and time settings are correct." | The guide documents a maximum five-minute clock deviation for authentication. |
| P05.006 | M | D | Windows | Windows time synchronization uses the OS time settings, not an application credential reset. |
| P05.007 | M | D | macOS | macOS has a system time-sync facility that can also check status. |
| P05.008 | M | D | Linux | Linux uses a time synchronization service; checking its running state is distinct from a successful login. |
| P05.009 | M | D | Invalid Scope error when using a PAT | A valid PAT can still fail if the client requests AI access prohibited by a Team policy; this is a governance mismatch, not proof of token corruption. |

<a id="p06"></a>
## P06 · In-app Issues

[Source](https://docs.caido.io/app/troubleshooting/in_app) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | M | D | Proxying Doesn't Work | Network and transformation rules are candidate causes of absent traffic before blaming the upstream service. |
| P06.002 | M | D | Match &amp; Replace Rule Not Working | Raw and pretty spacing may differ; matching the formatted view can explain a failed rule. |
| P06.003 | M | D | Missing responses to generated requests | Unexpected I/O errors may produce missing responses; retry policy affects counts and is not evidence the original attempt succeeded. |
| P06.004 | M | D | Can't Preview Responses | The guide implicates running as root in rendering failures; the native response can exist even if preview fails. |
| P06.005 | M | D | Looping Requests | Loops involving application-service calls may indicate routing/VPN/upstream configuration rather than user traffic. |
| P06.006 | M | D | Unable to Access Individual/Team Tier Subscription Features | A stale cached subscription state may withhold paid capabilities until reauthentication. |
| P06.007 | M | D | "You don't have the required permissions for this action." | Installation limits can yield a permissions error; the message does not uniquely indicate an identity failure. |
| P06.008 | M | D | The GraphQL Playground Doesn't Work | Unauthenticated requests can prevent Playground operations even when the schema page is reachable. |
| P06.009 | M | D | A Section of the User Interface is Missing | A collapsed or resized pane can hide a feature without removing it or its data. |
| P06.010 | M | D | Shell Node Timeouts | Slow shell initialization or a hanging shell profile can consume the node timeout before the intended work runs. |

<a id="p07"></a>
## P07 · Common Issues

[Source](https://docs.caido.io/app/troubleshooting/common_issue) · 2 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Caido is running slow | The guide names the Leakz plugin as a frequent cause, not a general explanation for all slowness. |
| P07.002 | M | D | Dashboard Pricing page isn't loading | Unavailable pricing may be a service-region policy issue rather than a frontend outage. |

<a id="p08"></a>
## P08 · Enabling Debug Mode

[Source](https://docs.caido.io/app/troubleshooting/debugging) · 3 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Enabling Debug Mode | Debug mode changes the level of information recorded in log files. |
| P08.002 | M | D | Caido CLI | The CLI chooses debug logging at startup. |
| P08.003 | M | D | Desktop Application | Desktop stores debug logging in advanced instance settings; the guide calls debug information necessary for a bug report. |

<a id="p09"></a>
## P09 · Submitting a Report

[Source](https://docs.caido.io/app/troubleshooting/report_bug) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Submitting a Report | The support path begins with an existing-issue check and private contact options, not public release of a full project. |
| P09.002 | M | D | Setup Information | A report should identify OS/version, client, Caido version and both logs covering the incident. |
| P09.003 | M | D | Illustrative report panel | The example reports concrete OS, OS version, desktop client and application version rather than just naming the product. |
| P09.004 | C | D | Log Files | Frontend and backend logs may be sensitive; use a verified private recipient and debug mode. |
| P09.005 | P | D | Backend Logs | Backend logs belong to the instance’s logs directory, whose root varies by OS. |
| P09.006 | P | D | Frontend Logs | Frontend console export or an activity recording captures a different component; one file is not a substitute for the other. |
| P09.007 | M | D | Steps to Reproduce | Support asks for the sequence leading up to failure so a reader can reproduce the application problem, not just an error screenshot. |
| P09.008 | M | D | Illustrative report panel | The example distinguishes the operator action, the resulting application state and the observed failure; no reproduction was attempted. |
| P09.009 | M | D | Submit a Github Issue | A public issue template is distinct from private diagnostic exchange; the guide requires redaction before submission. |

