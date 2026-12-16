const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const root = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const studio = process.env.LGG_STUDIO_TEST_URL ?? new URL('dev/design-reference/studio/', root).href;
const student = process.env.LGG_STUDENT_TEST_URL ?? root;
const routes = [
  root, new URL('standards/', root).href, studio,
  student, new URL('principal-parts.html', student).href, new URL('quick-greek/', student).href,
];
const version = '?v=20261215-r01';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 620, height: 460 }, deviceScaleFactor: 1 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const [index, route] of [...new Set(routes)].entries()) {
        const fetched = page.waitForResponse(response =>
          response.url().endsWith('/favicon.svg' + version) && response.ok());
        await page.goto(route);
        await fetched;
        const records = await page.locator('head link[rel=icon], head link[rel=apple-touch-icon]').evaluateAll(links =>
          links.map(link => ({ url: link.href, sizes: link.sizes.value, type: link.type })));
        assert.deepEqual(records.map(icon => icon.sizes), ['16x16 32x32', '32x32', 'any', '180x180']);
        for (const { url } of records) {
          assert.equal(new URL(url).search, version);
          const response = await page.request.get(url);
          assert(response.ok(), url);
          const mime = response.headers()['content-type'];
          assert.match(mime, url.includes('.svg') ? /^image\/svg\+xml/ :
            url.includes('.ico') ? /^image\/(?:x-icon|vnd.microsoft.icon)/ : /^image\/png/);
        }
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
        const updatedURL = records[2].url.replace(version, `?v=browser-cache-probe-${scheme}-${index}`);
        const refresh = page.waitForResponse(response => response.url() === updatedURL && response.ok());
        await page.evaluate(url => {
          document.querySelector('link[type="image/svg+xml"]').href = url;
        }, updatedURL);
        await refresh;
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      }
    }
    const specimen = new URL('revisions/LGG-CMP-BRAND-FAVICON/r01/LGG-CMP-BRAND-FAVICON-r01.html', studio);
    await page.goto(specimen.href);
    const samples = page.locator('#actual-size img');
    assert.equal(await samples.count(), 12);
    for (const sample of await samples.all()) {
      const { ready, width, height } = await sample.evaluate(async img => {
        await img.decode();
        const bounds = img.getBoundingClientRect();
        return { ready: img.naturalWidth > 0, width: bounds.width, height: bounds.height };
      });
      assert(ready && width === height && [16, 32].includes(width));
    }
    if (process.env.LGG_FAVICON_SCREENSHOT) {
      await page.locator('#actual-size').screenshot({ path: process.env.LGG_FAVICON_SCREENSHOT });
    }
    console.log('Favicon loading, versioned refresh and 16/32px rendering passed in Light and Dark.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
