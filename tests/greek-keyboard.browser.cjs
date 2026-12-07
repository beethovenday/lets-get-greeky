const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const named = (root, name) => root.getByRole('button', { name, exact: true });
const nfd = value => value.normalize('NFD');

async function setup(page, mode, options = {}) {
  await page.goto(base);
  const modes = page.locator('#practice-modes-view');
  assert.ok(await modes.isVisible());
  assert.equal(await page.locator('#setup').isVisible(), false);
  const start = await named(modes, 'Start Practice').boundingBox();
  assert.ok(start.y >= 0 && start.y + start.height <= page.viewportSize().height);
  await modes.locator(`[data-mode=${mode}]`).click();
  await named(modes, 'Edit Study Set').click();
  await named(page.locator('#setup details').first(), 'Clear').click();
  await page.locator('#verbs input').first().check();
  if (options.twoVerbs) await page.locator('#verbs input').nth(1).check();
  if (options.part) {
    await page.locator('summary').filter({ hasText: 'Principal Parts' }).click();
    for (const control of await page.locator('#parts button').all()) {
      if (await control.getAttribute('data-part') !== String(options.part)) await control.click();
    }
  }
  await named(page.locator('#lab-header'), 'Practice Modes').click();
  if (mode === 'worksheet' || options.strict) {
    await named(modes, 'Practice Settings').click();
    if (mode === 'worksheet') await page.selectOption('#presentation', 'full');
    if (options.strict) {
      await page.locator('summary').filter({ hasText: 'Grading Settings' }).click();
      await page.locator('[name=accent][value=strict]').check();
    }
  }
  await named(page, 'Start Practice').click();
}

async function keyboardPractice(browser, width, height) {
  const context = await browser.newContext({viewport: {width, height}, isMobile: true, hasTouch: true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await setup(page, 'worksheet');
  const field = page.locator('#practice .greek[type=text]').first();
  const next = page.locator('#practice .greek[type=text]').nth(1);
  const keyboard = page.locator('#keyboard');
  const key = value => keyboard.locator(`[data-key="${value}"]`);
  const control = name => named(keyboard, name);
  const type = async text => { for (const letter of text) await key(letter).tap(); };
  const keyboardHelp = named(page, 'Keyboard Help');
  assert.ok(await keyboardHelp.isVisible());
  assert.equal(await keyboardHelp.getAttribute('data-unseen'), '');
  await keyboardHelp.tap();
  assert.ok(await keyboard.isVisible());
  assert.equal(await keyboard.locator('[data-action=dismiss-tutorial]').count(), 1);
  if (width === 320) {
    await page.setViewportSize({width, height: 340});
    await control('Space').scrollIntoViewIfNeeded();
    const space = await control('Space').boundingBox();
    assert.ok(space.y >= 0 && space.y + space.height <= 340);
    assert.ok(await keyboard.evaluate(element => element.scrollTop > 0));
  }
  await control('Close Tutorial').tap();
  if (width === 320) await page.setViewportSize({width, height});
  assert.equal(await keyboard.isVisible(), false);
  assert.equal(await keyboardHelp.getAttribute('data-unseen'), null);
  await field.tap();
  assert.equal(await control('Keyboard Help').count(), 0);
  assert.equal(await control('Try Tutorial').count(), 0);
  const backspaceSpansRow = async () => {
    const keyBounds = await control('Backspace').boundingBox();
    const rowBounds = await keyboard.locator('.letter-row-2').boundingBox();
    const letterBounds = await keyboard.locator('.letter-row-2 [data-key]').last().boundingBox();
    assert.ok(Math.abs(keyBounds.x + keyBounds.width - rowBounds.x - rowBounds.width) < 1);
    assert.ok(keyBounds.width > letterBounds.width && keyBounds.height >= 44);
    assert.equal(await control('Backspace').locator('svg').getAttribute('width'), '30');
  };
  await backspaceSpansRow();
  assert.ok(await keyboard.getByText('Select a letter to add marks', {exact: true}).isVisible());
  assert.deepEqual(await keyboard.locator('.mark-group strong').allTextContents(), ['Accents', 'Breathing', 'Other']);
  assert.deepEqual(await keyboard.locator('.mark-keys button').evaluateAll(buttons => buttons.map(button => button.ariaLabel)),
    ['Acute', 'Grave', 'Circumflex', 'Smooth Breathing', 'Rough Breathing', 'Iota Subscript', 'Macron']);
  assert.equal(await control('Iota Subscript').textContent(), 'ᾳ');
  assert.equal(await keyboard.locator('.mark-keys svg').count(), 6);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await keyboard.evaluate(node => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const bounds = await field.boundingBox();
  const dock = await keyboard.boundingBox();
  assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= dock.y, JSON.stringify({ bounds, dock }));
  if (process.env.GREEK_SCREENSHOT_DIR) await page.screenshot({path: `${process.env.GREEK_SCREENSHOT_DIR}/keyboard-${width}.png`});
  assert.ok(await keyboard.evaluate(node => node.scrollHeight <= node.clientHeight + 1),
    JSON.stringify(await keyboard.evaluate(node => ({ scroll: node.scrollHeight, height: node.clientHeight, sizes: [...node.children, ...node.querySelector(".keyboard-body").children].map(child => [child.className, child.getBoundingClientRect().height]) }))));

  await type('ηι');
  await keyboard.locator('[data-letter="0"]').tap();
  await control('Iota Subscript').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0345ι');
  await control('Iota Subscript').tap();
  await control('Rough Breathing').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0314ι');
  await control('Smooth Breathing').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι');
  await control('Acute').tap();
  await control('Grave').tap();
  await control('Circumflex').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313\u0342ι');
  await control('Circumflex').tap();
  await keyboard.locator('[data-letter="1"]').tap();
  await control('More').tap();
  assert.ok(await control('Diaeresis').isVisible());
  await control('Diaeresis').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0308');
  assert.equal(await control('More').getAttribute('aria-expanded'), 'false');
  assert.equal(await keyboard.locator('[data-letter="1"]').getAttribute('aria-pressed'), 'true');
  await control('More').tap();
  await control('Diaeresis').tap();
  await control('More').tap();
  await control('Breve').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0306');
  await control('Macron').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0304');
  await control('Backspace').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313');
  await type('α');
  await keyboard.locator('[data-letter="0"]').tap();
  await control('More').tap();
  await control('Alphabetical (Α–Ω)').tap();
  assert.equal(await keyboard.locator('.letter-row-0 button').first().textContent(), 'α');
  await backspaceSpansRow();
  assert.equal(await keyboard.locator('[data-letter="0"]').getAttribute('aria-pressed'), 'true');
  const saved = await field.inputValue();
  const selection = await field.evaluate(element => [element.selectionStart, element.selectionEnd]);

  await keyboardHelp.tap();
  const tutorial = page.getByRole('textbox', {name: 'Tutorial Word'});
  assert.match(await keyboard.locator('.tutorial-progress').textContent(), /Step 1 of 4/);
  const tutorialBounds = await keyboard.boundingBox();
  assert.equal(tutorialBounds.y, 0);
  assert.equal(tutorialBounds.height, height);
  const instructions = await keyboard.locator('.keyboard-tutorial').boundingBox();
  const keyboardTools = await keyboard.locator('.keyboard-tools').boundingBox();
  assert.ok(keyboardTools.y - instructions.y - instructions.height <= 8);
  if (height >= 700) assert.ok(instructions.y > 100);
  assert.ok((await control('Backspace').boundingBox()).y < height);
  assert.equal(await page.locator('#session').evaluate(element => element.inert), true);
  await type('ε');
  await control('Circumflex').tap();
  assert.equal(nfd(await tutorial.inputValue()), 'ε\u0342');
  await control('Rough Breathing').tap();
  assert.equal(nfd(await tutorial.inputValue()), 'ε\u0314\u0342');
  await control('Smooth Breathing').tap();
  assert.equal(nfd(await tutorial.inputValue()), 'ε\u0313\u0342');
  await control('Circumflex').tap();
  assert.equal(nfd(await tutorial.inputValue()), 'ε\u0313');
  assert.match(await keyboard.locator('.tutorial-hint').textContent(), /correct the word/);
  await control('Backspace').tap();
  assert.equal(await tutorial.inputValue(), '');
  await control('Close Tutorial').tap();
  const open = () => keyboardHelp.tap();
  await open();
  await type('αγορα');
  assert.match(await keyboard.locator('.tutorial-instruction').textContent(), /initial α/);
  await control('Close Tutorial').tap();
  await open();
  await type('αγορα');
  await keyboard.locator('[data-letter="0"]').tap();
  assert.match(await keyboard.locator('.tutorial-progress').textContent(), /Step 3 of 4/);
  await control('Close Tutorial').tap();
  for (const dismiss of ['Close Tutorial', 'Return to Practice']) {
    await open();
    await type('αγορα');
    await keyboard.locator('[data-letter="0"]').tap();
    await control('Smooth Breathing').tap();
    assert.match(await keyboard.locator('.tutorial-instruction').textContent(), /final α/);
    await keyboard.locator('[data-letter="4"]').tap();
    await control('Grave').tap();
    await control('Acute').tap();
    assert.equal(await tutorial.inputValue(), 'ἀγορά');
    assert.match(await keyboard.locator('.tutorial-progress').textContent(), /Step 4 of 4/);
    assert.equal(await field.inputValue(), saved);
    if (process.env.GREEK_SCREENSHOT_DIR && width === 320) {
      await page.screenshot({path: `${process.env.GREEK_SCREENSHOT_DIR}/keyboard-tutorial.png`});
    }
    await control(dismiss).tap();
    assert.equal(await field.inputValue(), saved);
    assert.deepEqual(await field.evaluate(element => [element.selectionStart, element.selectionEnd]), selection);
    assert.equal(await keyboard.locator('[data-letter="0"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#session').evaluate(element => element.inert), false);
  }
  assert.equal(await field.inputValue(), saved);
  assert.equal(await control('Try Tutorial').isVisible(), false);
  await control('Next').tap();
  assert.equal(await next.evaluate(element => element === document.activeElement), true);
  assert.equal(await control('No Principal Part').textContent(), 'No PP');
  await control('No Principal Part').tap();
  assert.equal(await next.inputValue(), '—');
  assert.equal(await page.locator('#practice .greek[type=text]').nth(2).evaluate(element => element === document.activeElement), true);
  await type('α');
  await control('More').tap();
  await control('Clear').tap();
  assert.equal(await field.inputValue(), saved);
  assert.equal(await next.inputValue(), '—');
  assert.equal(await page.locator('#practice .greek[type=text]').nth(2).inputValue(), '');
  const last = page.locator('#practice .greek[type=text]').last();
  await last.tap();
  await control('Next').tap();
  assert.ok(await page.locator('#practice input[lang=en]').evaluate(element => element === document.activeElement));
  assert.equal(await keyboard.isVisible(), false);
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await page.locator('#practice input[lang=en]').press('Enter');
  assert.equal(await page.locator('#confirmation').isVisible(), false);
  assert.equal(await page.locator('#session-results').isVisible(), false);

  // Verify the shared tutorial key is visible to a second component mounted on another module path.
  const other = await context.newPage();
  await other.goto(new URL('quick-greek/', base).href);
  await other.addScriptTag({url: new URL('greek-keyboard.js', base).href});
  await other.evaluate(() => {
    const root = document.createElement('div');
    root.id = 'fixture-keyboard';
    const field = document.createElement('input');
    document.body.append(root, field);
    new GreekKeyboard(root, { onAdvance() {} }).open(field);
  });
  assert.equal(await named(other.locator('#fixture-keyboard'), 'Try Tutorial').isVisible(), false);
  assert.equal(await named(other.locator('#fixture-keyboard'), 'Keyboard Help').count(), 0);
  assert.equal(await other.evaluate(() => GreekyGuidance.dismissed(GreekKeyboard.tutorialPreference)), true);
  await other.close();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`Keyboard and tutorial passed at ${width}×${height}`);
}

async function modes(browser) {
  const page = await browser.newPage({viewport: {width: 390, height: 740}, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await setup(page, 'worksheet');
  const field = page.locator('#practice .greek[type=text]').first();
  await field.tap();
  const keyboard = page.locator('#keyboard');
  await named(page, 'Keyboard Help').tap();
  await named(keyboard, 'Close Tutorial').tap();
  await setup(page, 'worksheet');
  await field.tap();
  assert.equal(await named(keyboard, 'Try Tutorial').isVisible(), false);
  await named(keyboard, 'Shift').tap();
  await keyboard.locator('[data-key="Ε"]').tap();
  assert.equal(await field.inputValue(), 'Ε');
  await field.evaluate(element => element.setSelectionRange(0, 1));
  await named(keyboard, 'Backspace').tap();
  assert.equal(await field.inputValue(), '');
  await named(keyboard, 'Hide Keyboard').tap();
  await named(page, 'Check Answers').click();
  assert.ok(await named(page, 'Submit Anyway').isVisible());
  await named(page, 'Submit Anyway').click();
  assert.ok(await page.locator('#session-results').isVisible());

  await setup(page, 'worksheet', {part: 1, twoVerbs: true});
  const bothVerbs = page.locator('#practice input[data-answer-index]');
  await bothVerbs.first().tap();
  assert.ok(await named(keyboard, 'Done').isVisible());
  await named(keyboard, 'No Principal Part').tap();
  assert.equal(await bothVerbs.first().inputValue(), '—');
  assert.equal(await bothVerbs.last().inputValue(), '');
  assert.equal(await bothVerbs.last().evaluate(element => element === document.activeElement), false);
  assert.equal(await page.locator('#session-results').isVisible(), false);

  await setup(page, 'target', {part: 1, twoVerbs: true});
  const target = page.locator('#practice input[data-answer-index]');
  await target.tap();
  await named(keyboard, 'No Principal Part').tap();
  assert.equal(await target.inputValue(), '—');
  assert.ok(await page.locator('#next-card').isVisible());
  await target.tap();
  await named(keyboard, 'Next Question').tap();
  assert.equal(await target.evaluate(element => element === document.activeElement), true);
  assert.ok(await keyboard.isVisible());
  assert.ok(await named(keyboard, 'Done').isVisible());
  const questionIndex = await target.getAttribute('data-answer-index');
  await named(page, 'Keyboard Help').tap();
  await named(keyboard, 'Close Tutorial').tap();
  assert.equal(await target.getAttribute('data-answer-index'), questionIndex);
  assert.equal(await target.evaluate(element => element === document.activeElement), true);
  await page.locator('#previous-card').click();
  assert.equal(await target.inputValue(), '—');
  await page.locator('#next-card').click();
  await named(page, 'Check Answers').click();
  await named(page, 'Submit Anyway').click();
  assert.ok(await page.locator('#session-results').isVisible());

  await setup(page, 'reverse', {part: 1, strict: true, twoVerbs: true});
  const reverse = page.locator('#practice input[data-answer-index]');
  await reverse.first().tap();
  assert.equal(await named(keyboard, 'No Principal Part').isVisible(), false);
  const exact = await page.evaluate(() => questions[0].answer);
  await reverse.first().fill(exact);
  await named(keyboard, 'Next Question').tap();
  assert.equal(await reverse.last().evaluate(element => element === document.activeElement), true);
  assert.ok(await keyboard.isVisible());
  const correct = await page.evaluate(() => questions[1].answer);
  const strippedAccent = correct.normalize('NFD').replace(/[\u0300\u0301\u0342]/gu, '').normalize('NFC');
  assert.notEqual(strippedAccent, correct);
  await reverse.last().fill(strippedAccent);
  await named(keyboard, 'Done').click();
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await named(page, 'Check Answers').click();
  assert.ok(await page.locator('#session-results').isVisible());
  assert.match(await page.locator('#session-results').textContent(), /Missing .*accent/);
  assert.match(await page.locator('#session-results').textContent(), /50% correct/);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  assert.ok(await page.locator('#practice-modes-view').isVisible());
  assert.equal(await page.locator('#setup').isVisible(), false);
  await named(page, 'Return to Results').tap();
  assert.match(await page.locator('#session-results').textContent(), /Missing .*accent/);

  await setup(page, 'worksheet', {part: 3});
  const mismatch = page.locator('#practice input[data-answer-index]');
  await mismatch.fill('ἔλυσα');
  await named(page, 'Check Answers').tap();
  assert.match(await page.locator('#session-results').textContent(), /This form does not match the expected answer/);
  assert.doesNotMatch(await page.locator('#session-results').textContent(), /Check spelling/);

  await setup(page, 'reveal', {twoVerbs: true});
  const help = page.locator('#reveal-help');
  const groups = page.getByRole('group', {name: 'Study Groups'});
  const classification = page.getByRole('group', {name: 'Card Classification'});
  assert.ok(await help.isVisible());
  assert.match(await help.textContent(), /before flipping it/);
  assert.equal(await named(page, 'Keyboard Help').isVisible(), false);
  assert.equal(await help.locator('button').count(), 1);
  assert.ok(await named(page, 'PP2 Flip').isVisible());
  assert.ok(await named(page.locator('#flashcard'), 'Reveal All').isVisible());
  assert.ok(await named(page.locator('#flashcard'), 'Hide All').isVisible());
  await named(page, 'PP2 Flip').tap();
  assert.equal(await page.locator('.reveal-row').first().getAttribute('aria-expanded'), 'true');
  await named(help, 'Dismiss').tap();
  await named(page, 'Next Card').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 2 of 2.*Unsorted: 2/s);
  await named(page, 'Previous Card').tap();
  assert.equal(await page.locator('.reveal-row').first().getAttribute('aria-expanded'), 'true');
  await named(page, 'Help').tap();
  await named(help, 'Dismiss').tap();
  await named(page, 'Reveal All').tap();
  assert.ok(await page.locator('.reveal-row[data-part="6"] .reveal-answer').isVisible());
  await named(page, 'Hide All').tap();
  assert.equal(await page.locator('.reveal-row[aria-expanded=true]').count(), 0);
  async function swipe(delta) {
    const card = await page.locator('#flashcard').boundingBox();
    await page.locator('#flashcard').evaluate((element, {x, y, delta}) => {
      const touch = offset => new Touch({identifier: 1, target: element, clientX: x + offset, clientY: y + 20});
      element.dispatchEvent(new TouchEvent('touchstart', {touches: [touch(120)], bubbles: true}));
      element.dispatchEvent(new TouchEvent('touchend', {changedTouches: [touch(120 + delta)], bubbles: true, cancelable: true}));
    }, {x: card.x, y: card.y, delta});
  }
  await swipe(-90);
  assert.match(await page.locator('.card-progress').textContent(), /Card 2 of 2.*Unsorted: 1/s);
  assert.equal(await page.locator('.reveal-row[aria-expanded=true]').count(), 0);
  assert.ok(await named(groups, 'Still Learning (1)').isVisible());
  await swipe(90);
  const round = page.getByRole('heading', {name: 'Study Round Complete'});
  assert.ok(await round.isVisible());
  assert.match(await page.locator('.study-round').textContent(), /Still Learning: 1 · Got It: 1/);
  assert.ok(await named(page, 'Review Still Learning').evaluate(button => button.classList.contains('primary')));
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await named(page, 'Review Still Learning').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 1 of 1/);
  await named(classification, 'Got It').tap();
  assert.ok(await round.isVisible());
  assert.ok(await named(page, 'Review All Cards').evaluate(button => button.classList.contains('primary')));
  await named(groups, 'Still Learning (0)').tap();
  assert.ok(await page.getByRole('heading', {name: 'No Cards in This Group'}).isVisible());
  await named(page, 'Review Got It').tap();
  await named(classification, 'Still Learning').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 2 of 2/);
  assert.ok(await named(groups, 'Got It (1)').isVisible());
  assert.equal(await named(classification, 'Unsorted').count(), 0);
  await named(page, 'Finish Study Round').tap();
  assert.ok(await round.isVisible());
  await named(page, 'Practice Settings').tap();
  assert.ok(await page.locator('#setup').isVisible());
  assert.equal(await page.locator('#grading-settings').isVisible(), false);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  assert.ok(await named(page, 'Resume Study').isVisible());
  await page.locator('#practice-history summary').tap();
  assert.ok(await page.locator('#history').isVisible());
  await named(page, 'Worksheet').tap();
  await named(page, 'Practice Settings').tap();
  await page.locator('#grading-settings summary').tap();
  await page.locator('[name=accent][value=strict]').check();
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  await page.locator('[data-mode=reveal]').tap();
  await named(page, 'Practice Settings').tap();
  assert.equal(await page.locator('#grading-settings').isVisible(), false);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  await named(page, 'Worksheet').tap();
  await named(page, 'Practice Settings').tap();
  assert.ok(await page.locator('[name=accent][value=strict]').isChecked());
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  await page.locator('[data-mode=reveal]').tap();
  await named(page, 'Edit Study Set').tap();
  const settings = page.locator('#practice-settings');
  await page.locator('#setname').fill('Two Verbs');
  await named(settings, 'Save Set').tap();
  await named(settings, 'Clear').tap();
  await page.locator('#saved').selectOption('Two Verbs');
  assert.equal(await page.locator('#verbs input:checked').count(), 2);
  await named(page, 'Resume Study').tap();
  assert.ok(await round.isVisible());
  assert.equal(await named(groups, 'Got It (1)').getAttribute('aria-pressed'), 'true');
  await named(page, 'Reset Study Groups').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 1 of 2.*Unsorted: 2/s);
  await named(page, 'Next Card').tap();
  await named(page, 'Finish Study Round').tap();
  assert.ok(await round.isVisible());
  assert.match(await page.locator('.card-progress').textContent(), /Unsorted: 2/);
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  await named(page, 'Start Practice').tap();
  await named(page, 'Start New Session').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Unsorted: 2/);
  assert.equal(await help.isVisible(), false);
  if (process.env.GREEK_SCREENSHOT_DIR) await page.screenshot({path: `${process.env.GREEK_SCREENSHOT_DIR}/reveal-v09.png`});
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Worksheet, Targeted Recall, Reverse Recall, and Reveal Cards passed');
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    await keyboardPractice(browser, 320, 568);
    await keyboardPractice(browser, 390, 740);
    await modes(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
