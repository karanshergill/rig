#!/usr/bin/env python3
"""Exercise the installed Pi onboarding extension without a model request."""
import argparse
import json
import os
import pathlib
import selectors
import subprocess
import time

parser = argparse.ArgumentParser()
parser.add_argument('--expect-auth', action='store_true')
args = parser.parse_args()
root = pathlib.Path('/home/me/rig')
report = {'mode': 'installed-pi-rpc', 'model_request': False, 'checks': []}
process = subprocess.Popen(
    ['/home/me/.local/bin/pi', '--offline', '-ne', '-e',
     str(root / 'onboarding/rig-onboarding.ts'), '--tools', 'rig_engagement',
     '--mode', 'rpc', '--no-session'],
    cwd=root, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
    stderr=subprocess.PIPE, bufsize=0,
)
selector = selectors.DefaultSelector()
selector.register(process.stdout, selectors.EVENT_READ)
sequence = 0
pending_output = b''

def check(name, condition):
    report['checks'].append({'name': name, 'passed': bool(condition)})
    if not condition:
        raise AssertionError(name)

def request(kind, **values):
    global sequence, pending_output
    sequence += 1
    identity = f'rig-check-{sequence}'
    process.stdin.write((json.dumps({'id': identity, 'type': kind, **values}) + '\n').encode())
    process.stdin.flush()
    deadline = time.monotonic() + 58
    while time.monotonic() < deadline:
        if b'\n' not in pending_output:
            if not selector.select(timeout=0.5):
                if process.poll() is not None:
                    raise RuntimeError('Pi exited before its RPC response')
                continue
            chunk = os.read(process.stdout.fileno(), 65536)
            if not chunk:
                raise RuntimeError('Pi closed RPC output unexpectedly')
            pending_output += chunk
            if b'\n' not in pending_output:
                continue
        line, pending_output = pending_output.split(b'\n', 1)
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        if event.get('type') == 'response' and event.get('id') == identity:
            if not event.get('success'):
                raise RuntimeError(f'Pi rejected RPC operation {kind}')
            return event.get('data', {})
    raise TimeoutError(f'Pi RPC operation {kind} timed out')

def command(text):
    response = request('prompt', message=text)
    check(f'{text}: handled without model', response.get('disposition') == 'handled')
    messages = request('get_messages').get('messages', [])
    custom = [m for m in messages if m.get('customType') == 'rig-onboarding']
    check(f'{text}: durable onboarding response', bool(custom))
    return custom[-1]['details']

try:
    commands = request('get_commands').get('commands', [])
    check('native /rig command registered', any(c.get('name') == 'rig' for c in commands))
    command('/rig help')
    first = command('/rig start clever')
    metadata_path = root / 'workspaces/clever/engagement.json'
    first_metadata = json.loads(metadata_path.read_text())
    expected = 'needs_auth' if args.expect_auth else 'awaiting_scope'
    check('prepare reaches expected onboarding pause', first['state'] == expected)
    check('workspace exists and belongs to me', metadata_path.stat().st_uid == os.getuid())
    second = command('/rig start clever')
    second_metadata = json.loads(metadata_path.read_text())
    check('repeat preserves workspace creation identity', first_metadata['createdAt'] == second_metadata['createdAt'])
    check('repeat preserves native Caido bindings', first_metadata['caido'] == second_metadata['caido'])
    check('repeat reaches same pause', second['state'] == expected)
    current = command('/rig status')
    check('active engagement resolves to clever', current['engagement'] == 'clever')
    readback = command('Scope ready')
    if args.expect_auth:
        check('Scope ready respects missing API login', readback['state'] == 'needs_auth')
    else:
        check('Scope ready reads a live native scope', isinstance(readback.get('scope', {}).get('allowlist'), list))
    saved = json.loads(metadata_path.read_text())
    check('metadata stores references without host lists', 'allowlist' not in json.dumps(saved) and 'denylist' not in json.dumps(saved))
    state = request('get_state')
    check('Pi is paused after onboarding', state.get('isStreaming') is False and state.get('pendingMessageCount') == 0)
    report['outcome'] = 'passed'
    report['onboarding_state'] = readback['state']
    report['workspace'] = str(metadata_path.parent)
    report['caido'] = saved['caido']
except Exception as error:
    report['outcome'] = 'failed'
    report['error'] = {'type': type(error).__name__, 'message': str(error)}
finally:
    try:
        process.stdin.close()
        process.wait(timeout=5)
    except (BrokenPipeError, subprocess.TimeoutExpired):
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
    selector.close()
    report['pi_exit_code'] = process.returncode
    output = root / 'state/onboarding-pi-check.json'
    output.write_text(json.dumps(report, indent=2) + '\n')
    output.chmod(0o600)
    print(json.dumps(report, separators=(',', ':')))

raise SystemExit(0 if report.get('outcome') == 'passed' else 1)
