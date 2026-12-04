#!/usr/bin/env python3
"""List metadata for a user-selected local directory of text-list files.
No contents read, generated lists, target association, or recommendations.
"""
import argparse
import json
import os
from pathlib import Path
import stat


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--limit',type=int,default=2000)
    a=p.parse_args()
    if not 1<=a.limit<=10000 or not a.directory.is_dir() or a.directory.is_symlink():
        p.error('Choose an existing real directory and limit between 1 and 10000')
    root=a.directory.resolve(); rows=[]; examined=0; truncated=False
    def fail(exc):
        raise exc
    for folder,dirs,files in os.walk(root,followlinks=False,onerror=fail):
        dirs[:]=sorted(d for d in dirs if not Path(folder,d).is_symlink())
        for name in sorted(files):
            examined+=1
            if examined>50000 or len(rows)>=a.limit:
                truncated=True;break
            path=Path(folder,name)
            if path.suffix.lower() not in {'.txt','.lst','.list','.dic'}:continue
            meta=path.lstat()
            if not stat.S_ISREG(meta.st_mode):continue
            rows.append({'relative_path':path.relative_to(root).as_posix(),'bytes':meta.st_size,'modified_ns':meta.st_mtime_ns})
        if truncated:break
    print(json.dumps({'schema_version':1,'files':rows,'truncated':truncated},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
