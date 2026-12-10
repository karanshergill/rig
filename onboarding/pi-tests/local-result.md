# Local extension boundary test

Executed on 2026-12-02 with Node.js v24.22.3 in the preparation workspace.

```sh
node --experimental-vm-modules pi/tests/extension.test.mjs
```

Result: **PASS** (exit code 0).

The test loads the actual extension after stripping TypeScript types and stubs only Pi's host imports and API. It checks no factory IO, exact helper argument dispatch, durable messages without a new model turn, user-originated scope readback, rejection of invalid engagement names, and omission of raw or unexpected secret-bearing fields from failure output.

This does not validate Pi's installed imports, native runtime lifecycle, Caido authentication, or live Caido operations. Those require the separate VPS checks. No provider or target requests were made by this local test. Node emits expected experimental-feature warnings for its TypeScript stripping and VM module APIs.
