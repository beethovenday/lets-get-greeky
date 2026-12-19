"""Check isolated design artifact exclusions and tamper handling."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import shutil
import json
import subprocess

ROOT=Path(__file__).resolve().parents[3]
SCRIPT=ROOT/'scripts/package-design-studio.py'
with TemporaryDirectory() as tmp:
    test=Path(tmp)
    source=test/'source'
    studio=source/'dev/design-reference/studio'
    shutil.copytree(ROOT/'dev/design-reference/studio',studio)
    (studio/'private-record.txt').write_text('sentinel excluded file')
    (source/'syntax-lab').mkdir()
    (source/'syntax-lab'/'test.html').write_text('sentinel excluded module')
    def build(dest):
        return subprocess.run(['python3',str(SCRIPT),'--source',str(source),'--output',str(test/dest),'--commit','0'*40],capture_output=True,text=True)
    assert build('clean').returncode==0
    artifact=test/'clean'
    for name in ('studio-search','studio-review'):
        assets=list(artifact.glob(f'{name}.*.mjs'))
        assert len(assets)==1
        assert assets[0].stem.split('.')[-1]==hashlib.sha256(assets[0].read_bytes()).hexdigest()[:16]
        assert not (artifact/f'{name}.mjs').exists()
        shell='index.html' if name=='studio-search' else 'review.html'
        assert assets[0].name in (artifact/shell).read_text()
    registry_alias,=artifact.glob('LGG-DS-Registry-r01.*.json')
    assert registry_alias.read_bytes()==(artifact/'LGG-DS-Registry-r01.json').read_bytes()
    assert registry_alias.name in next(artifact.glob('studio-search.*.mjs')).read_text()
    assert 'Published build' in (artifact/'index.html').read_text()
    assert not (test/'clean'/'private-record.txt').exists()
    assert not (test/'clean'/'syntax-lab').exists()
    brand='revisions/LGG-CMP-BRAND-FAVICON/r01'
    assert not (test/'clean'/brand).exists()
    assert 'LGG-CMP-BRAND-FAVICON' not in (test/'clean'/'index.html').read_text()
    published=json.loads((test/'clean'/'LGG-DS-Registry-r01.json').read_text())
    preferences=[entry for entry in published['entries'] if 'PREFERENCES' in entry['id']]
    assert len(preferences)==3
    assert all(entry['candidate']=='r02' and entry['approved']=='r02' for entry in preferences)
    results=[entry for entry in published['entries'] if entry['id'].startswith('LGG-COMP-08D-')]
    assert len(results)==8
    assert all(entry['candidate']=='r02' and entry['approved']=='r02' for entry in results)
    answer_view=next(entry for entry in published['entries'] if entry['id']=='LGG-COMP-KB-ANSWER')
    assert answer_view['approved']=='r04' and answer_view['candidate']=='r04'
    assert (artifact/answer_view['historical_approval']['record']).is_file()
    answer_fields=next(entry for entry in published['entries'] if entry['id']=='LGG-CMP-ANSWER-FIELDS')
    assert answer_fields['candidate']=='r02' and answer_fields['approved']=='r02'
    assert (artifact/answer_fields['historical_candidate']['record']).is_file()
    accents=next(entry for entry in published['entries'] if entry['id']=='LGG-COMP-KB-MULTIPLE-ACCENTS')
    assert accents['candidate']==accents['approved']=='r03'
    assert len(published['entries'])==29
    assert len([entry for entry in published['entries'] if entry['id'].startswith('LGG-COMP-BRAND-')])==7
    portable='revisions/LGG-CMP-BRAND-IDENTITY/r05/assets'
    assert len(list((artifact/portable).glob('*.svg')))==5
    assert all(entry['candidate']=='r05' and entry['historical_candidate']['revision']=='r03'
               for entry in published['entries'] if entry['id'].startswith('LGG-COMP-BRAND-'))
    assert not (artifact/'revisions/LGG-CMP-BRAND-IDENTITY/r04').exists()
    brand_assets=Path('revisions/LGG-CMP-BRAND-IDENTITY/r02/assets')
    assert {p.relative_to(artifact).as_posix() for p in artifact.rglob('*') if p.suffix in {'.woff','.woff2','.ttf','.webp'}} == {
        (brand_assets/'Fraunces_700Bold.ttf').as_posix(), (brand_assets/'LGG-BRAND-CERBY-Master-r01.webp').as_posix(),
    }
    for name in ('Fraunces_700Bold.ttf','LGG-BRAND-CERBY-Master-r01.webp','OFL.txt'):
        assert (artifact/brand_assets/name).read_bytes() == (studio/brand_assets/name).read_bytes()
    license_file=studio/brand_assets/'OFL.txt'
    original_license=license_file.read_bytes()
    license_file.write_bytes(b'Altered license')
    assert build('altered-license').returncode != 0
    license_file.write_bytes(original_license)
    for rev in ('r01','r02'):
        assert (test/'clean'/f'revisions/LGG-CMP-RESULTS-REVIEW/{rev}/LGG-CMP-RESULTS-REVIEW-{rev}.html').is_file()
    assert 'LGG-CMP-BRAND-FAVICON' in (studio/'LGG-DS-Registry-r01.json').read_text()
    assert (test/'clean'/'revisions/LGG-CMP-PREFERENCES/r01/LGG-CMP-PREFERENCES-r01.html').is_file()
    assert (test/'clean'/'revisions/LGG-CMP-PREFERENCES/r02/LGG-CMP-PREFERENCES-r02.html').is_file()
    assert not (test/'clean'/brand/'source').exists()
    assert not (test/'clean'/'favicon.svg').exists()
    p=studio/'LGG-DS-Publication-Allowlist.json'
    d=json.loads(p.read_text())
    d['files'].append('private-record.txt')
    p.write_text(json.dumps(d))
    assert build('bad-list').returncode!=0
    d['files'].pop()
    p.write_text(json.dumps(d))
    for path in ['favicon.svg', brand+'/assets/favicon.svg', brand+'/assets/unreviewed.svg', brand+'/source/gamma logo.svg', brand+'/evidence/LGG-CMP-BRAND-FAVICON-r01-georgia-comparison.png']:
        if not (studio/path).exists(): (studio/path).write_text('sentinel')
        d['files'].append(path)
        p.write_text(json.dumps(d))
        assert build('bad-icon').returncode!=0
        d['files'].pop()
    p.write_text(json.dumps(d))
    file=studio/'revisions/LGG-CMP-PREFERENCES/r01/LGG-CMP-PREFERENCES-r01.html'
    file.write_text(file.read_text()+'tamper')
    assert build('tamper-r01').returncode!=0
    shutil.copyfile(ROOT/'dev/design-reference/studio'/file.relative_to(studio), file)
    file=studio/'revisions/LGG-CMP-PREFERENCES/r02/LGG-CMP-PREFERENCES-r02.html'
    file.write_text(file.read_text()+'tamper')
    assert build('tamper-r02').returncode!=0
print('PASS: public build, restricted path exclusion, unexpected publication and mutated reference rejection')
