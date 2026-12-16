import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

test('the public package excludes the development design references', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const temp = mkdtempSync(join(tmpdir(), 'lgg-public-test-'));
  try {
    const site = join(temp, 'site');
    assert(existsSync(join(root, 'dev/design-reference/README.md')));
    execFileSync('python3', ['scripts/package-public-site.py', '--output', site], {cwd: root});
    assert(existsSync(join(site, 'principal-parts.html')));
    for (const name of ['favicon.svg', 'favicon-32.png', 'favicon.ico', 'apple-touch-icon.png']) {
      const sealed = join(root, 'dev/design-reference/studio/revisions/LGG-CMP-BRAND-FAVICON/r01/assets', name);
      assert.deepEqual(readFileSync(join(site, name)), readFileSync(sealed));
    }
    assert(!existsSync(join(site, 'dev')));
    assert(!existsSync(join(site, 'vocab-vortex')));
    assert(!existsSync(join(site, 'syntax-lab')));
  } finally {
    rmSync(temp, {recursive: true, force: true});
  }
});
