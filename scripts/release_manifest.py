#!/usr/bin/env python3
"""Record an unsigned local build manifest for explicitly chosen artifacts."""
import argparse
import hashlib
import json
from pathlib import Path
import platform
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]

def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def output(*args):
    return subprocess.check_output(args,cwd=ROOT,text=True).strip()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('artifacts',type=Path,nargs='+')
    parser.add_argument('--output',type=Path,required=True,help='New JSON file; existing files are not overwritten')
    args=parser.parse_args()
    if len(args.artifacts)>128: raise ValueError('At most 128 artifacts per build record')
    records=[]
    names=set()
    for path in args.artifacts:
        if path.is_symlink(): raise ValueError('Artifact symlinks are not supported')
        path=path.resolve(strict=True)
        if not path.is_file() or path.name in names: raise ValueError('Artifacts must be distinct regular files with distinct names')
        names.add(path.name)
        records.append({'name':path.name,'bytes':path.stat().st_size,'sha256':digest(path)})
    locks={name:digest(ROOT/name) for name in ('Cargo.lock','package-lock.json') if (ROOT/name).is_file()}
    data={'schema_version':1,'kind':'unsigned-build-record','commit':output('git','rev-parse','HEAD'),'dirty_tracked_files':bool(output('git','status','--porcelain','--untracked-files=no')),'platform':platform.system(),'architecture':platform.machine(),'toolchain':{tool:output(tool,'--version') for tool in ('rustc','cargo','node','npm')},'lockfiles':locks,'artifacts':records,'note':'Hashes identify local bytes. They do not authenticate origin, prove reproducibility, or certify acceptance.'}
    with args.output.open('x',encoding='utf-8') as f: json.dump(data,f,indent=2);f.write('\n')
    print(args.output)

if __name__=='__main__':
    try: main()
    except (OSError,ValueError,subprocess.CalledProcessError) as e:
        print(f'ARX build record: {e}',file=sys.stderr);sys.exit(1)
