"""Check isolated design artifact exclusions and tamper handling."""
from pathlib import Path
from tempfile import TemporaryDirectory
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
    assert not (test/'clean'/'private-record.txt').exists()
    assert not (test/'clean'/'syntax-lab').exists()
    brand='revisions/LGG-CMP-BRAND-FAVICON/r01'
    assert (test/'clean'/brand/'assets/favicon.svg').is_file()
    assert not (test/'clean'/brand/'source').exists()
    assert not (test/'clean'/'favicon.svg').exists()
    p=studio/'LGG-DS-Publication-Allowlist.json'
    d=json.loads(p.read_text())
    d['files'].append('private-record.txt')
    p.write_text(json.dumps(d))
    assert build('bad-list').returncode!=0
    d['files'].pop()
    p.write_text(json.dumps(d))
    for path in ['favicon.svg', brand+'/assets/unreviewed.svg', brand+'/source/gamma logo.svg']:
        if not (studio/path).exists(): (studio/path).write_text('sentinel')
        d['files'].append(path)
        p.write_text(json.dumps(d))
        assert build('bad-icon').returncode!=0
        d['files'].pop()
    p.write_text(json.dumps(d))
    file=studio/'revisions/LGG-CMP-PREFERENCES/r01/LGG-CMP-PREFERENCES-r01.html'
    file.write_text(file.read_text()+'tamper')
    assert build('tamper').returncode!=0
print('PASS: public build, restricted path exclusion, unexpected publication and mutated reference rejection')
