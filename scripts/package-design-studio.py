"""Build the public design reference artifact; never copy the source tree wholesale."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

STUDIO = Path('dev/design-reference/studio')
ALLOWED_ROOT = {'index.html','studio-search.mjs','LGG-DS-Registry-r01.json','LGG-DS-Workflow-2026-12-15-r01.md','LGG-DS-Publishing-2026-12-15-r01.md'}
REVISION_PATH = re.compile(r'revisions/LGG-CMP-[A-Z0-9-]+/r\d{2,}/(?:LGG-CMP-[A-Z0-9-]+-r\d{2,}\.(?:html|json)|SHA256SUMS\.json|evidence/LGG-CMP-[A-Z0-9-]+-r\d{2,}-[a-z0-9-]+\.(?:jpg|png|md))\Z')
# The only publishable binary assets belong to the reviewed brand candidate.
BRAND_ASSETS = {
    'revisions/LGG-CMP-BRAND-FAVICON/r01/assets/' + name
    for name in ('favicon.svg', 'favicon-simplified.svg', 'favicon.ico',
                 'favicon-32.png', 'apple-touch-icon.png')
}

def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def package(source, destination, commit):
    if destination.exists() or destination.is_symlink(): raise ValueError('Output must be a new directory')
    studio=source/STUDIO
    if studio.resolve()!=studio: raise ValueError('Symlinked studio root')
    paths=json.loads((studio/'LGG-DS-Publication-Allowlist.json').read_text(encoding='utf-8'))
    files=paths['files']
    if paths['visibility']!='public' or len(files)!=len(set(files)) or not ALLOWED_ROOT.issubset(files): raise ValueError('Invalid publication list')
    for relative in files:
        if relative not in ALLOWED_ROOT and relative not in BRAND_ASSETS and not REVISION_PATH.fullmatch(relative): raise ValueError(f'Non-allowlisted file type or path: {relative}')
        path=studio/relative
        if not path.is_file() or path.resolve()!=path: raise ValueError(f'Missing, non-regular or symlinked file: {relative}')
    registry=json.loads((studio/'LGG-DS-Registry-r01.json').read_text(encoding='utf-8'))
    for entry in registry['entries']:
        record_path=entry['record']
        if record_path not in files: raise ValueError(f'Search record unavailable in public package: {record_path}')
        parent=(studio/record_path).parent
        source_ref=json.loads((studio/record_path).read_text())['source']
        manifest=parent/'SHA256SUMS.json'
        manifest_path=str(manifest.relative_to(studio))
        if manifest_path not in files: raise ValueError('Missing manifest')
        for name,sha in json.loads(manifest.read_text()).items():
            path=parent/name
            if not path.is_file() or path.resolve()!=path or not path.is_relative_to(parent) or digest(path)!=sha: raise ValueError(f'Sealed reference mismatch: {path}')
        if str((parent/source_ref).relative_to(studio)) not in files: raise ValueError('Missing runnable reference')
    if not re.fullmatch(r'[0-9a-f]{40}',commit): raise ValueError('Build commit must be a full SHA')
    with TemporaryDirectory(prefix='.lgg-studio-',dir=destination.parent) as tmp:
        stage=Path(tmp)/'site'
        stage.mkdir()
        for relative in files:
            target=stage/relative
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(studio/relative,target)
        (stage/'studio-build.json').write_text(json.dumps({'commit':commit,'visibility':'public'},indent=2)+'\n')
        stage.rename(destination)

def main():
    parser=argparse.ArgumentParser(__doc__)
    parser.add_argument('--source',type=Path,default=Path.cwd())
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--commit',help='40-character Git commit; defaults to checkout HEAD')
    args=parser.parse_args()
    source=args.source.resolve()
    commit=args.commit or subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD'],text=True).strip()
    package(source,args.output.absolute(),commit)

if __name__=='__main__': main()
