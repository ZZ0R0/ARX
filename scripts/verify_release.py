#!/usr/bin/env python3
"""Verify local artifacts against an unsigned ARX build record; never install them."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]

def sha256(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def verify(manifest, directory, source_root=None):
    if manifest.stat().st_size > 1024 * 1024:
        raise ValueError('Build record exceeds 1 MiB')
    record = json.loads(manifest.read_text(encoding='utf-8'))
    if not isinstance(record, dict) or record.get('schema_version') != 1 or record.get('kind') != 'unsigned-build-record':
        raise ValueError('Unsupported build record')
    artifacts = record.get('artifacts')
    if not isinstance(artifacts, list) or not 1 <= len(artifacts) <= 128:
        raise ValueError('Expected 1–128 artifact records')
    root = directory.resolve(strict=True)
    if not root.is_dir():
        raise ValueError('Artifact directory is not a directory')
    names = set()
    results = []
    for item in artifacts:
        if not isinstance(item, dict): raise ValueError('Invalid artifact record')
        name = item['name']
        digest = item['sha256']
        size = item['bytes']
        if not isinstance(name, str) or name in ('', '.', '..') or Path(name).name != name or '\\' in name or name in names:
            raise ValueError('Invalid or duplicate artifact filename')
        if type(size) is not int or size < 0 or not isinstance(digest, str) or not re.fullmatch('[a-f0-9]{64}', digest):
            raise ValueError('Invalid artifact metadata')
        names.add(name)
        path = root / name
        if path.is_symlink() or not path.is_file():
            status = 'missing-or-not-regular'
        elif path.stat().st_size != size:
            status = 'size-mismatch'
        elif sha256(path) != digest:
            status = 'digest-mismatch'
        else:
            status = 'verified'
        results.append({'name': name, 'status': status})
    locks = []
    if source_root is not None:
        source_root = source_root.resolve(strict=True)
        recorded_locks=record.get('lockfiles', {})
        if not isinstance(recorded_locks, dict): raise ValueError('Invalid lockfile metadata')
        for name in ('Cargo.lock', 'package-lock.json'):
            expected = recorded_locks.get(name)
            path = source_root / name
            status = ('not-recorded' if expected is None else 'missing-or-not-regular' if path.is_symlink() or not path.is_file() else 'verified' if sha256(path) == expected else 'digest-mismatch')
            locks.append({'name': name, 'status': status})
    return {'schema_version': 1, 'artifacts': results, 'lockfiles': locks,
            'ok': all(r['status'] == 'verified' for r in results + locks),
            'note': 'Integrity against an unsigned record only. This does not verify publisher identity, source provenance, reproducibility or acceptance.'}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('manifest', type=Path)
    p.add_argument('directory', type=Path)
    p.add_argument('--check-lockfiles', action='store_true', help='Compare both lockfiles in this source checkout')
    args = p.parse_args()
    result = verify(args.manifest, args.directory, ROOT if args.check_lockfiles else None)
    print(json.dumps(result, indent=2))
    return 0 if result['ok'] else 1

if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, TypeError, KeyError) as exc:
        print(f'ARX release verification: {exc}', file=sys.stderr); sys.exit(1)
