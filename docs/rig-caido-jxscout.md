# Rig — Caido to JXScout ingestion

## Completed increment

The `clever` engagement now uses the existing Caido JXScout plugin to send included responses to a native JXScout `clever` collection. Caido is the only editable target scope. This increment verifies ingestion with benign local JavaScript fixtures; it does not start target assessment.

Verified on 3 December 2026 at 00:05 IST (2 December 18:35 UTC).

| Component | Current configuration |
| --- | --- |
| Runtime account | `me`, UID 1001 |
| Engagement workspace | `/home/me/rig/workspaces/clever` |
| Caido project | `clever`, ID `a35ff029-15d0-4f6f-a7ca-6416a1f7c60c` |
| Caido preset | `clever`, project-local ID `1` |
| Caido proxy | `127.0.0.1:8080` |
| Caido API/UI | `127.0.0.1:8081` |
| JXScout | Pro 2.2.2, project `clever`, `127.0.0.1:3334` |
| JXScout corpus directory | `/home/me/rig/workspaces/clever/jxscout` |
| Process owner | Existing system service `rig-jxscout.service`, with `User=me` |
| Caido plugin | Official `jxscout-caido` 0.5.2, manual mode, Filter in scope enabled |

The original `rig` Caido project and `/home/me/rig/data/jxscout` capture collection remain historical evidence. Only the JXScout service's active collection changed.

## How scope is used

Caido captures the proxied request and response. The plugin's response callback calls Caido's native `sdk.requests.inScope(request)` matcher. A rejected response is skipped by the plugin; an accepted response is posted to JXScout's local `/caido-ingest` endpoint.

This filters collection. It is not an outbound traffic block: the excluded fixture was still served and recorded in Caido.

The plugin calls the matcher without an explicit preset ID. The current `clever` project has exactly one preset, and both included and excluded behavior were tested. Selecting a different scope in the History view is not a verified way to control this plugin. Multiple-preset behavior is outside this increment; the saved onboarding scope ID does not pin the unmodified plugin to that preset.

JXScout's native ingestion scope is a constant accept-all configuration: `in_scope: ["*"]`, with no exclusions. It contains no copied Clever rules. Its native `is-in-scope` command returned true for included, excluded, and unrelated example URLs without sending requests. Caido's plugin performs the target classification.

The plugin evaluates native Caido scope on each intercepted response. There is no host-list synchronization job. Pi's explicit `Scope ready` readback and local onboarding status remain separate: the Pi conversation does not receive automatic scope-edit notifications.

## Processing settings

The collection settings are in `/home/me/rig/workspaces/clever/jxscout/.jxscout-pro/settings.jsonc`:

```json
{
  "ingestion": {
    "scope": {
      "in_scope": ["*"],
      "out_of_scope": [],
      "match_full_url": false
    },
    "save_assets_from_in_scope_pages": false
  },
  "http_request_ingestion": { "enabled": false }
}
```

Discovery is set for every collection in `/home/me/.jxscout-pro/shared_project_settings.jsonc`:

```json
{
  "chunk_discoverer": { "enabled": true },
  "sourcemaps": { "enabled": true }
}
```

JXScout still stores the JavaScript analysis corpus and native results. It does not create another raw `.req`/`.res` archive. The plugin transiently passes HTTP bytes to JXScout for ingestion; persistent evidence records use Caido IDs.

Automatic chunk and source-map discovery is **mandatory** for every collection (operator decision, 7 December); no project file may turn it off. JXScout itself requests the chunks and source maps that ingested scripts reference, at most one request per second (its default rate limit). These requests go directly to the referenced host, not through Caido, so Caido's scope does not filter them and Caido keeps no record of them. Scope control for them is deferred. A discovered chunk or reversed source map shows code the application ships, not a request the browser made. The acceptance test below ran on 2 December, with discovery off.

Turning discovery on also applied it to files already saved. Right after the change, JXScout tried to fetch the source map of each of the three fixture scripts saved in `clever` on 2 December, three attempts per file, from their `rig-step2-*.clever.com` hostnames. Those hostnames do not resolve, so every attempt failed at the DNS lookup and no server was contacted (`state/jxscout-discovery-20261207T152527Z.json`).

## Optional RIG feed hook

**Disabled.** The [feed writer](../onboarding/jxscout-feed.mjs) is installed, but JXScout does not call it. Leave it unregistered in shared and per-project settings unless the operator explicitly requests activation. Neither `/rig start` nor `/rig scope-ready` enables it. JXScout continues to save and analyze files, extract words and discover chunks and source maps without the feed.

If enabled, the writer would read a local event and look up its project name and working directory in the workspace’s `collection.json`. Without a matching binding it writes nothing. For a match it appends JSON records to `workspaces/<engagement>/jxscout-feed/feed.jsonl`:

- **Files:** a save, update or formatting event records the path and, when readable, the size and SHA-256 of the file at hook time. A source reconstructed from a map gets its own record pointing back to that map. A URL and JXScout’s source label are not a Caido request ID or proof that the browser fetched the file.
- **Matches:** a batch records its total count and up to 500 matches, with kind and source positions when supplied. Long values are truncated after 300 UTF-16 code units; each retains its full length and SHA-256. The stored text is **not redacted**. Treat the feed as sensitive (new directory `0700`, new file `0600`).
- **Repeated events:** duplicate detection looks only at complete records in the last 64 KiB of the feed. It is not a permanent or concurrency-safe guarantee of one record per event.

The writer does not copy source files or wordlists, fetch URLs, backfill old events, or send anything to Pi or a model. An empty or absent feed therefore says nothing about how many matches JXScout found. The [writer tests](../onboarding/test/jxscout-feed.test.mjs) exercise isolated inputs, not a live subscription.

## Acceptance evidence

Two harmless JavaScript responses were served by a fixture bound only to `127.0.0.1:43577`. A temporary Caido DNS rewrite directed the two exact logical hostnames to that loopback server. No upstream proxy or upstream plugin was enabled. The server observed both connections from `127.0.0.1`.

The original Caido scope was not edited. Its before/after digests match. The temporary DNS rewrite was deleted and the fixture server stopped.

| Check | Included fixture | Excluded fixture |
| --- | --- | --- |
| Logical host | `rig-step2-cdc4de41b1.clever.com` | `assets.clever.com` |
| Caido request ID | `5` | `6` |
| HTTP status | 200 | 200 |
| Native scope `1` query | Present | Absent |
| JXScout saved corpus | Present; response digest matches | Absent |
| Native asset-specific wordlist | Stored words match native extraction | Empty |

To inspect evidence, select Caido project `clever` and use `row.id.eq:5` or `row.id.eq:6`. Remove the History scope filter when inspecting the excluded request. IDs must be interpreted within their project.

The final test observed the excluded corpus for an additional five seconds before passing. Its evidence is `/home/me/rig/workspaces/clever/caido-jxscout-verification.json`. The reproducible, host-specific test source is `/home/me/rig/setup/verify-caido-jxscout.mjs`. Running it creates another local fixture pair and saves new Caido records; it is not an automatic background job.

### Native wordlist observation

The first fixture put its marker in a string; the native wordlist extracted the variable name instead. A second fixture used the marker as an identifier. JXScout's own `extract-words` command returned a shortened token, and the stored wordlist returned the same token. The final check therefore uses native extraction and `wordlist --path-glob` to verify the accepted asset's stored results. It does not assume unchanged identifiers.

For the final fixture, `rigproofincludedcdc4de41b1` yielded `rigproofincldc4de41b1`. Whether this transformation is intended is not established. This is recorded for later tool-quality review, not fixed in this increment. The two earlier assertion failures and their local request IDs remain in the backup directory; no failed result was discarded or represented as a successful run.

### Readback of a case file

`/rig case evidence <engagement> <case-id>` reads the saved JXScout Pro 2.2.2 SQLite index in the Pi terminal. It checks the native project registry against the workspace binding and uses the exact indexed file path, file type, and file ID; it does not search the project by glob. Words are distinct, alphabetical, and at least three characters long (no generated variants). Matches include stored rows marked uninteresting. Positions are JXScout’s native positions in the analyzed file. Rows reflect the index at read time, not necessarily the rules or index contents at the time of capture.

No SQLite transaction is held while the operator reads a page. If the project, file revision or index changes, reopen the view rather than mixing pages. An empty result is not evidence that analysis has completed. Access requires neither the local feed nor a running collector. Values are not copied into a Pi message, case note, receipt or model request.

## Saved state and operation

- `workspaces/clever/engagement.json`: existing onboarding identity and `scope_reviewed` state.
- `workspaces/clever/collection.json`: collection association, status, native references, and evidence location; no target host list.
- `workspaces/clever/caido-jxscout-verification.json`: final acceptance evidence with native Caido IDs and asset references.
- `state/caido-jxscout-installation.json`: service/configuration changes and backup location.
- `state/caido-jxscout-test-run.json`: fixture lifecycle and cleanup status.
- `state/integration-checkpoint.json`: current overall integration status.

Project association currently uses the existing system service's startup arguments. It is not automatic engagement switching. Before collection for another engagement, the active Caido project and running JXScout collection must be associated deliberately. This does not introduce another process supervisor or scope gate.

Root was used only to install the systemd unit and restart the service. Project creation, configuration, SDK calls, and verification ran as `me`; the service runs as `me`.

The next implementation increment and fresh Claude whiteboard remain subject to the user's step-by-step workflow. No Claude artifact was edited in this increment.

## Primary references

- [Exact JXScout plugin 0.5.2 source](https://github.com/francisconeves97/jxscout-caido/blob/0.5.2/packages/backend/src/index.ts)
- [Caido native requests SDK and scope matcher](https://developer.caido.io/plugins/reference/sdks/backend/requests.html)
- [Caido DNS rewrites](https://docs.caido.io/app/guides/dns_rewrites)
- [Caido external request SDK](https://github.com/caido/sdk-js/blob/main/packages/sdk-client/src/sdks/request.ts)
- [JXScout native wordlists](https://docs.v2.jxscout.app/docs/tutorial/wordlists/)

Version-specific settings and command syntax were also verified directly against installed JXScout 2.2.2 help, its project settings schema, and native CLI output.
