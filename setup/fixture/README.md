# rig local capture fixture

This temporary fixture checks the browser, Caido and JXScout ingestion path. It is a static page with one benign JavaScript file. It contains no vulnerability, remote URL, upload handler or filesystem-serving route.

Run as `me` on the VPS:

```sh
python3 /home/me/rig/setup/fixture/capture-fixture.py --duration 300
```

It binds only `127.0.0.1:18080`. Omitting `--duration` runs until `Ctrl+C` or `SIGTERM`; an explicit duration must be between 60 and 600 seconds. Bind failure leaves any existing listener untouched.

Open this URL through the configured investigation browser:

```text
http://127.0.0.1:18080/__rig_capture_20261202__/
```

## Expected observations

| Observation | Expected result |
|---|---|
| HTML request | `GET /__rig_capture_20261202__/`, status `200`, `text/html` |
| JavaScript request | `GET /__rig_capture_20261202__/canary.js`, status `200`, `application/javascript` |
| Page text | `RIG_CAPTURE_20261202_HTML` and, after the script runs, `RIG_CAPTURE_20261202_OK` |
| Caido | The two native exchanges appear in the intended `rig` project; record their actual IDs with the instance and project identity |
| JXScout | Its native corpus contains the HTML/JavaScript markers after ingestion and relevant processing finish; record the actual native paths/identities |
| Cache policy | Every fixture response has `Cache-Control: no-store` |

Requests for a favicon, source map or any other unlisted path return a fixed `404`. Mutation methods return a fixed `405`; no request body is saved or processed. Request logs contain only the method, path without a query string, and status, as JSON lines on stdout. The single startup message goes to stderr. Each connection has a three-second socket timeout and closes after its response.

Use the exact loopback fixture scope in Caido and JXScout. The Caido plugin's **Filter in scope** option must be paired with the corresponding native Caido scope. Successful loading alone does not prove that either tool retained the exchange. Verify both native stores separately. This is an HTTP integration check; it does not establish HTTPS certificate trust, arbitrary JXScout discovery traffic capture, agent behavior or a vulnerability finding.

Stop the fixture after the check. No target-specific scope or methodology is added by this fixture.
