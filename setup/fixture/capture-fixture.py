#!/usr/bin/env python3
"""Serve two fixed, benign assets for the rig's loopback capture check."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import signal
import socket
import sys
import threading
import time
from urllib.parse import urlsplit

HOST = "127.0.0.1"
PORT = 18080
PREFIX = "/__rig_capture_20261202__/"
URL = f"http://{HOST}:{PORT}{PREFIX}"

HTML = b"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>rig capture fixture</title>
  <script defer src="/__rig_capture_20261202__/canary.js"></script>
</head>
<body>
  <h1>rig capture fixture</h1>
  <p>RIG_CAPTURE_20261202_HTML</p>
  <p id="status">Waiting for the fixture script.</p>
</body>
</html>
"""

JAVASCRIPT = b""""use strict";
// A static integration marker, with no network request or vulnerability test.
window.RIG_CAPTURE_FIXTURE = "RIG_CAPTURE_20261202_OK";
document.getElementById("status").textContent = window.RIG_CAPTURE_FIXTURE;
"""

ASSETS = {
    PREFIX: ("text/html; charset=utf-8", HTML),
    PREFIX + "canary.js": ("application/javascript; charset=utf-8", JAVASCRIPT),
}


class FixtureServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 8
    allow_reuse_address = True

    def get_request(self):
        connection, address = super().get_request()
        connection.settimeout(3)
        return connection, address


class FixtureHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"
    server_version = "rig-capture-fixture"
    sys_version = ""

    def log_request(self, code="-", size="-"):
        # Omit query strings, headers, bodies and client-identifying metadata.
        try:
            path = urlsplit(self.path).path[:256]
        except (AttributeError, ValueError):
            path = "[invalid path]"
        print(json.dumps({"method": getattr(self, "command", ""),
                          "path": path, "status": code}), flush=True)

    def log_message(self, format, *args):
        # Suppress the base class's additional diagnostic/request logging.
        pass

    def respond(self, code, content_type, body, *, allow=False):
        self.close_connection = True
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Rig-Fixture", "capture-20261202")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; script-src 'self'; base-uri 'none'; "
                         "form-action 'none'; frame-ancestors 'none'")
        if allow:
            self.send_header("Allow", "GET, HEAD")
        self.end_headers()
        if getattr(self, "command", "") != "HEAD":
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError, socket.timeout):
                pass

    def send_error(self, code, message=None, explain=None):
        # Keep protocol/method errors fixed; never reflect request content.
        self.respond(code, "text/plain; charset=utf-8", b"Request rejected.\n")

    def do_GET(self):
        try:
            path = urlsplit(self.path).path
        except ValueError:
            self.send_error(400)
            return
        asset = ASSETS.get(path)
        if asset is None:
            self.respond(404, "text/plain; charset=utf-8", b"Not found.\n")
            return
        content_type, body = asset
        self.respond(200, content_type, body)

    do_HEAD = do_GET

    def reject_method(self):
        self.respond(405, "text/plain; charset=utf-8",
                     b"Only GET and HEAD are supported.\n", allow=True)

    do_POST = reject_method
    do_PUT = reject_method
    do_PATCH = reject_method
    do_DELETE = reject_method
    do_OPTIONS = reject_method
    do_CONNECT = reject_method
    do_TRACE = reject_method


def duration_seconds(value):
    try:
        number = int(value)
    except ValueError as error:
        raise argparse.ArgumentTypeError("duration must be an integer") from error
    if not 60 <= number <= 600:
        raise argparse.ArgumentTypeError("duration must be from 60 to 600 seconds")
    return number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--duration", type=duration_seconds,
                        help="optional lifetime in seconds, from 60 to 600")
    args = parser.parse_args()
    stop = threading.Event()
    signal.signal(signal.SIGINT, lambda *_: stop.set())
    signal.signal(signal.SIGTERM, lambda *_: stop.set())
    expires = time.monotonic() + args.duration if args.duration else None
    with FixtureServer((HOST, PORT), FixtureHandler) as server:
        server.timeout = 0.25
        print(f"Serving static rig capture fixture at {URL}", file=sys.stderr,
              flush=True)
        while not stop.is_set() and (expires is None or time.monotonic() < expires):
            server.handle_request()


if __name__ == "__main__":
    main()
