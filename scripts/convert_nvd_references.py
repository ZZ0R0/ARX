#!/usr/bin/env python3
"""Convert local NVD 2.0 JSON pages into ARX documentary reference packs.
No network access, matching against assets, exploit lookup or applicability claims.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

LIMIT = 64 * 1024 * 1024
CVE = re.compile(r'CVE-[0-9]{4}-[0-9]{4,19}\Z')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_json(path):
    require(path.is_file() and path.stat().st_size <= LIMIT, 'Input must be a local JSON file up to 64 MiB')
    with path.open('rb') as stream:
        raw = stream.read(LIMIT + 1)
    require(len(raw) <= LIMIT, 'Input exceeds 64 MiB')
    def unique(pairs):
        data = {}
        for k, v in pairs:
            require(k not in data, f'Duplicate JSON key: {k}')
            data[k] = v
        return data
    return json.loads(raw, object_pairs_hook=unique), hashlib.sha256(raw).hexdigest()


def bounded(text, n, default='Not provided'):
    if not isinstance(text, str) or not text.strip():
        return default
    require('\x00' not in text, 'NUL in source text')
    require(len(text.strip().encode('utf-8')) <= n, 'Source text exceeds reference limit; split or review input')
    return text.strip()


def english(rows):
    return next((r.get('value') or r.get('title') for r in rows if r.get('lang') == 'en' and (r.get('value') or r.get('title'))), None)


def convert(doc, digest, kind, shard):
    require(isinstance(doc, dict) and doc.get('version') == '2.0', 'Expected NVD 2.0 JSON page')
    key = 'vulnerabilities' if kind == 'cve' else 'products'
    rows = doc.get(key)
    require(isinstance(rows, list) and 0 < len(rows) <= 20000, 'Expected 1–20000 records')
    entries = []
    seen = set()
    for row in rows:
        if kind == 'cve':
            record = row['cve']
            ident = record['id']
            require(isinstance(ident, str) and CVE.fullmatch(ident), 'Invalid CVE ID')
            status = bounded(record.get('vulnStatus'), 120, 'Unknown')
            desc = bounded(english(record.get('descriptions', [])), 65536)
            modified = bounded(record.get('lastModified'), 128)
            body = f'# {ident}\n\nStatus: {status}\n\nLast modified: {modified}\n\n{desc}\n\nImported public reference only. Consult the vendor advisory for patch status and remediation. No applicability assessment has been performed.'
            title = ident
            ref = f'https://nvd.nist.gov/vuln/detail/{ident}'
            category, tags = 'advisory', ['CVE', status]
        else:
            record = row['cpe']
            name = record['cpeName']
            require(isinstance(name, str) and name.startswith('cpe:2.3:'), 'Expected CPE 2.3 name')
            name = bounded(name, 8192)
            ident = 'CPE-' + hashlib.sha256(name.encode()).hexdigest()
            title = bounded(english(record.get('titles', [])), 300, 'CPE product record')
            deprecated = record.get('deprecated')
            require(type(deprecated) is bool, 'Invalid CPE deprecation state')
            modified = bounded(record.get('lastModified'), 128)
            body = f'# Product dictionary entry\n\nExact CPE name: {name}\n\nDeprecated: {deprecated}\n\nLast modified: {modified}\n\nA dictionary entry is not evidence that a product is installed or affected by a CVE. Review version, edition and vendor patch records independently.'
            ref = 'https://nvd.nist.gov/products/cpe'
            category, tags = 'product-dictionary', ['CPE', 'deprecated' if deprecated else 'active']
        require(ident not in seen, 'Duplicate reference identifier')
        seen.add(ident)
        entries.append(dict(id=ident, title=title, body=body, reference=ref, category=category, tags=tags))
    return dict(schema_version=1, id=f'nvd-{kind}-{shard}', revision=digest, title=f'NVD {kind.upper()} reference — {shard}', entries=sorted(entries, key=lambda x:x['id']))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('kind', choices=['cve', 'cpe'])
    p.add_argument('input', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--shard', required=True, help='Stable label for one source page; reimport replaces this shard')
    a = p.parse_args()
    require(re.fullmatch(r'[a-z0-9][a-z0-9-]{0,47}', a.shard), 'Invalid shard label')
    doc, digest = read_json(a.input)
    pack = convert(doc, digest, a.kind, a.shard)
    encoded = (json.dumps(pack, ensure_ascii=False, indent=2)+'\n').encode()
    require(len(encoded) <= LIMIT, 'Output exceeds ARX import limit')
    with a.output.open('xb') as f:
        f.write(encoded)
    print(f'{len(pack["entries"])} references; pack {pack["id"]}; source SHA-256 {digest}')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, AttributeError) as exc:
        raise SystemExit(str(exc))
