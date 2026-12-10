# rig — integration record bundle

This bundle records the **2 December 2026** native capture integration on the existing Hostinger VPS. The authoritative runtime workspace is `/home/me/rig`, owned by `me`.

Start with `README.md` and `docs/rig-capture-baseline.md`. The setup and desktop guides describe the current service and access configuration. The source-review documents preserve their coverage limits and separate the original research from the updated operational state.

## Contents

- Current setup, desktop and capture guides.
- The source review, architecture decisions and legacy scaffold review.
- Current integration and capture receipts, including native Caido request references and JXScout corpus metadata.
- Historical installation receipts, explicitly identified as snapshots; `state/integration-checkpoint.json` supersedes their former pending states.
- Reviewed integration scripts, the fixed local fixture and current service/launcher configuration copies.
- `state/documentation-manifest.json`, containing the hashes verified against the synchronized VPS files.

The bundle contains no licensed JXScout executable, license value, password, authentication token, browser profile, Caido database or duplicate HTTP response archive. The static fixture source is included as reproducible test code; actual HTTP evidence remains in Caido.

## How to use the records

The installation scripts are **host-specific records**, with guards tied to this account, layout and prior file hashes. They are not a universal fresh-host installer and should not be blindly rerun. Normal work uses the installed commands as `me`; root is reserved for system/service administration.

The service files under `config/systemd` describe the deployed configuration. Source copies under `setup` explain how it was established. `rig-chromium.service` is active for the verified session but disabled at boot; this bundle makes no reboot-readiness claim for the browser/MCP sequence.

The fixture is stopped. Caido's retained request IDs **2** and **3** and the native JXScout corpus file are the evidence for the completed check. Preserve their instance/project context. The native Caido project UUID and external API authentication remain pending for the programmatic evidence reader.

The next custom increment remains the small Dolt controlled writer and dual-graph state with M:N anchors and native evidence references. No additional vulnerability class was implemented in this integration step.
