const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/lets-get-greeky/';
const executablePath = process.env.CHROMIUM_PATH;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true });

async function customize(page, topics, kinds, length = '') {
  await button(page, 'Customize Practice').click();
  for (const [field, values] of [['topic', topics], ['kind', kinds]]) {
    for (const option of await page.locator(`input[name=${field}]`).all()) {
      await option.setChecked(values.includes(await option.getAttribute('value')));
    }
  }
  await page.selectOption('#length', length);
}

async function layout(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  for (const control of await page.locator('nav button').all()) {
    const rect = await control.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(rect.height >= 44 && rect.width >= 44, JSON.stringify(rect));
    assert.ok(rect.x >= 0 && rect.x + rect.width <= viewport.width);
    assert.ok(rect.y >= 0 && rect.y + rect.height <= viewport.height);
  }
}

async function quickGreek(browser) {
  const errors = [];
  for (const width of [320, 375, 390, 430, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: width < 500, hasTouch: width < 500 });
    page.on('pageerror', error => errors.push(error));
    await page.addInitScript(() => { Math.random = () => .999; });
    await page.goto(new URL('quick-greek/', base).href);
    assert.equal(await heading(page, 'Quick Greek').count(), 1);
    await layout(page);
    await button(page, 'Start Practice').click();
    assert.equal(await heading(page, 'Rapid Recognition').count(), 1);
    await layout(page);
    assert.equal(await page.locator('.counter').count(), 0);
    assert.equal(await page.locator('[lang=grc]').first().textContent(), 'ἐπαιδεύθησαν');
    await page.locator('[data-value=Active]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.feedback.incorrect').textContent(), 'Try another answer.');
    await layout(page);
    await button(page, 'Next Question').click();
    await button(page, 'Skip').click();
    await button(page, 'Previous').click();
    assert.ok(await page.getByText('You skipped this question.').isVisible());
    await button(page, 'Previous').click();
    assert.equal(await page.locator('[aria-pressed=true]').getAttribute('data-value'), 'Active');
    await button(page, 'Passive').click();
    assert.match(await page.locator('.feedback.correct').textContent(), /-θη-/);
    await button(page, 'End Session').click();
    for (const focus of ['Ending Patterns', 'Rapid Recognition', 'Complete Parsing', 'Find the Intruder']) {
      await button(page, focus).click();
      await layout(page);
      if (focus === 'Complete Parsing' && width === 390 && process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-parsing.png` });
      }
      await button(page, 'End Session').click();
    }
    if (width === 390) {
      await customize(page, ['nouns'], ['reconstruct'], '5');
      assert.equal(await button(page, 'Start Practice').isDisabled(), true);
      await page.locator('input[value=parsing]').check();
      await button(page, 'Start Practice').click();
      assert.equal(await page.locator('.counter').textContent(), 'Question 1 of 5');
      assert.equal(await heading(page, 'Case').count(), 1);
      assert.equal(await heading(page, 'Verb Type').count(), 0);
      await button(page, 'Masculine').click();
      await button(page, 'Dative').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      assert.equal(await page.locator('.feedback.incorrect').count(), 1);
      for (let i = 2; i <= 5; ++i) {
        await button(page, 'Next Question').click();
        assert.equal(await page.locator('.counter').textContent(), `Question ${i} of 5`);
      }
      await button(page, 'Finish Practice').click();
      assert.equal(await heading(page, 'Practice Complete').count(), 1);
      await button(page, 'Back to Quick Greek').click();
      await button(page, 'Customize Practice').click();
      assert.equal(await page.locator('#length').inputValue(), '5');
      assert.equal(await page.locator('input[value=nouns]').isChecked(), true);
      await button(page, 'Back').click();
      await customize(page, ['pronouns'], ['rapid']);
      await button(page, 'Start Practice').click();
      // The first pronoun offers a single case, the second has two valid genders.
      await button(page, 'Next Question').click();
      await button(page, 'Masculine').click();
      assert.equal(await page.locator('.feedback').textContent(), '');
      await button(page, 'Check Answers').click();
      assert.equal(await page.locator('.feedback.incorrect').count(), 1);
      await button(page, 'Neuter').click();
      await button(page, 'Check Answers').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'End Session').click();
      await customize(page, ['verb-endings'], ['reconstruct']);
      await button(page, 'Start Practice').click();
      await page.locator('[data-value="-εις"]').click();
      assert.equal(await page.locator('.feedback.incorrect').count(), 1);
      assert.match(await page.locator('[aria-current=step]').textContent(), /First Singular/);
      await page.locator('[data-value="-ω"]').click();
      assert.match(await page.locator('[aria-current=step]').textContent(), /Second Singular/);
      await button(page, 'End Session').click();
      await customize(page, ['verb-endings'], ['complete']);
      await button(page, 'Start Practice').click();
      await page.locator('[data-value="-εις"]').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'End Session').click();
      await customize(page, ['agreement'], ['shared']);
      await button(page, 'Start Practice').click();
      await button(page, 'Dative').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'End Session').click();
      await customize(page, ['agreement'], ['corresponding']);
      await button(page, 'Start Practice').click();
      await button(page, 'τούς').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'End Session').click();
      await button(page, 'Find the Intruder').click();
      await button(page, 'λῦσαι').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
    }
    console.log(`Quick Greek browser checks at ${width}px passed`);
    await page.close();
  }
  assert.deepEqual(errors, []);
}

async function principalParts(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 740 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto(base);
  assert.match(await page.title(), /Principal Parts Lab/);
  await page.locator('#setup details').first().getByRole('button', { name: 'Clear', exact: true }).click();
  await page.locator('#verbs input').first().check();
  await page.locator('summary').filter({ hasText: 'Practice Mode' }).click();
  await page.selectOption('#presentation', 'full');
  await button(page, 'Start Practice').click();
  const answer = page.locator('#session input[type=text]').first();
  await answer.click();
  assert.equal(await page.locator('#keyboard').isVisible(), true);
  await page.locator('#keyboard .keyrow button').first().click();
  assert.ok(await answer.inputValue());
  await page.locator('#keyboard [aria-label=Backspace]').click();
  assert.equal(await answer.inputValue(), '');
  await page.locator('#keyboard [data-action=hide]').click();
  await button(page, 'Check Answers').click();
  assert.equal(await page.locator('#confirmation-submit').isVisible(), true);
  await button(page, 'Submit Anyway').click();
  assert.equal(await page.locator('#session-results').isVisible(), true);
  await page.reload();
  await page.locator('#setup details').first().getByRole('button', { name: 'Clear', exact: true }).click();
  await page.locator('#verbs input').first().check();
  await page.locator('summary').filter({ hasText: 'Practice Mode' }).click();
  await page.locator('input[value=reveal]').check();
  await button(page, 'Start Practice').click();
  await button(page, 'Reveal All').click();
  assert.ok(await page.locator('.reveal-row[aria-expanded=true]').count());
  await button(page, 'Got It').click();
  assert.equal(await page.locator('#session-results').isVisible(), true);
  assert.deepEqual(errors, []);
  console.log('Principal Parts Lab worksheet, Greek keyboard, submission, and reveal-card smoke checks passed');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath });
  try {
    await quickGreek(browser);
    await principalParts(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
