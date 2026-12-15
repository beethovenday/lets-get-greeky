const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';

async function verifyGradingLayout(browser, {width, height, scale, appearance}) {
  const page = await browser.newPage({viewport: {width, height}, isMobile: width < 800});
  try {
    await page.addInitScript(theme => localStorage.setItem('greeky.appearance.v1', theme), appearance);
    await page.goto(new URL('principal-parts.html', base).href);
    assert.equal(await page.locator('html').getAttribute('data-appearance'), appearance);
    await page.locator('html').evaluate((element, size) => { element.style.fontSize = size; }, scale);
    await page.locator('#target-verbs > summary').click();
    await page.locator('#mode-configuration > summary').click();
    const grading = page.locator('#grading-settings');
    assert.equal(await page.locator('#target-verbs').getAttribute('open'), '');
    assert(await grading.getByRole('group', {name: 'Accents'}).isVisible());
    assert(await grading.getByRole('group', {name: 'Require Correct Breathing'}).isVisible());

    const measure = () => grading.evaluate(disclosure => {
      const rect = node => {
        const box = node.getBoundingClientRect();
        return {x: box.x + scrollX, y: box.y + scrollY, w: box.width, h: box.height};
      };
      return {
        groups: [...disclosure.querySelectorAll('fieldset')].map(group =>
          [...group.querySelectorAll('label')].map(label => ({
            card: rect(label),
            indicator: rect(label.querySelector('input')),
            text: rect(label.querySelector('span')),
            description: rect(label.querySelector('small')),
            padding: parseFloat(getComputedStyle(label).paddingInlineStart)
          }))
        ),
        contentWidth: disclosure.parentElement.clientWidth -
          parseFloat(getComputedStyle(disclosure.parentElement).paddingInlineStart) -
          parseFloat(getComputedStyle(disclosure.parentElement).paddingInlineEnd)
      };
    });
    const before = await measure();
    for (const group of before.groups) {
      for (const [index, {card, indicator, text, description, padding}] of group.entries()) {
        assert.equal(padding, scale === '150%' ? 15 : 10);
        assert.equal(card.w, before.contentWidth);
        assert(indicator.x >= card.x + padding && indicator.x + indicator.w <= text.x);
        for (const content of [text, description]) {
          assert(content.x + content.w <= card.x + card.w - padding);
          assert(content.y >= card.y && content.y + content.h <= card.y + card.h);
        }
        if (index) {
          const previous = group[index - 1].card;
          assert.equal(card.y - previous.y - previous.h, scale === '150%' ? 9 : 6);
        }
      }
    }
    const alignment = await page.evaluate(() => {
      const selectors = ['#target-verbs > summary', '#verb-selection > summary',
        '#saved-study-sets > summary', '#mode-configuration > summary',
        '#presentation-option label', '#grading-settings fieldset label',
        '.mode-actions .primary'];
      return selectors.map(selector => {
        const {left, right} = document.querySelector(selector).getBoundingClientRect();
        return [left, right];
      });
    });
    for (const bounds of alignment) assert.deepEqual(bounds, alignment[0]);
    const breathing = grading.getByRole('group', {name: 'Require Correct Breathing'});
    const on = breathing.getByRole('radio', {name: 'On'});
    const off = breathing.getByRole('radio', {name: 'Off'});
    const segments = () => breathing.locator('label').evaluateAll(labels => labels.map(label => {
      const {x, width, height} = label.getBoundingClientRect();
      return [x, width, height];
    }));
    const originalSegments = await segments();
    assert(await on.isChecked());
    await on.focus();
    await page.keyboard.press('ArrowRight');
    assert(await off.isChecked());
    assert.deepEqual(await segments(), originalSegments);
    assert.equal(await breathing.locator('label').last().evaluate(el => getComputedStyle(el).fontWeight), '700');

    const defaultAccent = grading.getByRole('radio', {name: /Require an Attempt/});
    const exactAccent = grading.getByRole('radio', {name: /Require Exact Accents/});
    await defaultAccent.focus();
    await page.keyboard.press('ArrowDown');
    assert(await exactAccent.isChecked());
    assert(await exactAccent.evaluate(input => document.activeElement === input));
    await page.keyboard.press('ArrowDown');
    assert(await grading.getByRole('radio', {name: /Ignore Accents/}).isChecked());
    assert.deepEqual(await measure(), before);
    await grading.getByRole('button', {name: 'Restore Default Grading Settings'}).click();
    assert(await defaultAccent.isChecked());
    assert(await on.isChecked());
    assert(await page.locator('#target-verbs').evaluate(details => details.open));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert(await page.locator('#session').isHidden());
  } finally {
    await page.close();
  }
}

async function verify(browser, width) {
  const page = await browser.newPage({viewport: {width, height: 720}, isMobile: true, hasTouch: true});
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const viewport = new EventTarget();
    viewport.scale = 1;
    viewport.offsetTop = 0;
    Object.defineProperty(viewport, 'height', {get: () => viewport.testHeight ?? innerHeight});
    Object.defineProperty(window, 'visualViewport', {value: viewport});
  });
  await page.goto(new URL("principal-parts.html", base).href);
  const id = value => page.locator('#' + value);
  const button = (name, scope = page) => scope.getByRole('button', {name, exact: true});
  const selectMode = mode => id('mode-choices').locator(`[data-mode=${mode}]`).click();
  const field = i => id('a' + i);
  const config = id('mode-configuration');
  const targets = id('target-verbs');
  const openConfig = () => config.locator(':scope > summary').click();
  const start = () => button('Start Practice').click();
  const assertNoOverflow = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const footerButton = name => page.locator('#session-results nav:not([inert])')
    .getByRole('button', {name, exact: true});
  const settledFooter = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  const enable = async (name, value) => page.locator(`[name=${name}][value=${value}]`).check();
  const review = value => page.getByRole('radio', {name: new RegExp('^' + value)}).check();
  const options = () => id('review-options').locator('[data-review-index]').evaluateAll(items =>
    items.map(button => button.firstElementChild.textContent.trimEnd() + ' ' + button.querySelector('[lang=grc]').textContent));
  const result = () => id('result-actions').innerText();

  assert(await targets.evaluate((element, modes) => !!(element.compareDocumentPosition(document.getElementById(modes)) & Node.DOCUMENT_POSITION_FOLLOWING), 'mode-choices'));
  assert.match(await id('study-set-summary').innerText(), /5 verbs.*Definition/);
  await targets.locator(':scope > summary').click();
  await button('Clear', id('verb-selection')).click();
  for (const index of [0, 1, 9]) await id('verbs').locator('input').nth(index).check();
  await targets.locator('summary').filter({hasText:'Principal Parts'}).click();
  for (const part of [3, 4, 5]) await id('parts').locator(`[data-part="${part}"]`).click();
  await id('saved-study-sets').locator('summary').click();
  await id('setname').fill('Review Set');
  await button('Save Set').click();
  await openConfig();
  await page.locator('[name=presentation][value=full]').check();
  await page.locator('[data-binary="shuffle"] label:has([value="off"])').click();
  await enable('accent', 'strict');
  await selectMode('worksheet');
  assert.notEqual(await config.getAttribute('open'), null);
  await selectMode('reveal');
  assert.equal(await config.getAttribute('open'), null);
  assert.notEqual(await targets.getAttribute('open'), null);
  await openConfig();
  assert(await id('grading-settings').isHidden());
  assert(await id('presentation-option').isHidden());
  assert.equal(await id('shuffle').isChecked(), false);
  await selectMode('target');
  await targets.locator(':scope > summary').click();
  assert(await id('target-compatibility').isHidden());
  await targets.locator(':scope > summary').click();
  assert(await id('target-compatibility').isVisible());
  assert.match(await id('target-compatibility').innerText(), /Definition is saved/);
  assert.doesNotMatch(await id('study-set-summary').innerText(), /Definition/);
  await openConfig();
  assert.equal(await id('shuffle').isChecked(), true);
  await page.locator('[data-binary="shuffle"] label:has([value="off"])').click();
  await selectMode('worksheet');
  await openConfig();
  assert.equal(await page.locator('[name=presentation]:checked').inputValue(), 'full');
  assert.equal(await id('shuffle').isChecked(), false);
  assert(await page.locator('[name=accent][value=strict]').isChecked());
  assert.match(await id('study-set-summary').innerText(), /3 verbs · PP2, PP3, Definition/);
  await button('Clear', id('verb-selection')).click();
  await start();
  assert(await id('session').isHidden());
  assert.match(await id('mode-notice').innerText(), /Select verbs/);
  const validation = await id('mode-notice').boundingBox();
  const action = await button('Start Practice').boundingBox();
  assert(validation.y >= 0 && validation.y + validation.height <= action.y);
  assert(action.y + action.height <= page.viewportSize().height);
  await id('saved').selectOption('Review Set');
  await page.evaluate(() => {window.print = () => {window.printed = true;};});
  await button('Print Worksheet + Key').click();
  assert(await page.evaluate(() => window.printed));
  await start();
  assert.equal(await id('practice').locator('input').count(), 9);
  for (const [index, value] of [[0,'ΛΎΣΩ'],[1,'wrong'],[2,'loosen'],[3,'παιδεύσω'],[4,'ἐπαίδευσα'],[5,'educate'],[6,'ἔσομαι']]) await field(index).fill(value);
  await field(7).focus();
  await id('keyboard').getByRole('button', {name:'No Principal Part', exact:true}).click();
  assert.equal(await field(7).inputValue(), '—');
  assert(await field(8).evaluate(el => document.activeElement === el));
  await button('Configure Mode').click();
  assert(await button('Resume Practice').isVisible());
  await start();
  await button('Cancel').click();
  await button('Resume Practice').click();
  assert.equal(await field(1).inputValue(), 'wrong');
  await button('Check Answers').click();
  await button('Review Unanswered').click();
  assert(await field(8).evaluate(el => document.activeElement === el));
  await button('Check Answers').click();
  await button('Submit Anyway').click();
  assert.match(await result(), /5 of 6 forms correct/);
  assert.match(await result(), /Incorrect 1/);
  assert.match(await result(), /Unanswered 0/);
  assert.match(await result(), /2 verbs to review/);
  assert(await id('review-item').isHidden());
  assert(await id('results-compact').evaluate(el => el.inert));
  await id('review-summary').click();
  assert.equal(await id('review-item').locator('article').count(),3);
  assert.match(await id('review-item').innerText(),/ΛΎΣΩ/);
  assert.match(await id('review-item').innerText(),/Expected Answer/);
  assert(await button('Previous Verb').isDisabled());
  assert.deepEqual(await options(), ['1/3 · λύω','2/3 · παιδεύω','3/3 · εἰμί']);
  await button('Next Verb').click();
  await review('Missed Verbs');
  assert.deepEqual(await options(), ['1/2 · λύω','2/2 · εἰμί']);
  assert.equal(await id('review-title').innerText(), 'λύω');
  await id('review-position').click();
  assert.equal(await id('review-position').getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert(await id('review-options').isHidden());
  assert(await id('review-position').evaluate(el => el === document.activeElement));
  await id('review-position').click();
  await id('review-options').locator('[data-review-index="1"]').click();
  assert(await button('Next Verb').isDisabled());
  assert.match(await id('review-item').innerText(), /Left blank/);
  await review('All Verbs');
  assert.equal(await id('review-title').innerText(), 'εἰμί');
  await id('review-position').click();
  await id('review-options').locator('[data-review-index="1"]').click();
  await page.getByRole('checkbox', {name:'Definition Missed'}).check();
  assert.match(await result(), /3 verbs to review/);
  assert.equal(await id('correct-verbs').innerText(), '0');
  await page.getByRole('checkbox', {name:'Definition Missed'}).uncheck();
  assert.equal(await id('correct-verbs').innerText(), '1');
  assert.match(await result(), /2 verbs to review/);
  const magnify = size => page.evaluate(n => document.body.style.fontSize = n, size);
  await magnify('150%');
  await assertNoOverflow();
  await magnify('');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => !document.querySelector('#results-compact').inert);
  assert(await id('results-nav').evaluate(el => el.inert));
  const assertFooterBoundary = () => page.waitForFunction(() => {
    const footer = document.getElementById('results-compact');
    return !footer.inert && Math.abs(footer.getBoundingClientRect().bottom -
      (visualViewport.offsetTop + visualViewport.height)) <= 1;
  });
  // Exercise both contraction and expansion of the visual viewport and an
  // offset change without a resize, as when browser controls move.
  await page.evaluate(() => {
    visualViewport.testHeight = innerHeight - 72;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await assertFooterBoundary();
  await page.evaluate(() => {
    visualViewport.offsetTop = 24;
    visualViewport.dispatchEvent(new Event('scroll'));
  });
  await assertFooterBoundary();
  await page.evaluate(() => {
    visualViewport.testHeight = undefined;
    visualViewport.offsetTop = 0;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await assertFooterBoundary();
  // Exercise a rendering offset in the other direction so the footer can
  // recover when the fixed edge moves above the visible bottom.
  await id('results-compact').evaluate(el => {el.style.transform = 'translateY(-20px)';});
  await page.evaluate(() => visualViewport.dispatchEvent(new Event('scroll')));
  await assertFooterBoundary();
  await id('results-compact').evaluate(el => {el.style.transform = '';});
  await page.evaluate(() => visualViewport.dispatchEvent(new Event('scroll')));
  await assertFooterBoundary();
  assert(await footerButton('Practice Modes').isVisible());
  await footerButton('Practice Modes').focus();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForFunction(() => !document.querySelector('#results-nav').inert);
  assert(await id('results-compact').evaluate(el => el.inert));
  assert(await footerButton('Back to Practice Modes').evaluate(el => el === document.activeElement));
  await page.evaluate(() => window.scrollTo(0, 0));
  await assertFooterBoundary();
  await id('review-summary').click();
  assert(await id('review-item').isHidden());
  await id('review-summary').click();
  assert.equal(await id('review-index').innerText(), '2 of 3');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForFunction(() => !document.querySelector('#results-nav').inert);
  await footerButton('Practice Missed (2 Verbs)').click();
  assert.equal(await id('practice').locator('input').count(),6);
  assert.match(await id('session-title').innerText(), /Worksheet/);
  for (const [index, value] of [[0,'λύσω'],[1,'ἔλυσα'],[2,'loosen'],[3,'ἔσομαι'],[4,'—']]) await field(index).fill(value);
  await button('Check Answers').click();
  await button('Submit Anyway').click();
  await settledFooter();
  await footerButton('Practice Missed (1 Verb)').click();
  assert.equal(await id('practice').locator('input').count(),3);
  for (const [index, value] of [[0,'ἔσομαι'],[1,'—'],[2,'be']]) await field(index).fill(value);
  await button('Check Answers').click();
  assert(await id('review-position').isHidden());
  await id('review-summary').click();
  assert(await page.getByRole('radio', {name:/Missed Verbs/}).isDisabled());
  assert.equal(await footerButton('Practice Missed (1 Verb)').count(),0);
  await settledFooter();
  const restart = await footerButton('Restart Full Set').all();
  assert.equal(restart.length,1);
  await restart[0].click();
  assert.equal(await id('practice').locator('input').count(),9);
  await button('Configure Mode').click();
  await page.reload();
  assert.match(await id('study-set-summary').innerText(),/3 verbs.*Definition/);
  await openConfig();
  assert.equal(await page.locator('[name=presentation]:checked').inputValue(),'full');
  assert.deepEqual(errors, []);
  await page.close();
}

async function recallRetries(browser) {
  for (const mode of ['target', 'reverse']) {
    const page = await browser.newPage({viewport: {width: 390, height: 720}});
    await page.goto(new URL("principal-parts.html", base).href);
    const click = name => page.getByRole('button', {name, exact: true}).click();
    await page.locator('#target-verbs > summary').click();
    await page.locator('#verb-selection').getByRole('button', {name:'Clear', exact:true}).click();
    for (const id of [0, 1]) await page.locator('#verbs input').nth(id).check();
    await page.locator('#target-verbs summary').filter({hasText:'Principal Parts'}).click();
    for (const part of [3,4,5,6]) await page.locator(`#parts [data-part="${part}"]`).click();
    await page.locator(`[data-mode="${mode}"]`).click();
    await page.locator('#mode-configuration > summary').click();
    await page.locator('[data-binary=shuffle] label:has([value=off])').click();
    await click('Start Practice');
    for (let index = 0; index < 4; index++) {
      const value = index < 2 ? 'wrong' : await page.evaluate(i => questions[i].answer, index);
      await page.locator('#a' + index).fill(value);
      if (index < 3) await page.locator('#next-card').click();
    }
    await click('Check Answers');
    assert.match(await page.locator('#result-actions').innerText(), /2 of 4 forms correct/);
    await page.locator('#review-summary').click();
    await page.getByRole('radio', {name:/Missed Verbs/}).check();
    assert.equal(await page.locator('#review-options [data-review-index]').count(), 1);
    assert(await page.getByRole('button', {name:'Next Verb', exact:true}).isDisabled());
    assert.equal(await page.locator('#review-item article').count(), 2);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => !document.getElementById('results-nav').inert);
    await click('Practice Missed (1 Verb)');
    assert.deepEqual(await page.evaluate(() => questions.map(q => [q.i, q.p])), [[0,1],[0,2]]);
    assert.equal(await page.evaluate(() => practiceMode), mode);
    await page.close();
  }
}

async function verifyResultComposition(browser, {width, height, appearance, scale, correct}) {
  const page = await browser.newPage({viewport: {width, height}, isMobile: width < 800});
  try {
    await page.addInitScript(theme => localStorage.setItem('greeky.appearance.v1', theme), appearance);
    await page.goto(new URL('principal-parts.html', base).href);
    await page.locator('html').evaluate((el, size) => { el.style.fontSize = size; }, scale);
    await page.locator('#target-verbs > summary').click();
    await page.locator('#verb-selection').getByRole('button', {name:'Clear', exact:true}).click();
    await page.locator('#verbs input').first().check();
    await page.locator('#mode-configuration > summary').click();
    await page.locator('[name=presentation][value=full]').check();
    await page.getByRole('button', {name:'Start Practice', exact:true}).click();
    const answers = await page.evaluate(() => questions.map(question => question.answer));
    for (let index = 0; index < answers.length; index++) {
      await page.locator('#a' + index).fill(correct ? answers[index] : 'wrong');
    }
    await page.getByRole('button', {name:'Check Answers', exact:true}).click();
    const status = await page.locator('#result-actions').innerText();
    assert.match(status, correct ? /100%/ : /0%/);
    assert(await page.locator('#review-item').isHidden());
    assert(await page.locator('#results-compact').evaluate(footer => footer.inert));
    assert.equal(await page.getByRole('button', {name:'Restart Full Set', exact:true}).count(), 1);
    await page.locator('#review-summary').focus();
    await page.keyboard.press('Enter');
    assert(await page.locator('#review-item').isVisible());
    assert(await page.getByRole('button', {name:'Previous Verb', exact:true}).isDisabled());
    assert(await page.getByRole('button', {name:'Next Verb', exact:true}).isDisabled());
    assert.equal(await page.locator('#review-options [data-review-index]').count(), 1);
    assert.equal(await page.getByRole('radio', {name:/Missed Verbs/}).isDisabled(), correct);
    assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    const reviewTop = await page.locator('.review-navigation').evaluate(el => el.offsetTop);
    await page.evaluate(top => scrollTo(0, top), reviewTop);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => !document.getElementById('results-nav').inert);
    assert(await page.locator('#results-compact').evaluate(footer => footer.inert));
    assert.equal(await page.getByRole('button', {name:'Restart Full Set', exact:true}).count(), 1);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const width of [320, 390]) await verify(browser, width);
    await recallRetries(browser);
    for (const appearance of ['light', 'dark']) {
      for (const [width, height, scale] of [[320, 720, '100%'], [375, 720, '100%'], [390, 844, '100%'],
        [430, 844, '100%'], [568, 320, '150%'], [1024, 768, '100%']]) {
        await verifyResultComposition(browser, {width, height, scale, appearance, correct: width !== 375});
      }
    }
    for (const appearance of ['light', 'dark']) {
      for (const [width, height, scale] of [[320, 720, '100%'], [375, 720, '100%'], [390, 844, '100%'], [430, 844, '100%'],
        [390, 844, '150%'], [568, 320, '150%'], [1024, 768, '100%']]) {
        await verifyGradingLayout(browser, {width, height, scale, appearance});
      }
    }
    console.log('PP Lab grading spacing, bounds, keyboard selection and disclosure composition passed.');
    console.log('PP Lab setup, focused review, footer and mode-preserving retries passed.');
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
