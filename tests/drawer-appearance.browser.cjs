const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const key = 'greeky.appearance.v1';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const drawer = page => page.getByRole('dialog', { name: 'Menu' });
const choice = (page, theme) => drawer(page).getByRole('radio', { name: theme, exact: true });
const hasTheme = (page, theme) => page.waitForFunction(theme => document.documentElement.dataset.appearance === theme, theme, { timeout: 3000 });

async function check(page, theme) {
  await hasTheme(page, theme);
  assert(await choice(page, theme === 'dark' ? 'Dark' : 'Light').isChecked());
  assert.deepEqual(await page.evaluate(() => [
    getComputedStyle(document.querySelector('#site-drawer')).backgroundColor,
    getComputedStyle(document.body.dataset.studentPage === 'quick-greek' ? document.documentElement : document.body).backgroundColor,
  ]), theme === 'dark' ? ['rgb(35, 57, 78)', 'rgb(20, 40, 63)'] : ['rgb(248, 245, 239)', 'rgb(239, 234, 225)']);
}

async function activate(page, theme) {
  const radio = choice(page, theme);
  await radio.locator('..').tap();
  await check(page, theme.toLowerCase());
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    // Exercise a warm client whose older appearance URL returns the pre-drawer script
    // even when the version query changes. The candidate uses a different path.
    if (process.env.LGG_STALE_APPEARANCE_FILE) {
      const stale = fs.readFileSync(process.env.LGG_STALE_APPEARANCE_FILE);
      await context.route('**/appearance.js*', route => route.fulfill({contentType:'text/javascript', body:stale}));
    }

    await page.goto(base);
    await button(page, 'Menu').tap();
    await check(page, 'light');
    await button(page,'Principal Parts Lab Practice Modes').tap();
    const scroll = await page.evaluate(() => scrollY);
    await activate(page, 'Dark');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), 'dark');
    assert(await drawer(page).isVisible());
    assert(await drawer(page).getByRole('link',{name:'Reverse Recall'}).isVisible());
    assert.equal(await page.evaluate(() => scrollY), scroll);
    await choice(page, 'Dark').focus();
    await page.keyboard.press('ArrowLeft');
    await check(page, 'light');
    assert(await choice(page, 'Light').evaluate(el=>el===document.activeElement));
    await activate(page, 'Dark');
    await page.keyboard.press('Escape');
    assert(await button(page, 'Menu').evaluate(el=>el===document.activeElement));
    await page.reload();
    await hasTheme(page, 'dark');

    await page.getByRole('link', {name:'Philosophy & Process',exact:true}).click();
    await button(page, 'Menu').tap();
    await check(page, 'dark');
    await activate(page, 'Light');
    await page.goBack();
    await hasTheme(page, 'light');
    await page.goForward();
    await hasTheme(page, 'light');

    await page.goto(new URL('principal-parts.html?mode=worksheet',base).href);
    await button(page,'Menu').tap();
    await activate(page,'Dark');
    await button(page,'Close Menu').tap();
    await button(page,'Start Practice').tap();
    const answer = page.locator('#practice input[data-answer-index]').first();
    await answer.fill('δοκιμή');
    await button(page, 'Menu').tap();
    await activate(page, 'Light');
    await button(page, 'Close Menu').tap();
    assert.equal(await answer.inputValue(), 'δοκιμή');
    await page.locator('#practice-modes-back').tap();
    assert(await button(page,'Resume Practice').isVisible());

    await page.goto(new URL('quick-greek/?practice=launch',base).href);
    await page.locator('#question-heading').waitFor();
    const snapshot = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('lgg.quick-greek.round.v1')).round);
    const round = await snapshot();
    await button(page, 'Menu').tap();
    await activate(page, 'Dark');
    await button(page, 'Close Menu').tap();
    assert.deepEqual(await snapshot(), round);
    await page.reload();
    await page.locator('#question-heading').waitFor();
    await hasTheme(page, 'dark');
    assert.deepEqual(await snapshot(), round);
    await page.goto(new URL('principal-parts.html',base).href);
    await button(page,'Resume Practice').tap();
    assert.equal(await answer.inputValue(), 'δοκιμή');
    const lastCard = page.locator('#progress-review [data-card]').last();
    if (await lastCard.count()) {
      await page.locator('#progress-review summary').tap();
      await lastCard.tap();
    }
    await button(page,'Submit').tap();
    await button(page,'Submit Anyway').tap();
    const results=await page.locator('#result-actions').innerText();
    await button(page,'Menu').tap();
    await activate(page,'Light');
    await button(page,'Close Menu').tap();
    assert.equal(await page.locator('#result-actions').innerText(),results);
    assert.deepEqual(errors, []);
    await context.close();

    const blocked = await browser.newContext({ hasTouch:true });
    await blocked.addInitScript(() => {
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked', 'SecurityError');}});
    });
    const visit = await blocked.newPage();
    await visit.goto(base);
    await button(visit, 'Menu').tap();
    await activate(visit, 'Dark');
    await activate(visit, 'Light');
    await blocked.close();
    console.log('Explicit theme switch, warm URL isolation, history and reload, drawer and practice preservation, and unavailable storage passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
