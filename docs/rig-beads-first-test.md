# rig — first Beads runtime test

**Result: the small persistence test passed, with two confirmed native limitations.** Beads can store the tested dual-graph model, preserve task-specific checkpoints, reject the tested invalid writes, and restore the fixture from a native backup. The rig still needs controlled retry handling and task-scoped graph retrieval around the native commands.

**Recorded outcome:** 8 passed checks, 0 failed checks, 2 observed limitations, and 4 explicitly untested integration areas. Seven passes concern native Beads behavior; one concerns a small prototype adapter. The runner executed 81 commands.

## 1. Where and when this actually ran

| Item | Observed value |
|---|---|
| Date and time | 2 December 2026, 13:57:51–13:58:33 IST |
| Runner duration | 41.6 seconds; excludes research, installation and evidence collection |
| Machine | Existing Hostinger VPS, Kali Linux, x86_64 |
| Execution user | `me`, UID 1001 |
| Test and primary database owner | `me` |
| Beads | Official Linux amd64 release 1.3.4 |
| Release commit | `7ef2fd05eb0cd3bdbde051f93cfc14ccf270cdde` |
| Backing mode | Embedded Dolt, confirmed in all four test workspaces |
| Standalone Dolt already installed | 2.7.8; identified separately, not used as the test's SQL server |
| Pi already installed | 1.7.0; version identified, integration not exercised |
| Test root | `/home/me/rig/tests/beads-first-20261202` |
| Execution directory | `/home/me/rig/tests/beads-first-20261202/run-01` |
| Binary | `/home/me/rig/tests/beads-first-20261202/bin/bd` |

The downloaded archive matched the official release asset SHA-256:

```text
175c26904bde3ff9168d2282ff6b56f17b17f60c22fa5acb3dacc9fb3465303a
```

The extracted binary reported the pinned release commit. Its SHA-256 was:

```text
9185e9798ba044b288e781f7d57f28a48f558654e94572473e49991826e69930
```

The test used four disposable workspaces for the primary fixture, raw replay characterization, serial adapter demonstration and restore destination. These are test copies, not a proposal for four production databases. Each command used an explicit `BEADS_DIR`; initialization skipped agent-file and Git-hook setup. Each workspace had its own fresh local Git repository. The test performed no production graph migration.

Evidence: `bootstrap-result.json`, `run-01/runtime-facts.json`, and `run-01/summary.json` in the captured evidence. The official release is [Beads v1.3.4](https://github.com/gastownhall/beads/releases/tag/v1.3.4).

## 2. The fixture

The fixture represented the rig's shared asset graph and two separate exploration tasks. All observations, asset routes and evidence locators were explicitly synthetic. No application vulnerability assessment was performed.

There were **nine base records**:

- Two task roots, with different next actions.
- Two global assets: `/search` and `/account`.
- Two task-local observations.
- Three explicit anchors connecting observations to assets.

The global assets had a native custom `references` relationship. Each anchor had one `anchor-observation` relationship and one `anchor-asset` relationship. Five native `parent-child` relationships recorded task membership. This produced **twelve exact native relationships: five hierarchy links, six anchor links, and one asset link**.

| Anchor | Exploration task | Observation | Global asset |
|---|---|---|---|
| `rigtest-5ak` | A: `rigtest-j26` | A: `rigtest-n7f` | `/search`: `rigtest-2mo` |
| `rigtest-cnb` | A: `rigtest-j26` | A: `rigtest-n7f` | `/account`: `rigtest-27t` |
| `rigtest-ixl` | B: `rigtest-brj` | B: `rigtest-80d` | The same `/account`: `rigtest-27t` |

This exercises both directions of the M:N requirement: one observation relates to two assets, and one canonical asset is shared by observations from two tasks. Assets were not made children of a particular task.

Task A's saved next action was “Inspect the synthetic reflection context.” Task B's was “Compare the synthetic ownership contexts.” Both also stored a method revision and checkpoint sequence. Those fields were compared after reopening the embedded store.

Evidence: `design/fixture.json`; commands 8–18 in `run-01/results.json`.

## 3. Results

| Check | Result | Runtime evidence and meaning |
|---|---|---|
| Native graph creation | **Pass** | Nine records and all twelve expected relationships were created and read back with the expected native IDs, types and metadata. |
| Task-scoped queries and shared anchors | **Pass** | Task A returned four task-local records; task B returned three. Those sets were disjoint. Both reached exactly the same shared asset ID through their anchors. |
| Evidence-reference storage | **Pass, storage only** | Two synthetic Caido locators retained provider, instance, project and native request ID. No HTTP request/response body fields were included. |
| Fresh-process persistence | **Pass** | Independent `bd` processes returned the same records, metadata and typed relationships, including each task's different next action. |
| Native metadata rejection | **Pass** | A wrong field type and a missing required field produced the expected schema errors. Neither attempt changed the record/relationship snapshots. |
| Native graph traversal and export | **Limitation confirmed** | A graph walk from task A reached all nine records, including task B. DOT emitted only five hierarchy links and omitted the seven custom relationships. |
| Transaction rollback | **Pass** | A stored-state parent/blocking-path violation was rejected; all eleven pre-attempt records and thirteen pre-attempt relationships remained unchanged. |
| Native retry behavior | **Limitation confirmed** | Replaying automatic-ID creation produced eighteen records. Replaying explicit IDs was rejected without changing state. |
| Prototype serial retry handling | **Pass, adapter only** | The small serial adapter created once, reused the same IDs on an identical retry, and rejected a changed title under the same operation identity. |
| Native backup and restore | **Pass, bounded recovery check** | All eleven records and thirteen relationships matched after restore. Two returned history snapshots for one sampled observation matched. Source and restored `main` HEAD matched. |

The four nonzero command exits were intentional rejection probes. Each had its expected native error reason; no timeout or unrelated command error was counted as successful rejection.

The evidence was also reviewed independently from the runner's summary. Canonical record/relationship comparisons were recomputed from the recorded command outputs for reopening, metadata rejection, rollback, explicit-ID collision and restore.

## 4. What the graph result establishes

The tested dual-graph structure fits in native Beads records, metadata and typed relationships. The twelve relationships remained available through native dependency reads and JSON output. A separate Graphiti deployment is not justified by this fixture's storage or traversal needs.

However, **a generic graph walk is not a task-scoped view**. The shared `/account` asset legitimately connects both tasks. Starting from task A and following all relationships therefore reaches task B. The observed output contained all nine base records.

For task recovery, the rig must start with explicit task membership. The tested filters were:

```text
bd list --all --limit 0 --metadata-field rig_task_id=<task-id> --json
bd query "metadata.rig_task_id=<task-id>" --all --limit 0 --json
```

An adapter can then expand that task's anchors to the required shared assets. The test proved the native filters returned the expected task-local sets; it did not implement a production graph renderer or an access-control boundary.

The DOT output has a separate limitation: it showed five hierarchy links although all twelve relationships were stored. The six anchor links and one asset `references` link were absent. The native DOT view therefore cannot serve as the authoritative rig whiteboard for this model. Any future diagram should be generated from a scoped record set plus the native typed-edge reader.

Evidence: commands 13–15 and 27–29; captured `native-task-a.dot`.

## 5. What the retry result establishes

The raw replay workspace received the same nine-node graph plan twice with automatically generated IDs. Both commands succeeded. The final store contained **eighteen records**, with each application operation key appearing twice.

The field named `rig_idempotency_key` is ordinary application metadata. Giving it that name does not create a uniqueness constraint or turn native graph creation into an idempotent operation.

Explicit IDs provided a different behavior: the repeated create was refused because those IDs already existed. Existing state was unchanged. This is useful collision protection, but the caller still needs to distinguish an already completed operation from a conflicting payload.

The separate prototype demonstrated a minimal serial approach:

1. Look up the stable operation keys.
2. If all are absent, create the graph.
3. If each resolves to exactly one record, compare the expected payload and topology.
4. Return the existing IDs when they match.
5. Refuse a changed payload or partial/duplicate operation identity.

The tested identical retry reused IDs and performed no second create. A changed title was rejected, leaving the fixture unchanged. This is a limited test helper, not a deployed Pi integration or a production concurrency solution. The comparison and conflict policy would need to cover the complete supported write contract before adoption.

Evidence: commands 36–48 and 49–64; `serial_ensure()` in the test runner.

## 6. Invalid writes and recovery

The schema test configured two required top-level string fields: `rig_schema_version` and `rig_scope_id`. Native `create --graph` rejected a numeric schema version and a missing scope ID. The before/after snapshots were identical. This validates that particular creation route and schema; it does not establish validation for every update route, per-record-type schemas, uniqueness or cross-record reference rules.

The rollback probe was stronger than a syntactically invalid input. Two valid setup records and a blocking edge were first stored. A subsequent graph creation tried to introduce a child that would create an invalid parent-to-descendant blocking path. The command returned the expected path error. The prospective child and its relationships were absent afterward, and the pre-attempt eleven-record/thirteen-link snapshot was preserved.

The two valid rollback setup records were retained as test evidence. That is why the final backup contained eleven records and thirteen relationships rather than the original nine and twelve.

Native recovery used `bd backup init`, `bd backup sync` and `bd backup restore` into a separately initialized disposable workspace. The restored record fields, metadata, labels and typed relationships matched the source snapshot. The source and restored `main` commit were both:

```text
dqcjhaucdaaj9u9i00ajq5d58n2h3h3e
```

**History coverage is deliberately narrow.** The test compared two returned commit snapshots for observation `rigtest-n7f`. Their visible issue fields were identical across those entries, and the history response omitted metadata. The test does not prove historical evidence-metadata reconstruction, changed-evidence review behavior, recovery of every issue's history, extra branches, an event journal or uncommitted changes. Local validation YAML was supplied separately in the restore workspace; database backup was not claimed to recover that file.

Evidence: commands 19–26, 30–40 and 65–81.

## 7. Explicitly untested

| Area | Why it remains untested |
|---|---|
| Live Caido evidence resolution | The two locators were synthetic. Preserving a scoped reference and a `row.id.eq` lookup hint does not establish API authentication, retrieval or retention behavior. |
| Pi session recovery | The test reopened Beads through fresh CLI processes. It did not stop/restart a Pi agent, compact a session or verify that an agent resumed the correct action. |
| Concurrent replay safety | The demonstration used one serial writer. It did not race writers or interrupt a write at an ambiguous commit boundary. |
| Revision-bound review enforcement | No reviewed evidence revision was changed and re-evaluated. No stale-review gate was implemented or exercised. |

The run also did not assess XSS detection, any other vulnerability class, JXScout orchestration, a VPS reboot, power-loss recovery or production-scale performance. The 41.6-second runner duration describes this small run only.

Initialization printed a local-storage notice because no Dolt remote was configured, and the first initialization printed the default anonymous-command-metrics notice. No other stderr warnings appeared. Network capture was outside this test, so the result does not assert an absence of outbound traffic.

## 8. Decision and the next single increment

**Use Beads with its embedded Dolt backend as the candidate state foundation for the next rig increment.** This run supports its ability to represent and persist the small dual-graph model. It does not support the broader claim that Beads alone already supplies every rig behavior.

The first implementation priority is **a controlled, idempotent writer around the native Beads commands**. Start with the same single-writer constraint used here. Define operation identity, payload comparison and partial/conflicting-state handling, then connect that one writer to the existing pilot. The duplicate-on-retry result makes this a concrete requirement before unattended agent retries.

Use the already verified native task metadata filters for reads. Keep Caido as the owner of HTTP bytes and retain properly scoped native evidence references. A separate graph database, another ledger, a scheduler or additional vulnerability methods are not required to address the gaps found in this test.

No production migration or installation of a Pi adapter was performed by this test. The demonstrated adapter remains inside the test runner.

## 9. Evidence and reproduction

The downloadable evidence bundle contains:

- `rig-beads-first-test-report.md` — this assessment.
- `vps-evidence/run-01/summary.json` — outcomes, IDs, versions and workspace modes.
- `vps-evidence/run-01/results.json` — all 81 command arguments, stdout, stderr, exit codes and timing.
- `vps-evidence/run-01/runtime-facts.json` — execution user, ownership and installed versions.
- `vps-evidence/bootstrap-result.json` — official download URL, archive hash and reported binary commit.
- `vps-evidence/logs/run-01.log` and `vps-evidence/run-01/native-task-a.dot`.
- `design/` — the exact runner, fixtures, validation schema and protocol.
- `bootstrap_vps.py` — the recorded isolated binary-acquisition script.
- `SHA256SUMS.txt` — checksums for the delivered files.

On the VPS, raw results and database workspaces remain below `/home/me/rig/tests/beads-first-20261202/run-01`. The native backup remains at `run-01/native-backup`; it is not included in the downloadable text evidence bundle. Full command outputs and fixtures are included so the reported checks can be inspected and reproduced without presenting an issue export as a database backup.

The executed runner's SHA-256 was:

```text
3909fa97db70679a7235d2282cedb96961e6b17413d276d26b076a3027d457fc
```

The authoritative runner checksum is also in `runtime-facts.json` and `SHA256SUMS.txt`; those should be checked before reproduction.

To rerun using the installed test binary, choose a fresh execution directory. The runner refuses a directory containing prior results or workspaces:

```bash
python3 /home/me/rig/tests/beads-first-20261202/design/run_test.py \
  --root "$(mktemp -d /home/me/rig/tests/beads-recheck-XXXXXX)" \
  --bd /home/me/rig/tests/beads-first-20261202/bin/bd
```

This reruns the isolated synthetic pilot. It does not start a target scan or a Pi session.

### Primary implementation references

- [Official release and known issues](https://github.com/gastownhall/beads/releases/tag/v1.3.4)
- [Pinned graph creation implementation](https://github.com/gastownhall/beads/blob/7ef2fd05eb0cd3bdbde051f93cfc14ccf270cdde/cmd/bd/graph_apply.go)
- [Pinned graph transaction regression tests](https://github.com/gastownhall/beads/blob/7ef2fd05eb0cd3bdbde051f93cfc14ccf270cdde/cmd/bd/graph_apply_execution_test.go)
- [Pinned graph traversal](https://github.com/gastownhall/beads/blob/7ef2fd05eb0cd3bdbde051f93cfc14ccf270cdde/cmd/bd/graph.go)
- [Pinned restore implementation](https://github.com/gastownhall/beads/blob/7ef2fd05eb0cd3bdbde051f93cfc14ccf270cdde/cmd/bd/backup_restore.go)

Source review selected the tests. The pass/fail conclusions above are based on the captured VPS executions.
