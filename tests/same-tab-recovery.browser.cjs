const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const url = path => new URL(path, base).href;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url('quick-greek/?practice=launch'));
    await page.locator('#question-heading').waitFor();
    const snapshot = async () => page.evaluate(() => JSON.parse(sessionStorage.getItem('lgg.quick-greek.round.v1')).round);
    const initial = await snapshot();
    const answer = page.locator('button[data-answer]:enabled').first();
    if (await answer.count()) await answer.click();
    const saved = await snapshot();
    assert.equal(saved.entries[0].question, initial.entries[0].question);
    await page.goto(url(''));
    await page.goBack();
    assert.deepEqual(await snapshot(), saved);
    await page.goForward();
    await page.goto(url('quick-greek/'));
    await page.getByRole('button', {name: 'Resume Practice', exact: true}).waitFor();
    page.once('dialog', dialog => dialog.dismiss());
    await page.getByRole('button', {name: 'Start Mixed Practice', exact: true}).click();
    assert.deepEqual(await snapshot(), saved);
    await page.getByRole('button', {name: 'Resume Practice', exact: true}).click();
    await page.reload();
    await page.locator('#question-heading').waitFor();
    assert.deepEqual(await snapshot(), saved);

    for (const mode of ['reveal', 'worksheet', 'target', 'reverse']) {
      await page.goto(url('principal-parts.html?mode=' + mode));
      assert.equal(await page.locator('[data-mode=' + mode + ']').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#session').isVisible(), false);
    }
    await page.getByRole('button', {name: 'Start Practice', exact: true}).click();
    await page.locator('#practice input').first().fill('δοκιμή');
    const order = await page.evaluate(() => questions);
    await page.goto(url('principal-parts.html?mode=worksheet'));
    assert.equal(await page.locator('[data-mode=worksheet]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#session').isVisible(), false);
    await page.getByRole('button', {name: 'Start Practice', exact: true}).click();
    await page.locator('#confirmation-cancel').click();
    await page.getByRole('button', {name: 'Resume Practice', exact: true}).click();
    assert.equal(await page.locator('#practice input').first().inputValue(), 'δοκιμή');
    assert.deepEqual(await page.evaluate(() => questions), order);
    await page.goto(url('quick-greek/?practice=resume'));
    assert.deepEqual(await snapshot(), saved);
    await page.goto(url('principal-parts.html'));
    await page.getByRole('button', {name: 'Resume Practice', exact: true}).click();
    assert.equal(await page.locator('#practice input').first().inputValue(), 'δοκιμή');
    await page.reload();
    assert.equal(await page.locator('#practice input').first().inputValue(), 'δοκιμή');
    await page.locator('#progress-review > summary').click();
    await page.locator('#progress-review [data-card]').last().click();
    await page.getByRole('button', {name: 'Submit', exact: true}).click();
    await page.getByRole('button', {name: 'Submit Anyway', exact: true}).click();
    const summary = await page.locator('#result-actions').innerText();
    await page.locator('#result-review-label').click();
    await page.locator('#review-next').click();
    const selection = await page.locator('#review-position').innerText();
    const history = await page.evaluate(() => localStorage.getItem('greeky-history'));
    await page.reload();
    assert.equal(await page.locator('#result-actions').innerText(), summary);
    assert.equal(await page.locator('#review-position').innerText(), selection);
    assert.equal(await page.locator('#result-review').evaluate(el => el.open), true);
    assert.equal(await page.evaluate(() => localStorage.getItem('greeky-history')), history);

    await page.goto(url('principal-parts.html?mode=reveal'));
    await page.getByRole('button', {name: 'Start Practice', exact: true}).click();
    await page.getByRole('button', {name: 'Still Learning', exact: true}).click();
    await page.getByRole('button', {name: 'Reveal All', exact: true}).click();
    const card = await page.locator('#card-title').innerText();
    const shown = await page.locator('.reveal-row[aria-expanded=true]').count();
    assert(shown > 0);
    await page.reload();
    assert.equal(await page.locator('#card-title').innerText(), card);
    assert.equal(await page.locator('.reveal-row[aria-expanded=true]').count(), shown);
    const classificationCount = await page.evaluate(() => study.classifications.size);
    assert.equal(classificationCount, 1);

    await page.goto(url(''));
    await page.evaluate(() => {
      sessionStorage.setItem('lgg.quick-greek.round.v1', '{invalid');
      sessionStorage.setItem('lgg.pp-lab.round.v1', '{invalid');
    });
    await page.goto(url('quick-greek/'));
    assert.equal(await page.getByRole('button', {name: 'Resume Practice', exact: true}).count(), 0);
    await page.goto(url('principal-parts.html?mode=worksheet'));
    assert.equal(await page.locator('#session').isVisible(), false);
    assert.deepEqual(errors, []);
    console.log('Same-tab navigation, reload, setup-only routing and replacement cancellation passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
