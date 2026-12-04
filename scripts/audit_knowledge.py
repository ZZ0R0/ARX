#!/usr/bin/env python3
"""Offline source catalog inventory. Optional local STIX reference verification.
No network, no target data, no rule execution. Counts do not measure pentest coverage.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
ALIASES = {
    'microsoft-ds': 'smb', 'ms-wbt-server': 'rdp', 'ms-sql-s': 'mssql',
    'oracle-tns': 'oracle', 'wsman': 'winrm', 'domain': 'dns', 'http-alt': 'http',
    'https-alt': 'https', 'http-proxy': 'http', 'pop3-ssl': 'pop3s', 'imap-ssl': 'imaps',
    'ssl/ldap': 'ldaps', 'ssl/http': 'https', 'ssl/smtp': 'smtps', 'smtp-submission': 'submission',
}
TECHNIQUE = re.compile(r'T[0-9]{4}(?:\.[0-9]{3})?\Z')

def canonical(value):
    label = value.strip().lower()
    return ALIASES.get(label, label)

def stix_index(path):
    if path.stat().st_size > 64 * 1024 * 1024:
        raise ValueError('STIX file exceeds 64 MiB')
    raw = path.read_bytes()
    bundle = json.loads(raw)
    if not isinstance(bundle, dict) or bundle.get('type') != 'bundle' or not isinstance(bundle.get('objects'), list):
        raise ValueError('Expected a local ATT&CK STIX bundle')
    index = defaultdict(set)
    for item in bundle['objects']:
        if not isinstance(item, dict) or item.get('type') != 'attack-pattern':
            continue
        refs=item.get('external_references', [])
        if not isinstance(refs, list): raise ValueError('Invalid STIX external references')
        for ref in refs:
            if not isinstance(ref, dict): raise ValueError('Invalid STIX external reference')
            ident = ref.get('external_id', '')
            if ref.get('source_name') == 'mitre-attack' and isinstance(ident, str) and TECHNIQUE.fullmatch(ident):
                index[ident].add('inactive' if item.get('revoked') or item.get('x_mitre_deprecated') else 'active')
    if not index:
        raise ValueError('Bundle contains no MITRE ATT&CK technique IDs')
    return index, hashlib.sha256(raw).hexdigest()

def audit(root, stix=None):
    review = root / 'knowledge/review'
    protocols = defaultdict(set)
    references = defaultdict(set)
    entries = []
    issues = []
    source_digests = {}
    def read(path):
        raw = path.read_bytes()
        source_digests[path.relative_to(root).as_posix()] = hashlib.sha256(raw).hexdigest()
        return raw.decode('utf-8')
    diagnostics = json.loads(read(review / 'diagnostics.json'))['diagnostics']
    for path in sorted((review / 'rules').glob('*.json')):
        rule = json.loads(read(path))
        key = rule['id']
        course, cheat = [(review / folder / f'{key}.md') for folder in ('courses', 'cheatsheets')]
        docs = {}
        for name, file in [('course', course), ('cheatsheet', cheat)]:
            if file.is_file():
                content = read(file)
                docs[name] = {'bytes': len(content.encode('utf-8')), 'words': len(content.split())}
                if sum(line.startswith('```') for line in content.splitlines()) % 2:
                    issues.append({'rule': key, 'issue': f'Unbalanced Markdown fences in {name}'})
            else:
                docs[name] = None
                issues.append({'rule': key, 'issue': f'Missing {name}'})
        labels = sorted({canonical(p) for p in rule['protocols']})
        for label in labels:
            protocols[label].add(key)
        for ident in rule['mitre']:
            references[ident].add(key)
        entries.append({'id': key, 'revision': rule['revision'], 'protocols': labels,
                        'condition': rule['condition'], 'diagnostic': rule.get('command'), 'reference_ids': sorted(set(rule['mitre'])), 'documents': docs})
    scenarios = []
    for path in sorted((root / 'knowledge/scenarios').glob('*.json')):
        fixture = json.loads(read(path))
        counts = Counter(canonical(s['name']) for h in fixture['hosts'] for s in h['services'] if s['state'] == 'open')
        gaps = {p: n for p, n in sorted(counts.items()) if p not in protocols}
        scenarios.append({'id': fixture['id'], 'open_endpoints': sum(counts.values()),
                          'protocol_catalogued_endpoints': sum(n for p, n in counts.items() if p in protocols),
                          'generic_only_protocols': gaps})
    if not entries or not scenarios:
        raise ValueError('Empty catalog or scenario set')
    guide_dir = root / 'knowledge/guides'
    guides = []
    if (guide_dir / 'index.json').is_file():
        manifest = json.loads(read(guide_dir / 'index.json'))
        for item in manifest['guides']:
            if not re.fullmatch(r'[a-z0-9-]{1,96}', item['id']):
                raise ValueError('Invalid methodology guide ID')
            doc = guide_dir / (item['id'] + '.md')
            if not doc.is_file():
                issues.append({'guide': item['id'], 'issue': 'Missing methodology guide'})
                continue
            content = read(doc)
            guides.append({'id': item['id'], 'title': item['title'], 'category': item['category'], 'words': len(content.split()), 'bytes': len(content.encode('utf-8'))})
    reference_check = None
    if stix:
        index, digest = stix_index(stix)
        active = {i for i, states in index.items() if 'active' in states}
        reference_check = {'bundle_sha256': digest, 'active_ids': len(active),
                           'active_references': sorted(set(references) & active),
                           'inactive_references': sorted(i for i in references if i in index and i not in active),
                           'missing_references': sorted(set(references) - set(index))}
    return {'schema_version': 1, 'kind': 'arx-source-knowledge-audit',
            'counts': {'rules': len(entries), 'diagnostic_capabilities': len(diagnostics), 'rules_with_diagnostics': sum(e['diagnostic'] is not None for e in entries), 'protocol_labels': len(protocols), 'scenarios': len(scenarios),
                       'courses': sum(e['documents']['course'] is not None for e in entries), 'independent_guides': len(guides),
                       'cheatsheets': sum(e['documents']['cheatsheet'] is not None for e in entries),
                       'rules_with_references': sum(bool(e['reference_ids']) for e in entries), 'distinct_reference_ids': len(references)},
            'protocols': {p: sorted(ids) for p, ids in sorted(protocols.items())},
            'references': {i: sorted(ids) for i, ids in sorted(references.items())},
            'diagnostics': diagnostics, 'entries': entries, 'guides': guides, 'scenarios': scenarios, 'issues': issues, 'stix_verification': reference_check,
            'source_sha256': source_digests,
            'note': 'Static source inventory only. Protocol catalog presence does not imply a matching rule, a validated technique, or certification coverage. STIX identity verification does not establish semantic relevance.'}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT)
    parser.add_argument('--stix', type=Path, help='Optional local official STIX bundle')
    parser.add_argument('--output', type=Path, help='Create a new JSON report; default stdout')
    args = parser.parse_args()
    report = audit(args.root.resolve(), args.stix)
    if args.output:
        with args.output.open('x', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False); f.write('\n')
    else:
        print(json.dumps(report, indent=2, ensure_ascii=False))

if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, TypeError, KeyError) as exc:
        print(f'ARX knowledge audit: {exc}', file=sys.stderr); sys.exit(1)
