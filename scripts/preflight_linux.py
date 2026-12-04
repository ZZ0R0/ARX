#!/usr/bin/env python3
"""Read-only Linux build readiness and Debian package metadata. No installation or network requests."""
import argparse
import json
import os
import platform
import shutil
import subprocess
import sys

REQUIRED_TOOLS = ('git', 'rustc', 'cargo', 'node', 'npm', 'cc', 'pkg-config')
REQUIRED_LIBS = ('gtk+-3.0', 'webkit2gtk-4.1', 'javascriptcoregtk-4.1', 'libsoup-3.0')
OPTIONAL_TOOLS = ('dpkg-deb', 'nmap', 'openssl', 'curl', 'dig')
PACKAGE_NAMES = ('libgtk-3-dev', 'libwebkit2gtk-4.1-dev', 'libjavascriptcoregtk-4.1-dev',
                 'libsoup-3.0-dev', 'libssl-dev', 'libayatana-appindicator3-dev', 'librsvg2-dev',
                 'build-essential', 'nmap', 'openssl', 'curl', 'dnsutils')

def located(name):
    p = shutil.which(name)
    return p if p and os.path.isabs(p) else None

def query(executable, *args):
    if not executable:
        return None
    try:
        result = subprocess.run([executable, *args], stdin=subprocess.DEVNULL,
                                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                text=True, encoding='utf-8', errors='replace',
                                timeout=5, check=False)
        return result.stdout.strip()[:4096] if result.returncode == 0 else None
    except (OSError, subprocess.TimeoutExpired):
        return None

def inspect():
    tools = [{'name': name, 'found': bool(located(name)), 'required': name in REQUIRED_TOOLS}
             for name in REQUIRED_TOOLS + OPTIONAL_TOOLS]
    pkg_config = located('pkg-config')
    libraries = [{'name': name, 'version': query(pkg_config, '--modversion', name)} for name in REQUIRED_LIBS]
    dpkg = located('dpkg-query')
    packages = []
    for name in PACKAGE_NAMES:
        value = query(dpkg, '-W', '-f=${db:Status-Abbrev}\t${Version}', name)
        installed = bool(value and value.startswith('ii ') and '\t' in value)
        packages.append({'name': name, 'version': value.split('\t', 1)[1] if installed else None})
    ready = sys.platform.startswith('linux') and all(t['found'] for t in tools if t['required']) and all(l['version'] for l in libraries)
    return {'schema_version': 1, 'platform': platform.system(), 'architecture': platform.machine(),
            'basic_build_prerequisites_found': ready, 'tools': tools, 'libraries': libraries,
            'debian_packages': packages,
            'note': 'Presence and package metadata only; not a compilation, executable integrity check, complete dependency resolution or runtime validation.'}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--json', action='store_true', help='Emit machine-readable JSON')
    parser.add_argument('--strict', action='store_true', help='Exit nonzero when a basic prerequisite is missing')
    args = parser.parse_args()
    result = inspect()
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(f"ARX Linux preflight — {result['platform']} / {result['architecture']}")
        for item in result['tools']:
            print(f"  {item['name']:<24} {'found' if item['found'] else 'not found'} ({'required' if item['required'] else 'optional'})")
        for item in result['libraries']:
            print(f"  {item['name']:<24} {item['version'] or 'not found via pkg-config'}")
        for item in result['debian_packages']:
            print(f"  {item['name']:<32} {item['version'] or 'not registered as installed'}")
        print(result['note'])
    return int(args.strict and not result['basic_build_prerequisites_found'])

if __name__ == '__main__':
    sys.exit(main())
