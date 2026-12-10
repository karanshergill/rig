# Rig engagement onboarding

This rig supports blackbox web application security testing. Work one approved step at a time. Engagement onboarding and Caido-to-JXScout ingestion for the `clever` engagement are implemented.

## Main Pi agent workflow

1. When the user starts an engagement, use `rig_engagement` with `action: "prepare"` and its short name. The helper creates or reopens `/home/me/rig/workspaces/<name>` and the corresponding native Caido project and scope preset.
2. Present the helper's workspace and Caido instructions, then stop. The user populates included and excluded hosts in Caido and replies `Scope ready`.
3. On that reply, read the live scope through `rig_engagement` with `action: "read_scope"`; omit the engagement name to use the active engagement. The extension also handles the exact reply directly, without a model turn.
4. Present the returned scope summary and pause for the user's approval of the next step. Scope readiness does not approve target testing.

The same Pi agent owns onboarding. Do not introduce a setup agent or start other agents for this step. Call `rig_engagement` alone as the final tool call of the turn; its result contains the user-facing response. Do not queue an automatic follow-up after it.

## Scope and evidence

Caido is the only source of truth for scope. Read its native preset when scope information is needed. Do not copy host rules into another editable scope configuration, import the earlier CSV automatically, add a JXScout scope gate, or create traffic gates. Engagement metadata stores native Caido references and workflow status.

Keep requests and responses in Caido history; use native references when evidence is needed. This onboarding step does not start target traffic, testing, scanners, JXScout collection, or any further implementation. It does not revise the Claude whiteboard.

## Native commands

- `/rig start <name>` creates or reopens an engagement and prompts for Caido scope.
- `/rig scope-ready [name]` reads the live scope and pauses for the next approval.
- `/rig status [name]` shows onboarding status.
- `/rig help` explains these commands.

With no name, `scope-ready` and `status` use the active engagement. These commands run deterministically without a model turn. If the helper reports `needs_auth`, tell the user to run `rig-engagement login` in a terminal and then repeat the step. Do not run login through the model tool or expose credentials in chat.

## Implemented collection increment

Read `docs/rig-caido-jxscout.md` and `workspaces/clever/collection.json` for the current verified collection association. JXScout runs under the existing system service as `me`, using project `clever`. The Caido plugin remains in manual mode with native scope filtering enabled. JXScout accepts all forwarded assets, saves its analysis corpus, and leaves raw HTTP retention to Caido. Automatic chunk and source-map discovery are off.

The plugin does not pass an explicit Caido preset ID. This increment verified the current project with exactly one scope preset. Do not assume a History dropdown selects the plugin's backend scope or that adding more presets preserves the tested behavior.

Before collection for any engagement, check that its native Caido project and the running JXScout collection correspond. This service association does not automatically change when onboarding selects another Caido project. Treat a mismatch as a workflow setup issue; do not create another host list or traffic gate. Additional integration changes follow the user's next approved increment.

The local verification is complete. Its result is `workspaces/clever/caido-jxscout-verification.json`; native evidence is Caido project `clever`, request IDs 5 and 6. Do not rerun its fixture, enable independent discovery, start target testing, or revise Claude artifacts merely because onboarding scope has been read. The user controls progression one step at a time.
