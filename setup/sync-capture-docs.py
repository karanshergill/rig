#!/usr/bin/python3
"""Apply the reviewed capture documentation batch with guards and backups."""
import datetime
import gzip
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import stat
import sys

BASE = Path('/home/me/rig')
OLD_MANIFEST = '96d9525e7e8c4b5784e7b38aef04ed5db522b88e6fc79ad93f6928e922fb7cac'
RUNTIME_HASHES = {
    'bin/rig-browser': '979acca0e94236603bbede6e706cf0e2df5c35a06870d9f9e5650a388ed377a0',
    'config/systemd/rig-jxscout.service': '7fbdf83e3cca4c6ac1bf03e21bc9471dd681c1905c9cc2f257acd05feae173c9',
    'data/jxscout/.jxscout-pro/settings.jsonc': '83119795d36e4b6a6a73f1a493b6c498ae8ba7666816599d5b760b8578dec467',
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def target_path(name):
    relative = PurePosixPath(name)
    assert not relative.is_absolute() and '..' not in relative.parts
    path = BASE / relative
    assert path.resolve().is_relative_to(BASE.resolve()) and not path.is_symlink()
    return path


def atomic_write(path, data, mode):
    path.parent.mkdir(mode=0o750, parents=True, exist_ok=True)
    temporary = path.with_name(path.name + '.rig-capture-tmp')
    with temporary.open('xb') as output:
        output.write(data)
        output.flush()
        os.fsync(output.fileno())
    temporary.chmod(mode)
    os.replace(temporary, path)


def main():
    assert os.geteuid() == 1001 and Path.home() == Path('/home/me')
    assert len(sys.argv) == 3, 'Usage: sync-capture-docs.py payload.json.gz expected-sha256'
    os.umask(0o077)
    packed = Path(sys.argv[1]).read_bytes()
    assert sha(packed) == sys.argv[2], 'Payload changed'
    payload = json.loads(gzip.decompress(packed))
    manifest_path = BASE / 'state/documentation-manifest.json'
    manifest_bytes = manifest_path.read_bytes()
    assert sha(manifest_bytes) == OLD_MANIFEST, 'Documentation manifest changed'
    manifest = json.loads(manifest_bytes)
    entries = {row['path']: row for row in manifest['files']}
    for name, row in entries.items():
        path = target_path(name)
        assert path.is_file() and sha(path.read_bytes()) == row['sha256'], 'Tracked file changed: ' + name
    for name, expected in RUNTIME_HASHES.items():
        assert sha(target_path(name).read_bytes()) == expected, 'Runtime changed: ' + name
    changes = []
    seen = set()
    for row in payload['files']:
        name = row['path']
        assert name not in seen
        seen.add(name)
        path = target_path(name)
        data = row['content_utf8'].encode('utf-8')
        assert sha(data) == row['sha256']
        before = path.read_bytes() if path.exists() else None
        if before is not None:
            assert stat.S_ISREG(path.stat().st_mode) and path.stat().st_uid == 1001
            if before != data:
                expected = entries.get(name, {}).get('sha256', row.get('expected_previous_sha256'))
                assert expected is not None and sha(before) == expected, 'Unreviewed existing file: ' + name
        changes.append((name, path, data, before))
    backup = BASE / 'state/docs-before-capture-20261202'
    backup.mkdir(mode=0o700)
    old_manifest = backup / 'documentation-manifest.json'
    old_manifest.write_bytes(manifest_bytes)
    old_manifest.chmod(0o600)
    changed = added = unchanged = 0
    for name, path, data, before in changes:
        if before == data:
            unchanged += 1
        else:
            if before is None:
                added += 1
            else:
                saved = backup / name
                saved.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
                saved.write_bytes(before)
                saved.chmod(0o600)
                changed += 1
            atomic_write(path, data, 0o600 if name.startswith('state/') else 0o640)
        assert sha(path.read_bytes()) == sha(data)
        entries[name] = {'path': name, 'sha256': sha(data), 'bytes': len(data)}
    result = {
        'verified_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'methodology_revision': payload['methodology_revision'],
        'whiteboard_meta_version': payload['whiteboard_meta_version'],
        'whiteboard_note': 'Element content and traffic edges updated; meta version unchanged.',
        'files': [entries[name] for name in sorted(entries)],
    }
    final_bytes = (json.dumps(result, indent=2) + '\n').encode()
    atomic_write(manifest_path, final_bytes, 0o640)
    print('RIG_DOCS_SYNC ' + json.dumps({
        'verified_files': len(entries), 'changed': changed, 'added': added,
        'unchanged_in_batch': unchanged, 'backup': str(backup),
        'manifest_sha256': sha(final_bytes),
        'methodology_revision': result['methodology_revision'],
        'whiteboard_meta_version': result['whiteboard_meta_version'],
    }))


if __name__ == '__main__':
    main()
