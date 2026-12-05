#!/usr/bin/env python3
"""Assemble documentary ARX review packs from JSON rules and Markdown.
Native ARX preview is authoritative; this script never installs a pack.
"""
import argparse
import json
from pathlib import Path
import re
import sys

MAX_PACK = 1024 * 1024
FIELDS = {'protocol', 'product', 'version', 'source'}
ENDPOINT_KINDS = {'application', 'configuration', 'share'}
DIAGNOSTICS = {'http-head': ({'http','https'}, 'http'), 'dns-soa': ({'dns'}, 'dns-soa')}
ALIASES = {'http-alt':'http','http-proxy':'http','https-alt':'https','ssl/http':'https','domain':'dns'}
def canonical(label):
    label = label.strip().lower()
    return ALIASES.get(label,label)
REQUIRED = {'id','revision','protocols','condition','priority','title','reason','expected','course','mitre'}
COURSE = {'title','concept','method','interpretation','limits','source','htb'}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path, limit):
    require(path.is_file() and not path.is_symlink(), f'Not a regular source file: {path}')
    with path.open('rb') as handle:
        data = handle.read(limit + 1)
    require(0 < len(data) <= limit and b'\x00' not in data, f'Invalid source size or NUL: {path}')
    return data.decode('utf-8')


def load(path):
    def pairs(items):
        result = {}
        for key, value in items:
            require(key not in result, f'Duplicate JSON key in {path}: {key}')
            result[key] = value
        return result
    value = json.loads(read(path, MAX_PACK), object_pairs_hook=pairs)
    require(isinstance(value, dict), f'Expected JSON object: {path}')
    return value


def text(value, limit):
    return isinstance(value, str) and bool(value.strip()) and '\x00' not in value and len(value.encode('utf-8')) <= limit


def strings(value, limit, required=False, count=64):
    return isinstance(value, list) and (not required or bool(value)) and len(value) <= count and all(text(x, limit) for x in value)


def valid_id(value, local=False):
    return text(value, 96) and re.fullmatch(r'local-[a-z0-9-]+' if local else r'[a-z0-9-]+', value) is not None


def validate_rule(rule, path):
    require(REQUIRED <= rule.keys() <= REQUIRED | {'allPresent','anyMissing','metadataEvidence','metadataMissing','metadataIncomplete','endpointEntityKinds','endpointMissingEntityKinds','command'}, f'{path}: unknown or missing rule field')
    require(valid_id(rule['id'], local=True) and path.stem == rule['id'], f'{path}: expected local- ID matching filename')
    require(text(rule['revision'],128) and text(rule['title'],200) and text(rule['reason'],4096), f'{path}: invalid metadata')
    require(type(rule['priority']) is int and 0 <= rule['priority'] <= 100 and rule['condition'] in ('open','missing-fingerprint'), f'{path}: unsupported priority or condition')
    require(strings(rule['protocols'],128) and strings(rule['expected'],2048,True), f'{path}: invalid protocols or expected results')
    require(strings(rule['mitre'],32) and all(re.fullmatch(r'T[0-9]{4}(\.[0-9]{3})?',x) for x in rule['mitre']), f'{path}: invalid ATT&CK ID')
    for key in ('allPresent','anyMissing'):
        value = rule.get(key, [])
        require(strings(value,32,count=4) and set(value) <= FIELDS, f'{path}: invalid {key}')
    require(not ('metadataEvidence' in rule and 'metadataMissing' in rule) and all(rule.get(k) in ('http','certificate','dns-soa','ssh-fingerprint') for k in ('metadataEvidence','metadataMissing') if k in rule), f'{path}: invalid metadata evidence predicates')
    for field in ('endpointEntityKinds','endpointMissingEntityKinds'):
        if field in rule:
            value=rule[field]
            require(strings(value,32,True,16) and len(set(value))==len(value) and set(value)<=ENDPOINT_KINDS and rule['condition']=='open' and bool(rule['protocols']) and 'command' not in rule, f'{path}: invalid {field}')
    if 'endpointMissingEntityKinds' in rule:
        require(bool(rule.get('endpointEntityKinds')) and not (set(rule['endpointEntityKinds']) & set(rule['endpointMissingEntityKinds'])), f'{path}: present and missing kinds must be disjoint')
    if 'metadataIncomplete' in rule:
        require(rule['metadataIncomplete'] in ('http','certificate','dns-soa','ssh-fingerprint') and rule['condition']=='open' and bool(rule['protocols']) and not any(k in rule for k in ('metadataEvidence','metadataMissing','command')), f'{path}: invalid metadata completeness predicate')
    if 'command' in rule:
        require(isinstance(rule['command'],str) and rule['command'] in DIAGNOSTICS, f'{path}: unapproved diagnostic')
        protocols, adapter = DIAGNOSTICS[rule['command']]
        require(bool(rule['protocols']) and all(canonical(x) in protocols for x in rule['protocols']) and rule.get('metadataMissing')==adapter, f'{path}: diagnostic protocol or adapter mismatch')
    course = rule['course']
    require(isinstance(course,dict) and set(course) == COURSE, f'{path}: invalid course structure')
    require(all(text(course[k],8192) for k in ('title','concept','limits','source','htb')) and all(strings(course[k],2048,True) for k in ('method','interpretation')), f'{path}: invalid course metadata')


def build(source):
    manifest = load(source / 'pack.json')
    require(set(manifest) == {'id','revision','schema_version'} and type(manifest['schema_version']) is int and manifest['schema_version'] == 1 and valid_id(manifest['id']) and text(manifest['revision'],128), 'Invalid pack manifest')
    paths = sorted((source / 'rules').glob('*.json'))
    require(1 <= len(paths) <= 32, 'Expected 1–32 rules')
    entries = []
    for path in paths:
        rule = load(path)
        validate_rule(rule, path)
        ident = rule['id']
        markdown = read(source / 'courses' / (ident + '.md'), 65536)
        require(text(markdown,65536), f'Empty course: {ident}')
        entry = {'rule':rule, 'course_markdown':markdown}
        cheat = source / 'cheatsheets' / (ident + '.md')
        if cheat.exists() or cheat.is_symlink():
            body = read(cheat,32768)
            require(text(body,32768), f'Empty cheatsheet: {ident}')
            entry['cheatsheet_markdown'] = body
        entries.append(entry)
    payload = (json.dumps({**manifest,'entries':entries},ensure_ascii=False,indent=2,allow_nan=False)+'\n').encode('utf-8')
    require(len(payload) <= MAX_PACK, 'Pack exceeds 1 MiB')
    return payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('output',type=Path,help='New JSON file; existing files are never overwritten')
    args = parser.parse_args()
    payload = build(args.source)
    require(args.output.suffix == '.json','Output must end in .json')
    with args.output.open('xb') as handle:
        handle.write(payload)
    print(f'Created {args.output} ({len(payload)} bytes); use native ARX preview before installing.')


if __name__ == '__main__':
    try:
        main()
    except (OSError,ValueError,TypeError,KeyError) as exc:
        print(f'ARX pack: {exc}',file=sys.stderr)
        sys.exit(1)
