const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const handbook = new URL('standards/', base);
const sourceFiles = [
  'design-principles', 'navigation', 'interaction-patterns', 'components', 'visual-design',
  'ux-writing', 'accessibility', 'quality-and-governance'
];
const expected = sourceFiles.flatMap(file => {
  const markdown = readFileSync(path.join(__dirname, '../docs/standards', file + '.md'), 'utf8');
  return [...markdown.matchAll(/^#### ([A-Z0-9]+-\d{2})\n\n([^\n]+)/gm)].map(match => match.slice(1));
});

async function audit(page, label) {
  const failures = await page.evaluate(() => {
    const visible = element => element.getClientRects().length > 0;
    const failures = [...document.querySelectorAll('main button, main input, main select, nav a, .row')]
      .filter(visible)
      .filter(element => element.getBoundingClientRect().height < 44)
      .map(element => element.outerHTML.slice(0, 90));
    if (document.documentElement.scrollWidth > innerWidth) failures.push('Horizontal overflow');
    if (document.querySelectorAll('nav [aria-current]').length !== 1) failures.push('Missing active destination');
    if (document.querySelectorAll('main > section:not([hidden])').length !== 1) failures.push('Incorrect screen visibility');
    return failures;
  });
  assert.deepEqual(failures, [], label);
  if (process.env.AXE_PATH) {
    await page.addScriptTag({path: process.env.AXE_PATH});
    const {violations} = await page.evaluate(() => axe.run({
      runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}
    }));
    assert.deepEqual(violations.map(({id, nodes}) => [id, nodes.map(node => node.target)]), [], label);
  }
}

async function verifyViewport(browser, width) {
  const context = await browser.newContext({viewport: {width, height: 720}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(handbook.href);
  const screen = id => page.locator('#' + id);
  const heading = name => page.getByRole('heading', {name, exact: true});
  const search = page.getByRole('searchbox');
  const filter = page.getByLabel('Category', {exact: true});
  const results = page.locator('#results li');

  assert.deepEqual(await page.locator('[data-standard]').evaluateAll(entries =>
    entries.map(entry => [entry.dataset.standard, entry.querySelector('.requirement').textContent])
  ), expected);
  assert.equal(new Set(expected.map(([id]) => id)).size, expected.length);
  const unresolvedLinks = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.hash)
  );
  assert.deepEqual(unresolvedLinks, []);
  assert.equal(await page.locator('[title]').count(), 0);
  assert.equal(await page.locator('#browse .rows').first().locator('li').count(), 8);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to Content');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  await audit(page, 'Browse');

  await page.getByRole('link', {name: /Shared Component Standards/}).click();
  await heading('Shared Component Standards').waitFor();
  const categoryLink = page.locator('#kb-14 a');
  await categoryLink.click();
  await heading('KB-14 · Backspace Icon').waitFor();
  await page.getByRole('link', {name: /Return to Category/}).click();
  await categoryLink.waitFor();
  assert.equal(await categoryLink.evaluate(link => document.activeElement === link), true);

  await page.getByRole('link', {name: 'Search', exact: true}).click();
  await search.fill('kb-14');
  assert.equal(await results.count(), 1);
  assert.match(await results.first().innerText(), /KB-14.*Backspace/s);
  await audit(page, 'Search');
  await search.fill('Undo');
  assert((await results.count()) >= 2);
  assert.match(await results.allTextContents().then(items => items.join(' ')), /KB-17.*REC-02/s);
  await search.fill('color');
  assert((await results.count()) >= 3);
  await filter.selectOption('accessibility');
  assert.equal(await results.count(), 1);
  await results.first().getByRole('link').click();
  await heading('A11Y-05 · Non-Color States').waitFor();
  await page.getByRole('link', {name: /Return to Search/}).click();
  await search.waitFor();
  assert.equal(await search.inputValue(), 'color');
  assert.equal(await filter.inputValue(), 'accessibility');
  assert.equal(await results.first().getByRole('link').evaluate(link => document.activeElement === link), true);
  await search.fill('qsdf no results');
  await screen('empty').waitFor();
  assert.equal(await screen('count').textContent(), '0 standards found.');
  await page.getByRole('button', {name: 'Clear', exact: true}).click();
  assert.equal(await search.inputValue(), '');
  assert.equal(await results.count(), 18);

  await page.goto(new URL('#kb-14', handbook).href);
  await heading('KB-14 · Backspace Icon').waitFor();
  assert.match(await screen('detail-requirement').textContent(), /Backspace ⌫/);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], {origin: handbook.origin});
  await page.getByRole('button', {name: 'Copy Standard'}).click();
  await page.waitForFunction(() => document.querySelector('#copy-status').textContent === 'Standard copied.');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()),
    'KB-14 · Backspace Icon\n\n' + expected.find(([id]) => id === 'KB-14')[1]);
  await page.getByRole('button', {name: 'Copy Link'}).click();
  await page.waitForFunction(() => document.querySelector('#copy-status').textContent === 'Link copied.');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), new URL('#kb-14', handbook).href);
  await audit(page, 'Standard Detail');

  await page.getByRole('link', {name: 'Changelog', exact: true}).click();
  await heading('Standards Changelog').waitFor();
  assert.match(await screen('changelog').innerText(), /2026-12-08.*Light and Dark/s);
  await audit(page, 'Changelog');
  await page.getByRole('link', {name: /approved future Light and Dark requirement/}).click();
  await heading('Approved Future Appearance').waitFor();

  await page.getByRole('link', {name: 'Browse', exact: true}).click();
  await page.getByRole('link', {name: /Module Documentation/}).click();
  await page.getByRole('link', {name: 'Quick Greek', exact: true}).click();
  await heading('Product Requirements').waitFor();
  const pageText = await page.locator('main').textContent();
  for (const excluded of ['External Usability Findings', 'Targeted usability patch', 'v1.0 Repository Integration Notes', 'two classmates', 'Architecture']) {
    if (excluded === 'Architecture') {
      assert.equal(await screen('quick-greek').getByRole('heading', {name: excluded, exact: true, includeHidden: true}).count(), 0);
    } else {
      assert(!pageText.includes(excluded), excluded);
    }
  }
  await page.getByRole('link', {name: 'Browse', exact: true}).click();
  await page.getByRole('link', {name: /Future Exploration/}).click();
  await heading('Mega Kleos').waitFor();
  await audit(page, 'Future Exploration');
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`Handbook content, navigation, search, copy, and accessibility checks passed at ${width}px`);
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const width of [320, 390, 1280]) await verifyViewport(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
