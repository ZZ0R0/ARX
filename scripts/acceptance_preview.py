#!/usr/bin/env python3
"""Launch the ARX development desktop using a dedicated, resumable XDG profile.
No database copying, no deletion, no network testing. Never use real assessment data.
"""
import argparse
import os
from pathlib import Path
import stat
import shlex
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MARKER = 'ARX synthetic acceptance profile v1\n'

def check_directory(path):
    info = path.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
        raise ValueError(f'Profile directory must be owned by you and private: {path}')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--resume',type=Path,help='Resume a profile created by this script')
    parser.add_argument('--binary',type=Path,help='Launch an explicitly selected compiled desktop instead of Vite')
    args=parser.parse_args()
    binary=args.binary.resolve(strict=True) if args.binary else None
    if binary and (not binary.is_file() or not os.access(binary,os.X_OK)): raise ValueError('Select an executable desktop binary')
    if sys.platform!='linux': raise ValueError('Linux only')
    if args.resume:
        profile=args.resume.absolute()
        if profile.resolve()!=profile: raise ValueError('Use the exact nonsymlink profile path')
        check_directory(profile)
        marker=profile/'ARX-ACCEPTANCE'
        if marker.is_symlink() or not marker.is_file() or marker.read_text()!=MARKER:
            raise ValueError('Not an ARX acceptance profile')
    else:
        profile=Path(tempfile.mkdtemp(prefix='arx-acceptance-'))
        (profile/'ARX-ACCEPTANCE').write_text(MARKER)
    env=os.environ.copy()
    for key,name in [('XDG_CONFIG_HOME','config'),('XDG_DATA_HOME','data'),('XDG_STATE_HOME','state'),('XDG_CACHE_HOME','cache')]:
        path=profile/name
        path.mkdir(mode=0o700,exist_ok=True)
        check_directory(path)
        env[key]=str(path)
    print(f'Isolated ARX profile: {profile}',flush=True)
    resume=["python3","scripts/acceptance_preview.py","--resume",str(profile)]
    if binary: resume.extend(["--binary",str(binary)])
    print("Resume: "+shlex.join(resume),flush=True)
    print('Use synthetic data only. The profile is retained for restart and backup checks.',flush=True)
    subprocess.run([str(binary)] if binary else ['npm','run','dev'],cwd=ROOT,env=env,check=True)

if __name__=='__main__':
    try: main()
    except (ValueError,OSError,subprocess.CalledProcessError) as e:
        print(f'ARX acceptance: {e}',file=sys.stderr);sys.exit(1)
