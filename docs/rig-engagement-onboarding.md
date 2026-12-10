# Rig engagement onboarding — first increment

The main Pi agent owns engagement onboarding. The user owns scope editing in Caido. This increment prepares an engagement, asks the user to populate its native Caido scope, reads that scope back when the user says it is ready, and pauses for the next approved step.

## Start the main agent

Run as `me` on the VPS:

```sh
/home/me/rig/bin/rig
```

The launcher starts the existing Pi installation in `/home/me/rig`, where its project configuration and instructions are loaded.

In Pi, use:

```text
/rig start clever
```

The agent also has the `rig_engagement` tool for natural-language onboarding requests. The slash command provides a direct, deterministic way to run the same operation.

The command creates or reopens `/home/me/rig/workspaces/clever`, resolves the corresponding saved Caido project, selects it, and creates an empty native scope preset if one does not exist. Existing scopes and project data are preserved.

Step 03 also checks JXScout without sending it traffic. A match means that the running system service owns the expected loopback listener and its project name and working directory match this workspace’s verified `collection.json`. A missing or foreign binding, a different collection, or an unavailable service is not a match. The workspace can still be selected for saved records; the check does not change scope, switch collections, start a review or prove an end-to-end capture. Automatic chunk and source-map discovery is mandatory for every collection; this check does not inspect that setting.

When preparation succeeds, Pi asks you to open **Caido → clever project → Scopes → clever**, enter the included and excluded hosts, save the changes, and reply:

```text
Scope ready
```

The same Pi process handles that reply, reads the bound scope directly from Caido, displays its included and excluded hosts, and stops for the next approved step. An empty include list keeps onboarding waiting for scope. This is workflow status, not a network traffic block.

## Other commands

| Pi command | Purpose |
| --- | --- |
| `/rig status` | Show the current engagement and its saved onboarding state. |
| `/rig status clever` | Show the named engagement. |
| `/rig scope-ready clever` | Explicitly read the named engagement's live scope after saving it in Caido. |
| `/rig help` | Show onboarding command help. |

Reopening an engagement reuses its stored native Caido references. A fresh Pi session must still run `/rig start <engagement>` and confirm that selection’s scope before any enrolled saved reviews may run. If a referenced Caido project or scope is missing, or a name is ambiguous, the helper reports the mismatch rather than silently replacing it.

## Where the information lives

| Information | Location |
| --- | --- |
| Included and excluded hosts | The native Caido scope preset. |
| HTTP request and response history | Caido, within the corresponding project. |
| Workspace identity, native project/scope IDs, onboarding status | `workspaces/<engagement>/engagement.json`. |
| Current engagement name | `state/active-engagement.json`. |
| Pi command and tool | `onboarding/rig-onboarding.ts`. |
| Native Caido client helper | `onboarding/cli.mjs` and its supporting module. |

Workspace metadata does not contain an authoritative copy of the host lists. A scope read returns current Caido values to the conversation; subsequent scope reads query Caido again.

## One-time Caido API login

The Caido browser UI login and the SDK process are separate sessions. If the helper reports that authentication is needed, run:

```sh
/home/me/rig/bin/rig-engagement login
```

Open the verification URL it provides and approve the login in Caido. The official SDK stores its reusable token cache at `/home/me/rig/config/caido-sdk-token.json` with owner-only permissions. Do not paste that file or its tokens into chat. Then repeat `/rig start clever` in Pi.

This VPS uses `http://127.0.0.1:8081` for Caido's API/UI. The separate `127.0.0.1:8080` listener is the HTTP proxy. Onboarding calls the API; it does not send assessment traffic to a target.

## Boundary of this increment

Completion of scope readback is a pause for review. It does not launch a scan, schedule a worker, or approve the next implementation step. The Caido-to-JXScout ingestion increment was subsequently approved and verified for clever; see rig-caido-jxscout.md. The new Claude whiteboard remains a separate step.

## Primary implementation references

- [Caido Client SDK authentication and token caching](https://developer.caido.io/client-sdk/guides/base_setup.html)
- [Caido native project SDK](https://github.com/caido/sdk-js/blob/main/packages/sdk-client/src/sdks/project.ts)
- [Caido native scope SDK](https://github.com/caido/sdk-js/blob/main/packages/sdk-client/src/sdks/scope.ts)
- [Pi 1.7.0 extension API](https://github.com/earendil-works/pi/blob/v1.7.0/packages/coding-agent/docs/extensions.md)

## Verified engagement state

Verified after Caido API authorization on 2 December 2026. The installed Pi runtime passed all 20 live onboarding assertions, and a separate native API read confirmed one matching project and one matching scope. Repeated preparation reused both IDs.

- Workspace: `/home/me/rig/workspaces/clever`, owned by `me`.
- Caido project: `clever`; native ID `a35ff029-15d0-4f6f-a7ca-6416a1f7c60c`.
- Caido scope: `clever`; native ID `1` within that project.
- Saved inclusion entries at the latest readback: 2. Saved exclusion entries: 3.
- Onboarding state: `scope_reviewed`.
- Existing `rig` capture project: preserved.

The user populated and saved the scope, and Pi read it through Scope ready. The subsequent Caido-to-JXScout local ingestion test passed; its separate state is workspaces/clever/collection.json. Onboarding command tests did not call a model or start target assessment traffic. The current readback still requires an explicit Scope ready or /rig scope-ready command after edits; /rig status reads stored state.
