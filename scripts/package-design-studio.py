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
ALLOWED_ROOT = {'index.html','review.html','studio-review.mjs','studio-search.mjs','LGG-DS-Registry-r01.json','LGG-DS-Workflow-2026-12-15-r01.md','LGG-DS-Publishing-2026-12-15-r01.md'}
REVISION_PATH = re.compile(r'revisions/LGG-CMP-[A-Z0-9-]+/r\d{2,}/(?:LGG-CMP-[A-Z0-9-]+-r\d{2,}\.(?:html|json)|SHA256SUMS\.json|evidence/LGG-CMP-[A-Z0-9-]+-r\d{2,}-[a-z0-9-]+\.(?:jpg|png|md))\Z')
BRAND_DISPLAY_ASSETS = {
    'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/Fraunces_700Bold.ttf': '3404710f1fb8f8c147f2eb8e79c6f61439c06f462e853f0b104a69bf9cd02d65',
    'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/LGG-BRAND-CERBY-Master-r01.webp': 'b29afac6961586bbd4c06b71d5533e30674f238f4f10d2f3bb45e32305301028',
    'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/OFL.txt': 'bdf4c22802eaf804f998195871c6b8938aac2ac14b2d78a8bd66a6f1eced833b',
}
# Approval and distribution clearance are independent.
PORTABLE_BRAND_ASSETS = {
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Full-Lockup-Light-Candidate-r01.svg': 'db066bdd743a26eac62eefcc93573b4285e14533912138037c5986dcbc89430e',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Activity-Lockup-Light-Candidate-r01.svg': 'b2b731122e80c61864f321d9a6060b6989da9904a976640aabe731b404ed4a3b',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Full-Lockup-Dark-Candidate-r01.svg': '31bde6a1b6a106a23abfa6a1946713b14f01b3e549146934ff3e2fc7a5ae5c41',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Activity-Lockup-Dark-Candidate-r01.svg': 'd54769917c1da99a25fe9d3751e0c9294bcb211a58772bd9d56fb19b9de8f3f5',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Gamma-Standalone-Icon-Candidate-r02.svg': 'cdd0d051387a6929d43531e555682582a3f4293232699ee45d32a6cda877dddc',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/Libertinus-OFL.txt': '543bbe3d066d7ee6b062b6911220355c72720dc16003e5086885d6f543a6f376',
    'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/Fraunces-OFL.txt': 'bdf4c22802eaf804f998195871c6b8938aac2ac14b2d78a8bd66a6f1eced833b',
}
WITHHELD_REFERENCES = {'LGG-CMP-BRAND-FAVICON'}
WITHHELD_PATH = 'revisions/LGG-CMP-BRAND-FAVICON/'

def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def package(source, destination, commit):
    if destination.exists() or destination.is_symlink(): raise ValueError('Output must be a new directory')
    studio=source/STUDIO
    if studio.resolve()!=studio: raise ValueError('Symlinked studio root')
    paths=json.loads((studio/'LGG-DS-Publication-Allowlist.json').read_text(encoding='utf-8'))
    files=paths['files']
    if paths['visibility']!='public' or len(files)!=len(set(files)) or not ALLOWED_ROOT.issubset(files): raise ValueError('Invalid publication list')
    for relative in files:
        if relative.startswith(WITHHELD_PATH) or (relative not in ALLOWED_ROOT and relative not in BRAND_DISPLAY_ASSETS and relative not in PORTABLE_BRAND_ASSETS and not REVISION_PATH.fullmatch(relative)): raise ValueError(f'Non-allowlisted file type or path: {relative}')
        path=studio/relative
        if not path.is_file() or path.resolve()!=path: raise ValueError(f'Missing, non-regular or symlinked file: {relative}')
        if relative in BRAND_DISPLAY_ASSETS and digest(path) != BRAND_DISPLAY_ASSETS[relative]:
            raise ValueError(f'Brand display asset does not match the cleared source: {relative}')
    has_brand_visuals = any(relative.startswith('revisions/LGG-CMP-BRAND-IDENTITY/r03/') for relative in files)
    if (has_brand_visuals or set(files).intersection(BRAND_DISPLAY_ASSETS)) and not BRAND_DISPLAY_ASSETS.keys() <= set(files):
        raise ValueError('Brand display assets must include the exact font license and cleared artwork.')
    has_portable_brand = any(relative.startswith('revisions/LGG-CMP-BRAND-IDENTITY/r05/') for relative in files)
    if has_portable_brand:
        for name, sha in PORTABLE_BRAND_ASSETS.items():
            if name not in files or digest(studio/name) != sha:
                raise ValueError(f'Missing or altered portable brand asset: {name}')
    registry=json.loads((studio/'LGG-DS-Registry-r01.json').read_text(encoding='utf-8'))
    registry['entries'] = [entry for entry in registry['entries'] if entry['id'] not in WITHHELD_REFERENCES]
    for entry in registry['entries']:
        for record in (entry['record'], entry.get('historical_approval',{}).get('record'), entry.get('historical_candidate',{}).get('record')):
            if record is not None and record not in files:
                raise ValueError(f'Search record unavailable in public package: {record}')
    records = {entry['record'] for entry in registry['entries']}
    # Historical references linked from the Studio still require seal verification.
    records.update(name for name in files if name.startswith('revisions/') and name.endswith('.json') and not name.endswith('/SHA256SUMS.json'))
    for record_path in sorted(records):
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
    # Use distinct physical URLs for mutable shell dependencies so a cached
    # older module cannot be linked into a new page, even if queries are ignored.
    registry_name = 'LGG-DS-Registry-r01.json'
    registry_bytes = (json.dumps(registry, indent=2, ensure_ascii=False) + '\n').encode('utf-8')
    def fingerprint(name, contents):
        suffix = Path(name).suffix
        return f'{Path(name).stem}.{hashlib.sha256(contents).hexdigest()[:16]}{suffix}'

    registry_url = fingerprint(registry_name, registry_bytes)
    search = (studio/'studio-search.mjs').read_bytes().replace(registry_name.encode(), registry_url.encode())
    search_url = fingerprint('studio-search.mjs', search)
    review = (studio/'studio-review.mjs').read_bytes().replace(b'./studio-search.mjs', ('./'+search_url).encode())
    review_url = fingerprint('studio-review.mjs', review)

    with TemporaryDirectory(prefix='.lgg-studio-',dir=destination.parent) as tmp:
        stage=Path(tmp)/'site'
        stage.mkdir()
        for relative in files:
            target=stage/relative
            target.parent.mkdir(parents=True,exist_ok=True)
            if relative == registry_name:
                target.write_bytes(registry_bytes)
            elif relative == 'index.html':
                build_link = f' · Published build <a href="https://github.com/beethovenday/lets-get-greeky/commit/{commit}">{commit[:7]}</a>'
                target.write_text((studio/relative).read_text(encoding='utf-8')
                                  .replace('./studio-search.mjs', './'+search_url)
                                  .replace('<!-- studio-build -->', build_link), encoding='utf-8')
            elif relative == 'review.html':
                target.write_bytes((studio/relative).read_bytes().replace(b'./studio-review.mjs', ('./'+review_url).encode()))
            elif relative not in ('studio-search.mjs', 'studio-review.mjs'):
                shutil.copyfile(studio/relative,target)
        (stage/registry_url).write_bytes(registry_bytes)
        (stage/search_url).write_bytes(search)
        (stage/review_url).write_bytes(review)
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
