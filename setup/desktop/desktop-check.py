#!/usr/bin/env python3
"""Bounded Selkies 2.2.1 stream check over its existing private Unix socket.

Run as the desktop user with the bundle's Python (aiohttp is a runtime dependency).
This viewer asks for video at the current geometry. It sends no SETTINGS, input,
clipboard request, resize, encoder change, or target request. Starting a viewer
can start the server's capture; closing it uses normal connection cleanup.

Success means encoded full-frame video packets arrived with valid dimensions;
it does not prove browser decoding, rendered pixels, or the SSH tunnel.

Protocol reviewed at selkies-project/selkies commit
d6b9351421bd503ffa89bdee78e2bce758b1ffe5, specifically:
  tests/e2e/test_ws_unix_socket.py
  src/selkies/websockets_mode.py (viewer START_VIDEO, _ensure_viewer_capture)
  addons/selkies-web-core/selkies-ws-core.js (0x04 header)
"""

import argparse
import asyncio
import json
import stat
import struct
import sys
import time
from pathlib import Path

try:
    import aiohttp
except ImportError:
    print(json.dumps({"ok": False, "error": "Use Selkies' Python with aiohttp installed."}))
    sys.exit(1)


FULL_FRAME_ENCODERS = {"h264enc", "h265enc", "vp8enc", "vp9enc", "av1enc"}
CODECS = {1: "h264", 2: "vp8", 3: "vp9", 4: "av1", 5: "h265"}
REQUIRED_FRAMES = 3


async def probe(socket_path, result):
    """All HTTP and WebSocket traffic uses AF_UNIX; localhost is just Host."""
    if not stat.S_ISSOCK(Path(socket_path).stat().st_mode):
        raise RuntimeError("The supplied path is not a Unix socket")

    connector = aiohttp.UnixConnector(path=socket_path)
    async with aiohttp.ClientSession(
        connector=connector,
        trust_env=False,
        timeout=aiohttp.ClientTimeout(total=5),
    ) as client:
        async with client.get("http://localhost/api/status", allow_redirects=False) as response:
            result["status_http"] = response.status
            if response.status != 200:
                raise RuntimeError("Selkies /api/status did not return HTTP 200")
            status = await response.json()
            result["mode"] = status.get("current_mode")
            if result["mode"] != "websockets":
                raise RuntimeError("Selkies is not in websockets mode")

        async with client.ws_connect(
            "http://localhost/api/websockets?role=viewer",
            timeout=aiohttp.ClientWSTimeout(ws_close=1),
            max_msg_size=16 * 1024 * 1024,
            autoping=True,
        ) as ws:
            opening = await ws.receive()
            if opening.type != aiohttp.WSMsgType.TEXT or opening.data != "MODE websockets":
                raise RuntimeError("Expected MODE websockets as the initial WebSocket message")
            result["handshake"] = opening.data
            await ws.send_str("START_VIDEO")

            frame_ids = set()
            dimensions = None
            async for message in ws:
                if message.type == aiohttp.WSMsgType.ERROR:
                    raise RuntimeError("WebSocket receive error")
                if message.type == aiohttp.WSMsgType.TEXT:
                    if message.data.startswith("KILL "):
                        raise RuntimeError("Selkies refused the viewer connection")
                    if message.data.startswith("{"):
                        payload = json.loads(message.data)
                        if payload.get("type") == "server_settings":
                            encoder = payload.get("settings", {}).get("encoder", {})
                            result["encoder"] = encoder.get("value") if isinstance(encoder, dict) else encoder
                            if result["encoder"] not in FULL_FRAME_ENCODERS:
                                raise RuntimeError("This check requires a full-frame video encoder; it changes no settings")
                    continue
                if message.type != aiohttp.WSMsgType.BINARY:
                    continue
                data = message.data
                if not data or data[0] != 0x04:
                    continue
                if len(data) <= 12:
                    raise RuntimeError("Received a video header without encoded payload")
                frame_id, y, width, height, _reference = struct.unpack_from("!5H", data, 2)
                if y != 0 or not (0 < width <= 16384 and 0 < height <= 16384):
                    raise RuntimeError("Unexpected full-frame geometry in the video wire header")
                if dimensions is not None and dimensions != (width, height):
                    raise RuntimeError("Display dimensions changed during the check")
                dimensions = (width, height)
                result["dimensions"] = {"width": width, "height": height, "source": "video_wire_header"}
                result["wire_codec"] = CODECS.get(data[1] >> 4, "h264")
                result["video_packets"] += 1
                result["encoded_payload_bytes"] += len(data) - 12
                result["key_packets"] += int((data[1] & 0x0F) == 1)
                frame_ids.add(frame_id)
                result["distinct_frame_ids"] = len(frame_ids)
                if (len(frame_ids) >= REQUIRED_FRAMES and result["key_packets"] > 0
                        and result.get("encoder") in FULL_FRAME_ENCODERS):
                    result["ok"] = True
                    return
            raise RuntimeError("WebSocket closed before sufficient video arrived")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--socket", default="/run/rig-desktop/selkies.sock")
    parser.add_argument("--timeout", type=float, default=15.0)
    args = parser.parse_args()
    if not 1 <= args.timeout <= 30:
        parser.error("--timeout must be between 1 and 30 seconds")
    result = {
        "ok": False, "socket": args.socket, "role": "viewer",
        "video_packets": 0, "distinct_frame_ids": 0, "key_packets": 0,
        "encoded_payload_bytes": 0, "browser_decoding_tested": False,
    }
    started = time.monotonic()
    try:
        asyncio.run(asyncio.wait_for(probe(args.socket, result), timeout=args.timeout))
    except asyncio.TimeoutError:
        result["ok"] = False
        result["error"] = "Timed out before three distinct video frame IDs, a key packet, and valid display dimensions arrived"
    except Exception as error:
        result["ok"] = False
        result["error"] = f"{type(error).__name__}: {error}"
    result["elapsed_seconds"] = round(time.monotonic() - started, 3)
    print(json.dumps(result, sort_keys=True))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
