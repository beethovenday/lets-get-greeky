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
  for (const control of await page.locator('nav:visible button:visible').all()) {
    const rect = await control.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(rect.height >= 44 && rect.width >= 44, JSON.stringify(rect));
    assert.ok(rect.x >= 0 && rect.x + rect.width <= viewport.width);
    assert.ok(rect.y >= 0 && rect.y + rect.height <= viewport.height);
  }
}

const bounds = page => page.locator('.choices button').evaluateAll(buttons => buttons.map(button => {
  const { x, y, width, height } = button.getBoundingClientRect();
  return [x + scrollX, y + scrollY, width, height];
}));

async function caseRows(page) {
  const rows = await page.locator('.case-choices button').evaluateAll(buttons => buttons.map(button => {
    const { x, y, width, height } = button.getBoundingClientRect();
    return { value: button.dataset.value, x, y, width, height, bankWidth: button.parentElement.getBoundingClientRect().width };
  }));
  assert.deepEqual(rows.map(row => row.value), ['Nominative', 'Genitive', 'Dative', 'Accusative', 'Vocative']);
  assert.ok(rows.every((row, i) => row.height >= 44 && row.width === row.bankWidth &&
    row.x === rows[0].x && (!i || row.y >= rows[i - 1].y + rows[i - 1].height)));
}

async function resultInView(page, first, last) {
  await page.waitForFunction(({ first, last }) => {
    const start = document.querySelector(first).getBoundingClientRect();
    const end = document.querySelector(last).getBoundingClientRect();
    return start.top >= 0 && end.bottom <= document.querySelector('.practice-nav').getBoundingClientRect().top;
  }, { first, last });
}

async function checkWithoutScrolling(page) {
  const check = button(page, 'Check Parsing');
  await check.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await check.click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  assert.equal(await page.evaluate(() => scrollY), before);
}

async function quickGreek(browser) {
  const errors = [];
  for (const width of [320, 375, 390, 430, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: width < 500, hasTouch: width < 500 });
    page.on('pageerror', error => errors.push(error));
    await page.addInitScript(() => { Math.random = () => .999; });
    page.on('dialog', dialog => dialog.accept());
    await page.goto(new URL('quick-greek/', base).href);
    assert.equal(await heading(page, 'Quick Greek').count(), 1);
    assert.equal(await page.locator('[data-app-version]').textContent(), 'v0.9.4');
    await layout(page);
    assert.deepEqual(await page.locator('#app h2').allTextContents(), ['Quick Start', 'Customize Practice', 'Focused Practice']);
    await button(page, 'Start Mixed Practice').click();
    assert.equal(await heading(page, 'Rapid Recognition').count(), 1);
    await layout(page);
    assert.ok(await button(page, 'Previous').isDisabled());
    assert.ok(await button(page, 'Quick Greek').isVisible());
    assert(await page.getByRole('link', { name: 'Let’s Get Greeky Home', exact: true }).isVisible());
    assert(await page.locator('.site-brand img:nth-child(2)').isVisible());
    const navButtons = await page.locator('nav:visible button:visible').all();
    assert.equal(navButtons.length, 2);
    assert.equal((await navButtons[0].boundingBox()).y, (await navButtons[1].boundingBox()).y);
    if (width === 320 && process.env.GREEK_SCREENSHOT_DIR) {
      await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-footer.png` });
    }
    assert.equal(await page.locator('.counter').count(), 0);
    assert.equal(await page.locator('[lang=grc]').first().textContent(), 'ἐπαιδεύθησαν');
    assert.deepEqual(await page.locator('.choices button').evaluateAll(buttons => buttons.map(button => button.dataset.value)),
      ['Active', 'Middle', 'Passive']);
    const recognitionBounds = await bounds(page);
    await page.locator('[data-value=Active]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.feedback.incorrect').textContent(), 'The selected voice does not match this form.');
    assert.deepEqual(await bounds(page), recognitionBounds);
    await layout(page);
    await button(page, 'Next Question').click();
    await button(page, 'Next Question').click();
    await button(page, 'Previous').click();
    assert.equal(await page.locator('[aria-pressed=true]').count(), 0);
    await button(page, 'Previous').click();
    assert.equal(await page.locator('[aria-pressed=true]').getAttribute('data-value'), 'Active');
    await button(page, 'Passive').click();
    assert.match(await page.locator('.feedback.correct').textContent(), /-θη-/);
    await button(page, 'Quick Greek').click();
    for (const focus of ['Ending Patterns', 'Rapid Recognition', 'Complete Parsing', 'Find the Intruder']) {
      await button(page, focus).click();
      await layout(page);
      if (focus === 'Complete Parsing' && width === 390 && process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-parsing.png` });
      }
      await button(page, 'Quick Greek').click();
    }
    if (width === 320 || width === 390) {
      if (width === 320) await page.emulateMedia({ reducedMotion: 'reduce' });
      await button(page, 'Customize Practice').click();
      await layout(page);
      const settings = page.locator('#practice-settings');
      const checkedCount = name => settings.locator(`input[name=${name}]:checked`).count();
      const initialTopics = await checkedCount('topic');
      const initialKinds = await checkedCount('kind');
      await button(page, 'Clear All Grammatical Topics').click();
      assert.equal(await checkedCount('topic'), 0);
      assert.equal(await checkedCount('kind'), initialKinds);
      assert.equal(await button(page, 'Start Practice').isDisabled(), true);
      assert.match(await page.locator('#config-error').textContent(), /Choose compatible/);
      await button(page, 'Select All Grammatical Topics').click();
      assert.equal(await checkedCount('topic'), initialTopics);
      await button(page, 'Clear All Question Types').click();
      assert.equal(await checkedCount('kind'), 0);
      assert.equal(await checkedCount('topic'), initialTopics);
      assert.equal(await button(page, 'Start Practice').isDisabled(), true);
      await button(page, 'Select All Question Types').click();
      assert.equal(await checkedCount('kind'), initialKinds);
      assert.equal(await button(page, 'Start Practice').isEnabled(), true);
      await settings.locator('input[name=kind]').first().uncheck();
      assert.ok(await button(page, 'Select All Question Types').isVisible());
      await page.locator('#length').scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => scrollY > 0));
      const backControl = await button(page, 'Quick Greek').boundingBox();
      assert.ok(backControl.y >= 0 && backControl.y + backControl.height < 65);
      const lengthControl = await page.locator('#length').boundingBox();
      const footer = await page.locator('.config-footer').boundingBox();
      assert.ok(lengthControl.y >= 60 && lengthControl.y + lengthControl.height <= footer.y);
      await layout(page);
      if (process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-custom-${width}.png` });
      }
      await button(page, 'Quick Greek').click();
      assert.ok(await heading(page, 'Quick Start').isVisible());
      await customize(page, ['nouns'], ['reconstruct'], '5');
      assert.equal(await button(page, 'Start Practice').isDisabled(), true);
      await page.locator('input[value=parsing]').check();
      await button(page, 'Start Practice').click();
      assert.equal(await page.locator('.counter').textContent(), 'Question 1 of 5');
      assert.equal(await heading(page, 'Case').count(), 1);
      assert.equal(await heading(page, 'Verb Type').count(), 0);
      await button(page, 'Masculine').click();
      await button(page, 'Dative').click();
      assert.equal(await page.locator('.feedback.correct').textContent(), '');
      assert.equal(await page.locator('[data-value=Masculine]').getAttribute('data-feedback'), 'correct');
      assert.equal(await page.locator('.feedback.incorrect').count(), 1);
      assert.deepEqual(await page.locator('[aria-labelledby=label-case] button').evaluateAll(
        buttons => buttons.map(button => button.dataset.value)), ['Nominative', 'Genitive', 'Dative', 'Accusative', 'Vocative']);
      await button(page, 'Accusative').click();
      await button(page, 'Plural').click();
      assert.match(await page.locator('.panel > .feedback.correct').textContent(), /Parsing complete/);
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
      await button(page, 'Quick Greek').click();
      await customize(page, ['nouns'], ['rapid']);
      await button(page, 'Start Practice').click();
      await caseRows(page);
      const rapidCaseBounds = await bounds(page);
      await button(page, 'Genitive').click();
      assert.deepEqual(await bounds(page), rapidCaseBounds);
      await button(page, 'Quick Greek').click();
      await customize(page, ['nonfinite'], ['parsing']);
      await button(page, 'Start Practice').click();
      assert.equal(await page.locator('.stimulus').textContent(), 'λύειν');
      assert.equal(await page.locator('[data-value=Imperfect]').count(), 0);
      await button(page, 'Next Question').click();
      assert.equal(await page.locator('.stimulus').textContent(), 'λῦσαι');
      assert.equal(await page.locator('.context').count(), 0);
      assert.equal(await page.locator('[data-value=Imperfect]').count(), 0);
      const progress = page.locator('.answer-progress');
      const forward = page.locator('[data-action=next]');
      assert.match(await progress.textContent(), /Expected answers: 2/);
      assert.ok(await heading(page, 'Multiple Valid Parsings').isVisible());
      if (width === 390 && process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-guidance.png` });
      }
      await button(page, 'Got It').click();
      assert.equal(await heading(page, 'Multiple Valid Parsings').isVisible(), false);
      assert.match(await progress.textContent(), /0 of 2/);
      assert.equal(await forward.textContent(), 'Continue');
      assert.equal(await forward.evaluate(button => button.classList.contains('primary')), false);
      await button(page, 'Continue').click();
      assert.equal(await page.locator('.stimulus').textContent(), 'παιδευθέντες');
      assert.equal(await page.locator('.context').count(), 0);
      await caseRows(page);
      const draftChoice = (key, value) => page.locator(`[data-answer=${key}][data-value="${value}"]`);
      const parsingBounds = await bounds(page);
      await draftChoice('case', 'Vocative').click();
      assert.deepEqual(await bounds(page), parsingBounds);
      assert.equal(await page.locator('.parse-slot').count(), 2);
      for (const value of ['Aorist', 'Passive', 'Masculine', 'Plural', 'Participle']) await button(page, value).click();
      await button(page, 'Check Parsing').click();
      await resultInView(page, '#active-parsing', '.parse-slot[aria-current] .choices button');
      assert.equal(await page.locator('#active-parsing').evaluate(element => document.activeElement === element), true);
      assert.equal(await page.locator('.parse-slot[aria-current] .feedback').textContent(), '');
      assert.match(await progress.textContent(), /1 of 2/);
      assert.match(await progress.textContent(), /1 more answer remains/);
      assert.match(await page.locator('.parse-summary').textContent(), /Vocative/);
      assert.equal(await draftChoice('case', 'Vocative').getAttribute('aria-pressed'), 'true');
      await button(page, 'Help').click();
      await button(page, 'Close Guidance').click();
      assert.equal(await draftChoice('case', 'Vocative').getAttribute('aria-pressed'), 'true');
      await draftChoice('case', 'Nominative').click();
      await button(page, 'Continue').click();
      await button(page, 'Previous').click();
      assert.equal(await draftChoice('case', 'Nominative').getAttribute('aria-pressed'), 'true');
      assert.match(await progress.textContent(), /1 of 2/);
      await button(page, 'Check Parsing').click();
      assert.match(await progress.textContent(), /2 of 2/);
      assert.match(await progress.textContent(), /Question complete/);
      assert.equal(await forward.textContent(), 'Next Question');
      await resultInView(page, '.answer-progress', '.parse-slot:last-child');
      await page.waitForFunction(() => document.activeElement.matches('.answer-progress'));
      await layout(page);
      if (process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-parsing-slots-${width}.png` });
      }
      await button(page, 'Quick Greek').click();
      await customize(page, ['verbs'], ['parsing']);
      await button(page, 'Start Practice').click();
      for (let i = 0; i < 3; i++) await button(page, 'Next Question').click();
      assert.equal(await page.locator('.stimulus').textContent(), 'ἔλαβον');
      assert.equal(await heading(page, 'Multiple Valid Parsings').isVisible(), false);
      await page.reload();
      assert.equal(await page.locator('.stimulus').textContent(), 'ἔλαβον');
      assert.equal(await heading(page, 'Multiple Valid Parsings').isVisible(), false);
      for (const value of ['First', 'Plural', 'Aorist', 'Indicative', 'Active']) await button(page, value).click();
      const invalidParsingBounds = await bounds(page);
      await checkWithoutScrolling(page);
      assert.deepEqual(await bounds(page), invalidParsingBounds);
      assert.match(await page.locator('.parse-slot .feedback').textContent(), /does not match a valid parsing/);
      assert.equal(await draftChoice('number', 'Plural').getAttribute('aria-pressed'), 'true');
      await button(page, 'Singular').click();
      await button(page, 'Check Parsing').click();
      await resultInView(page, '#active-parsing', '.parse-slot[aria-current] .choices button');
      await checkWithoutScrolling(page);
      assert.match(await page.locator('.parse-slot .feedback').textContent(), /already identified/);
      assert.match(await progress.textContent(), /1 of 2/);
      await button(page, 'Third').click();
      await button(page, 'Plural').click();
      await button(page, 'Check Parsing').click();
      assert.equal(await page.locator('.parse-summary').count(), 2);
      await button(page, 'Quick Greek').click();
      await customize(page, ['verbs'], ['rapid']);
      await button(page, 'Start Practice').click();
      for (let i = 0; i < 2; i++) await button(page, 'Next Question').click();
      assert.equal(await page.locator('.stimulus').textContent(), 'λύουσιν');
      assert.equal(await button(page, 'Check Answers').count(), 0);
      assert.match(await progress.textContent(), /0 of 2/);
      const multiBounds = await bounds(page);
      await button(page, 'Finite Verb').click();
      assert.deepEqual(await bounds(page), multiBounds);
      assert.equal(await page.locator('.feedback.correct').count(), 0);
      assert.match(await page.locator('#announcement').textContent(), /Correct answer identified/);
      assert.match(await progress.textContent(), /1 more answer remains/);
      assert.equal(await page.locator('.progress-segments .filled').count(), 1);
      await button(page, 'Infinitive').click();
      assert.equal(await page.locator('[data-value="Finite verb"]').getAttribute('data-feedback'), 'correct');
      assert.equal(await page.locator('[data-value=Infinitive]').getAttribute('data-feedback'), 'incorrect');
      await button(page, 'Continue').click();
      await button(page, 'Previous').click();
      assert.match(await page.locator('.feedback.incorrect').textContent(), /selected verb type does not match/);
      assert.match(await progress.textContent(), /1 of 2/);
      await button(page, 'Participle').click();
      assert.match(await progress.textContent(), /Question complete/);
      assert.equal(await forward.textContent(), 'Next Question');
      assert.deepEqual(await bounds(page), multiBounds);
      assert.equal(await page.locator('button[data-feedback=correct]').count(), 2);
      await button(page, 'Quick Greek').click();
      await customize(page, ['verb-endings'], ['reconstruct']);
      await button(page, 'Start Practice').click();
      await page.locator('[data-value="-εις"]').click();
      assert.equal(await page.locator('.feedback.incorrect').count(), 1);
      assert.match(await page.locator('[aria-current=step]').textContent(), /First/);
      await page.locator('[data-value="-ω"]').click();
      assert.match(await page.locator('[aria-current=step]').textContent(), /Second/);
      assert.equal(await page.locator('.paradigm-columns').count(), 0);
      // The shuffled deck visits a different paradigm next.
      await button(page, 'Next Question').click();
      assert.match(await page.locator('.context').textContent(), /Imperfect/);
      assert.equal(await page.locator('.paradigm-columns h3').allTextContents().then(labels => labels.join('/')), 'Singular/Plural');
      const active = page.locator('[aria-current=step]');
      assert.equal(await active.locator('..').locator('..').getAttribute('aria-label'), 'Singular');
      const repeated = page.locator('[data-value="-ον"]');
      assert.equal(await repeated.count(), 2);
      assert.notEqual(await repeated.first().getAttribute('data-instance'), await repeated.last().getAttribute('data-instance'));
      if (process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-paradigm.png` });
      }
      const reconstructionBounds = await bounds(page);
      const rowHeights = async () => page.locator('.paradigm-columns li').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height));
      const initialHeights = await rowHeights();
      assert.deepEqual(initialHeights.slice(0, 3), initialHeights.slice(3));
      await repeated.last().click();
      assert.deepEqual(await bounds(page), reconstructionBounds);
      assert.deepEqual(await rowHeights(), initialHeights);
      assert.equal(await repeated.last().getAttribute('aria-disabled'), 'true');
      assert.equal(await repeated.first().getAttribute('aria-disabled'), null);
      for (const ending of ['-ες', '-ε(ν)']) await page.locator(`[data-value="${ending}"]`).click();
      assert.equal(await active.locator('..').locator('..').getAttribute('aria-label'), 'Plural');
      assert.match(await active.textContent(), /First/);
      for (const ending of ['-ομεν', '-ετε']) await page.locator(`[data-value="${ending}"]`).click();
      await repeated.first().click();
      assert.equal(await repeated.first().getAttribute('aria-disabled'), 'true');
      assert.equal(await active.count(), 0);
      assert.deepEqual(await bounds(page), reconstructionBounds);
      await button(page, 'Previous').click();
      await button(page, 'Next Question').click();
      assert.deepEqual(await bounds(page), reconstructionBounds);
      await button(page, 'Quick Greek').click();
      await customize(page, ['declension-endings'], ['complete']);
      await button(page, 'Start Practice').click();
      await button(page, 'Next Question').click();
      assert.match(await page.locator('.context').textContent(), /Second Declension — Plural/);
      assert.equal(await page.locator('.stimulus').textContent(), 'λόγος');
      assert.equal(await page.locator('.choices').count(), 1);
      assert.deepEqual(await page.locator('.slot-rows strong').allTextContents(),
        ['Nominative', 'Genitive', 'Dative', 'Accusative', 'Vocative']);
      const completionBounds = await bounds(page);
      assert.match(await active.textContent(), /Genitive/);
      await button(page, 'Accusative, blank').click();
      await page.locator('[data-value="-ων"]').click();
      assert.match(await active.textContent(), /Accusative/);
      await page.locator('[data-value="-ους"]').click();
      assert.match(await active.textContent(), /Genitive/);
      assert.equal(await button(page, 'Accusative, blank').count(), 0);
      assert.deepEqual(await bounds(page), completionBounds);
      await button(page, 'Previous').click();
      await button(page, 'Next Question').click();
      assert.match(await active.textContent(), /Genitive/);
      assert.deepEqual(await bounds(page), completionBounds);
      await page.locator('[data-value="-ων"]').click();
      assert.match(await page.locator('.feedback.correct').textContent(), /filled in all/);
      assert.deepEqual(await bounds(page), completionBounds);
      if (process.env.GREEK_SCREENSHOT_DIR) {
        await page.screenshot({ path: `${process.env.GREEK_SCREENSHOT_DIR}/greek-complete.png` });
      }
      await button(page, 'Quick Greek').click();
      await customize(page, ['agreement'], ['shared']);
      await button(page, 'Start Practice').click();
      await button(page, 'Dative').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'Quick Greek').click();
      await customize(page, ['verb-endings'], ['corresponding']);
      await button(page, 'Start Practice').click();
      assert.deepEqual(await page.locator('.relationship dt').allTextContents(), ['Second Singular', 'Second Plural']);
      assert.equal(await page.locator('.relationship-target dd').textContent(), '?');
      await button(page, '-ει').click();
      assert.equal(await page.locator('.relationship-target dd').textContent(), '?');
      await button(page, '-ετε').click();
      assert.equal(await page.locator('.relationship-target dd').textContent(), '-ετε');
      await button(page, 'Next Question').click();
      await button(page, 'Previous').click();
      assert.equal(await page.locator('.relationship-target dd').textContent(), '-ετε');
      await button(page, 'Quick Greek').click();
      await customize(page, ['agreement'], ['corresponding']);
      await button(page, 'Start Practice').click();
      await button(page, 'τούς').click();
      assert.equal(await page.locator('.feedback.correct').count(), 1);
      await button(page, 'Quick Greek').click();
      await button(page, 'Find the Intruder').click();
      assert.equal(await page.locator('.grammatical-target').textContent(), 'Participles');
      assert.equal(await page.locator('.prompt').textContent(), 'Which form doesn’t belong?');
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
  await page.goto(new URL("principal-parts.html", base).href);
  assert.match(await page.title(), /Principal Parts Lab/);
  await page.locator('#target-verbs > summary').click();
  await page.locator('#verb-selection').getByRole('button', { name: 'Clear', exact: true }).click();
  await page.locator('#verbs input').first().check();
  await page.locator('#mode-configuration > summary').click();
  await page.locator('[name=presentation][value=full]').check();
  await button(page, 'Start Practice').click();
  const answer = page.locator('#session input[type=text]').first();
  await answer.tap();
  await page.locator('#keyboard').waitFor({state: 'visible', timeout: 8000});
  await page.locator('#keyboard .keyrow button').first().click();
  assert.ok(await answer.inputValue());
  await page.locator('#keyboard [aria-label=Backspace]').click();
  assert.equal(await answer.inputValue(), '');
  await page.locator('#keyboard [data-action=hide]').click();
  await button(page, 'Submit').click();
  assert.equal(await page.locator('#confirmation-submit').isVisible(), true);
  await button(page, 'Submit Anyway').click();
  assert.equal(await page.locator('#session-results').isVisible(), true);
  await page.reload();
  await page.locator('#practice-modes-back').click();
  await page.locator('#target-verbs > summary').click();
  await page.locator('#verb-selection').getByRole('button', { name: 'Clear', exact: true }).click();
  await page.locator('#verbs input').first().check();
  await button(page, 'Reveal Cards').click();
  await button(page, 'Start Practice').click();
  await button(page, 'Reveal All').click();
  assert.ok(await page.locator('.reveal-row[aria-expanded=true]').count());
  await button(page, 'Got It').click();
  assert.equal(await page.locator('#session-results').isVisible(), true);
  assert.match(await page.locator('#result-actions').textContent(), /Unsorted: 0/);
  assert.equal(await heading(page, 'Study Round Complete').count(), 1);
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
