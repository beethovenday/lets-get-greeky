const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const named = (root, name) => root.getByRole('button', { name, exact: true });
const nfd = value => value.normalize('NFD');

async function setup(page, mode, options = {}) {
  await page.goto(new URL("principal-parts.html", base).href);
  const modes = page.locator('#practice-modes-view');
  assert.ok(await modes.isVisible());
  await page.evaluate(() => localStorage.removeItem('greeky-lab-setup'));
  await page.reload();
  await modes.locator(`[data-mode=${mode}]`).click();
  await page.locator('#target-verbs > summary').click();
  await named(page.locator('#verb-selection'), 'Clear').click();
  await page.locator('#verbs input').first().check();
  if (options.twoVerbs) await page.locator('#verbs input').nth(1).check();
  if (options.part) {
    await modes.locator('summary').filter({ hasText: 'Principal Parts' }).click();
    for (const control of await page.locator('#parts button').all()) {
      if (await control.getAttribute('data-part') !== String(options.part)) await control.click();
    }
  }
  if (mode === 'worksheet' || options.strict) {
    await page.locator('#mode-configuration > summary').click();
    if (mode === 'worksheet') await page.locator('[name=presentation][value=full]').check();
    if (options.strict) {
      await page.locator('[name=accent][value=strict]').check();
    }
  }
  await named(page, 'Start Practice').click();
  const replace = named(page, 'Start New Session');
  if (await replace.isVisible()) await replace.click();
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
  assert.equal(await field.inputValue(), '', 'Opening the keyboard must not type a key');
  assert(await control('Keyboard Help').isVisible());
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

  const letter = index => keyboard.locator(`[data-letter="${index}"]`);
  const end = control('Move Caret to End');
  const noRetrospectiveSelection = () => keyboard.locator('[data-letter][aria-pressed=true]').first().waitFor({state: 'detached'});
  await field.fill('ἀβ');
  await letter(0).tap();
  await control('Clear').tap();
  await control('Backspace').tap();
  assert(await control('Undo').isVisible(), 'A no-op does not discard the clear snapshot');
  await control('Undo').tap();
  assert.equal(await field.inputValue(), 'ἀβ');
  assert.equal(await letter(0).getAttribute('aria-pressed'), 'true');
  const hold = await letter(0).boundingBox();
  await page.mouse.move(hold.x + hold.width / 2, hold.y + hold.height / 2);
  await page.mouse.down();
  await keyboard.locator('[data-insertion]').waitFor({state:'attached'});
  await page.mouse.up();
  await type('γ');
  assert.equal(await field.inputValue(), 'ἀγβ');
  await field.fill('');
  await type('λυω');
  await letter(1).tap();
  await control('Acute').tap();
  await end.tap();
  assert.equal(await field.inputValue(), 'λύω');
  await noRetrospectiveSelection();
  await type('μεν');
  assert.equal(await field.inputValue(), 'λύωμεν');
  await letter(0).tap();
  await end.tap();
  await control('Backspace').tap();
  await control('Backspace').tap();
  assert.equal(await field.inputValue(), 'λύωμ');

  // Place the native caret by tapping directly inside a monospace answer.
  await field.fill('λυω');
  await field.evaluate(input => { input.style.fontFamily = 'monospace'; });
  await letter(2).tap();
  const firstCharacterEnd = await field.evaluate(input => {
    const style = getComputedStyle(input);
    const context = document.createElement('canvas').getContext('2d');
    context.font = style.font;
    return parseFloat(style.paddingLeft) + context.measureText('λ').width;
  });
  await field.tap({position: {x: Math.round(firstCharacterEnd), y: 18}});
  assert.equal(await field.evaluate(input => input.selectionStart), 1);
  await noRetrospectiveSelection();
  await type('α');
  assert.equal(await field.inputValue(), 'λαυω');
  await letter(1).tap();
  await field.tap({position: {x: 110, y: 18}});
  await control('Backspace').tap();
  assert.equal(await field.inputValue(), 'λαυ');

  await field.fill('ἄνθρωπός τις '.repeat(5).trimEnd());
  const longAnswer = await field.inputValue();
  await letter(0).tap();
  await end.tap();
  assert.equal(await field.inputValue(), longAnswer);
  assert.equal(await field.evaluate(input => input.selectionStart), longAnswer.length);
  assert(await field.evaluate(input => input.closest('.field-window').scrollLeft > 0));
  assert(await keyboard.locator('.letter-scroll').evaluate(strip => strip.scrollLeft > 0));
  await noRetrospectiveSelection();
  await type('α');
  assert.equal(await field.inputValue(), longAnswer + 'α');
  await keyboard.locator('.letter-scroll').evaluate(strip => { strip.scrollLeft = 0; });
  await letter(0).tap();
  await field.evaluate(input => input.setSelectionRange(0, 3));
  await noRetrospectiveSelection();
  await type('β');
  assert.equal(await field.inputValue(), 'β' + longAnswer.slice(3) + 'α');
  await field.evaluate(input => { input.style.removeProperty('font-family'); });

  const pasted = 'ἄλφά λυ\u0301ω';
  await field.fill(pasted);
  await letter(3).tap();
  assert.equal(await field.inputValue(), pasted);
  await field.fill('ᾅλφα λύω');
  await letter(2).tap();
  await control('Circumflex').tap();
  assert.equal(nfd(await field.inputValue()), 'α\u0314\u0345λφ\u0342α λυ\u0301ω');
  assert.equal(await letter(2).getAttribute('aria-pressed'), 'true');
  assert.equal(await field.evaluate(el => el.selectionStart), (await field.inputValue()).indexOf('α λ'));
  assert(await keyboard.isVisible());
  await control('Grave').tap();
  assert.equal(nfd(await field.inputValue()), 'α\u0314\u0345λφ\u0300α λυ\u0301ω');
  await control('Grave').tap();
  assert.equal(nfd(await field.inputValue()), 'α\u0314\u0345λφα λυ\u0301ω');
  assert.equal(await next.inputValue(), '');
  await field.fill('λύω');
  await letter(2).tap();
  await control('Acute').tap();
  assert.equal(await field.inputValue(), 'λυώ');
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await field.fill('ᾅλφά λύω');
  await letter(0).tap();
  await type('β');
  assert.equal(nfd(await field.inputValue()), nfd('β\u0314\u0301\u0345λφά λύω'));
  assert.equal(await letter(0).getAttribute('aria-pressed'), 'true');
  await control('Shift').tap();
  await type('Β');
  assert.equal(nfd(await field.inputValue()), nfd('Β\u0314\u0301\u0345λφά λύω'));
  assert.equal(await letter(0).getAttribute('aria-pressed'), 'true');
  await control('Acute').tap();
  assert.equal(nfd(await field.inputValue()), nfd('Β\u0314\u0345λφά λύω'));
  await field.fill('λύω');
  await field.evaluate(el => el.setSelectionRange(1, 1));
  await type('β');
  assert.equal(await field.inputValue(), 'λβύω');
  assert(await keyboard.isVisible());
  await field.fill('');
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
  await control('Keyboard Settings').tap();
  await keyboard.getByText('Diaeresis',{exact:true}).tap();
  await keyboard.getByText('Breve',{exact:true}).tap();
  await control('Keyboard Settings').tap();
  await control('Diaeresis').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0308');
  assert.equal(await control('Diaeresis').getAttribute('aria-pressed'),'true');
  assert.equal(await control('Diaeresis').evaluate(el=>getComputedStyle(el,'::after').content),'none');
  assert.equal(await letter(1).evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
  await control('Diaeresis').tap();
  await control('Breve').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0306');
  await control('Macron').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313ι\u0304');
  await control('Backspace').tap();
  assert.equal(nfd(await field.inputValue()), 'η\u0313');
  await type('α');
  await keyboard.locator('[data-letter="0"]').tap();
  await control('Keyboard Settings').tap();
  await keyboard.getByText('Alphabetical (Α–Ω)',{exact:true}).tap();
  await control('Keyboard Settings').tap();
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
  const roomyGap = await keyboard.locator('.keyboard-tutorial').evaluate(el => parseFloat(getComputedStyle(el).rowGap));
  assert(roomyGap >= (height >= 700 ? 12 : 4));
  assert.equal(await tutorial.evaluate(el => el === document.activeElement), true);
  assert((await tutorial.boundingBox()).height >= 44);
  assert((await tutorial.boundingBox()).y >= 0);
  assert((await tutorial.boundingBox()).y + (await tutorial.boundingBox()).height <= height);
  if (width === 320) {
    await page.setViewportSize({width: 568, height: 360});
    const tightGap = await keyboard.locator('.keyboard-tutorial').evaluate(el => parseFloat(getComputedStyle(el).rowGap));
    assert(tightGap <= roomyGap);
    await page.evaluate(() => {document.documentElement.style.fontSize = '200%';});
    await tutorial.scrollIntoViewIfNeeded();
    assert(await tutorial.isVisible());
    await control('Space').scrollIntoViewIfNeeded();
    const space = await control('Space').boundingBox();
    assert(space.y >= 0 && space.y + space.height <= 360);
    await page.evaluate(() => {document.documentElement.style.fontSize = '';});
    await page.setViewportSize({width, height});
    await tutorial.scrollIntoViewIfNeeded();
  }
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
  assert.match(await keyboard.locator('.tutorial-instruction').textContent(), /first α/);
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
  await control('Clear').tap();
  assert.equal(await page.locator('#practice .greek[type=text]').nth(2).inputValue(), '');
  await control('Undo').tap();
  assert.equal(await page.locator('#practice .greek[type=text]').nth(2).inputValue(), 'α');
  await control('Clear').tap();
  assert.equal(await field.inputValue(), saved);
  assert.equal(await next.inputValue(), '—');
  assert.equal(await page.locator('#practice .greek[type=text]').nth(2).inputValue(), '');
  const last = page.locator('#practice .greek[type=text]').last();
  await control('Next').tap();
  await control('Next').tap();
  assert.ok(await last.evaluate(element => element === document.activeElement));
  await control('No Principal Part').tap();
  assert.equal(await last.inputValue(), '—');
  assert.ok(await page.locator('#practice input[lang=en]').evaluate(element => element === document.activeElement));
  assert.equal(await keyboard.isVisible(), false);
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await page.locator('#practice input[lang=en]').press('Enter');
  assert.equal(await page.locator('#confirmation').isVisible(), false);
  assert(await page.locator('#session-submit').evaluate(el=>el === document.activeElement));
  await page.locator('#session-submit').press('Enter');
  assert.equal(await page.locator('#confirmation').isVisible(), true);
  await named(page, 'Continue Practice').click();
  assert.equal(await page.locator('#session-results').isVisible(), false);

  // Verify the shared tutorial key is visible to a second component mounted on another module path.
  const other = await context.newPage();
  await other.goto(new URL('quick-greek/', base).href);
  await other.addScriptTag({url: new URL('greek-keyboard.js', base).href});
  await other.evaluate(() => {
    const root = document.createElement('div');
    root.id = 'fixture-keyboard';
    const field = document.createElement('input');
    field.id = 'fixture-word';
    field.value = 'ἄνθρωπος τις';
    document.body.append(root, field);
    new GreekKeyboard(root, { onAdvance() {} }).open(field);
  });
  assert.equal(await named(other.locator('#fixture-keyboard'), 'Try Tutorial').isVisible(), false);
  assert.equal(await named(other.locator('#fixture-keyboard'), 'Keyboard Help').count(), 0);
  assert.equal(await other.evaluate(() => GreekyGuidance.dismissed(GreekKeyboard.tutorialPreference)), true);
  const fixture = other.locator('#fixture-keyboard');
  await fixture.locator('[data-letter="6"]').click();
  await named(fixture, 'Acute').click();
  assert.equal(nfd(await other.locator('#fixture-word').inputValue()), nfd('ἄνθρωπός τις'));
  await named(fixture, 'Grave').click();
  assert.equal(nfd(await other.locator('#fixture-word').inputValue()), nfd('ἄνθρωπὸς τις'));
  await named(fixture, 'Grave').click();
  assert.equal(await other.locator('#fixture-word').inputValue(), 'ἄνθρωπος τις');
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
  await named(page, 'Submit').click();
  assert.ok(await named(page, 'Submit Anyway').isVisible());
  await named(page, 'Submit Anyway').click();
  assert.ok(await page.locator('#session-results').isVisible());

  await setup(page, 'worksheet', {part: 1, twoVerbs: true});
  const bothVerbs = page.locator('#practice input[data-answer-index]');
  await bothVerbs.first().tap();
  assert.ok(await named(keyboard, 'Next').isVisible());
  await named(keyboard, 'No Principal Part').tap();
  assert.equal(await bothVerbs.first().inputValue(), '—');
  assert.equal(await bothVerbs.last().inputValue(), '');
  assert.equal(await bothVerbs.last().evaluate(element => element === document.activeElement), false);
  assert.equal(await page.locator('#session-results').isVisible(), false);

  await setup(page, 'target', {part: 1, twoVerbs: true});
  const target = page.locator('#practice input[data-answer-index]');
  await target.tap();
  await page.evaluate(() => {
    window.dockClosed = false;
    new MutationObserver(records => {
      if (records.some(record => record.oldValue !== null)) window.dockClosed = true;
    }).observe(document.getElementById('keyboard'), {attributes:true, attributeFilter:['hidden'], attributeOldValue:true});
  });
  await named(keyboard, 'No Principal Part').tap();
  assert.equal(await target.getAttribute('data-answer-index'), '0');
  assert.equal(await target.inputValue(), '—');
  await named(keyboard, 'Next').tap();
  assert.equal(await target.getAttribute('data-answer-index'), '1');
  assert.equal(await target.inputValue(), '');
  assert(await target.evaluate(element => element === document.activeElement));
  assert.equal(await page.evaluate(() => window.dockClosed), false);
  assert.ok(await named(keyboard, 'Submit').isVisible());
  const questionIndex = await target.getAttribute('data-answer-index');
  await named(page, 'Keyboard Help').tap();
  await named(keyboard, 'Close Tutorial').tap();
  assert.equal(await target.getAttribute('data-answer-index'), questionIndex);
  assert.equal(await named(keyboard, "Keyboard Help").evaluate(element => element === document.activeElement), true);
  await page.locator('#previous-card').click();
  assert.equal(await target.inputValue(), '—');
  await page.locator('#next-card').click();
  await target.tap();
  await named(keyboard, 'No Principal Part').tap();
  assert.equal(await target.inputValue(), '—');
  assert.equal(await keyboard.isVisible(), true);
  assert.equal(await page.locator('#session-results').isVisible(), false);
  await named(keyboard, 'Submit').click();
  assert.ok(await page.locator('#session-results').isVisible());

  await setup(page, 'reverse', {part: 1, strict: true, twoVerbs: true});
  const reverse = page.locator('#practice input[data-answer-index]');
  await reverse.first().tap();
  assert.equal(await named(keyboard, 'No Principal Part').isVisible(), false);
  const exact = await page.evaluate(() => questions[0].answer);
  await reverse.first().fill(exact);
  await named(keyboard, 'Next').tap();
  assert.equal(await reverse.last().evaluate(element => element === document.activeElement), true);
  assert.ok(await keyboard.isVisible());
  const correct = await page.evaluate(() => questions[1].answer);
  const strippedAccent = correct.normalize('NFD').replace(/[\u0300\u0301\u0342]/gu, '').normalize('NFC');
  assert.notEqual(strippedAccent, correct);
  await reverse.last().fill(strippedAccent);
  await named(keyboard, 'Submit').click();
  assert.ok(await page.locator('#session-results').isVisible());
  await page.locator('#result-review-label').click();
  await page.getByRole('radio', {name:'Missed Verbs'}).check();
  assert.match(await page.locator('#session-results').textContent(), /Missing .*accent/);
  assert.match(await page.locator('#session-results').textContent(), /50%/);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  assert.ok(await page.locator('#practice-modes-view').isVisible());
  await named(page, 'Return to Results').tap();
  assert.match(await page.locator('#session-results').textContent(), /Missing .*accent/);

  await setup(page, 'worksheet', {part: 3});
  const mismatch = page.locator('#practice input[data-answer-index]');
  await mismatch.fill('ἔλυσα');
  await named(keyboard, 'Submit').tap();
  assert.match(await page.locator('#session-results').textContent(), /Expected Answer/);
  assert.doesNotMatch(await page.locator('#session-results').textContent(), /Check spelling/);

  await setup(page, 'reveal', {twoVerbs: true});
  const help = page.locator('#reveal-help');
  const groups = page.getByRole('group', {name: 'Study Groups'});
  const classification = page.getByRole('group', {name: 'Card Classification'});
  assert.ok(await help.isVisible());
  assert.match(await help.textContent(), /before flipping it/);
  assert.equal(await named(page, 'Keyboard Help').isVisible(), true);
  assert.equal(await help.locator('button').count(), 1);
  assert.ok(await named(page, 'PP2 Reveal').isVisible());
  assert.ok(await named(page.locator('#flashcard'), 'Reveal All').isVisible());
  assert.ok(await named(page.locator('#flashcard'), 'Hide All').isVisible());
  await named(page, 'PP2 Reveal').tap();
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
  assert.match(await page.locator('#result-actions').innerText(), /Still Learning: 1\s+Got It: 1/);
  assert.ok(await named(page, 'Practice Still Learning').evaluate(button => button.classList.contains('primary')));
  assert.ok(await page.locator('#session-results').isVisible());
  assert.equal(await page.locator('#result-review').getAttribute('open'),null);
  await page.locator('#result-review-label').tap();
  await page.getByRole('radio', {name:/^Still Learning/}).check();
  assert.equal(await page.locator('#review-picker button').count(), 1);
  await page.locator('#study-result-options summary').tap();
  await named(page, 'Review Still Learning').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 1 of 1/);
  await named(classification, 'Got It').tap();
  assert.ok(await round.isVisible());
  await page.locator('#study-result-options summary').tap();
  assert.ok(await named(page, 'Review All Cards').evaluate(button => button.classList.contains('primary')));
  await named(page, 'Reset Study Groups').tap();
  assert.match(await page.locator('.card-progress').textContent(), /Card 1 of 2.*Unsorted: 2/s);
  await named(page, 'Next Card').tap();
  await named(page, 'Finish Study Round').tap();
  assert.ok(await round.isVisible());
  assert.match(await page.locator('#result-actions').textContent(), /Unsorted: 2/);
  await named(page.locator('#lab-header'), 'Practice Modes').tap();
  await named(page, 'Return to Results').tap();
  assert.ok(await round.isVisible());
  if (process.env.GREEK_SCREENSHOT_DIR) await page.screenshot({path: `${process.env.GREEK_SCREENSHOT_DIR}/reveal-v09.png`});
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Worksheet, Targeted Recall, Reverse Recall, and Reveal Cards passed');
}

async function stabilization(browser) {
  const page = await browser.newPage({viewport: {width: 390, height: 740}, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  // The old URL must never be requested by a new application document.
  await page.route('**/greek-keyboard.js', route => route.abort());
  const keyboardURL = page.waitForRequest(request => request.url() === new URL('greek-keyboard.js?v=0.20.2', base).href);
  await page.addInitScript(() => {
    const viewport = new EventTarget();
    Object.assign(viewport, {scale: 1, offsetTop: 0, height: 640});
    Object.defineProperty(window, 'visualViewport', {value: viewport});
  });
  await setup(page, 'target');
  await keyboardURL;
  assert.equal(await page.locator('[data-app-version]').innerText(), 'v0.20.2');
  const dock = page.locator('#keyboard');
  const field = page.locator('#practice input[data-answer-index]');
  await field.tap();
  await field.fill('λύώ λύω');
  await dock.locator('[data-letter="2"]').tap();
  // Replacing a mark on an accented letter leaves other restored text intact.
  await named(dock, 'Grave').tap();
  assert.equal(nfd(await field.inputValue()), nfd('λύὼ λύω'));
  await named(dock, 'Grave').tap();
  await named(dock, 'Grave').tap();
  assert.equal(nfd(await field.inputValue()), nfd('λυὼ λύω'));
  assert.equal(await field.evaluate(el => el.selectionStart), 3);
  await field.evaluate(el => el.setSelectionRange(0, 2));
  await named(dock, 'Backspace').tap();
  assert.equal(nfd(await field.inputValue()), nfd('ὼ λύω'));
  await field.fill('λύω');
  await dock.locator('[data-letter="2"]').tap();
  await named(dock, 'Acute').tap();
  assert.equal(await field.inputValue(), 'λυώ');

  await page.evaluate(() => {
    window.closedDuringHandoff = false;
    new MutationObserver(records => {
      if (records.some(record => record.oldValue !== null)) window.closedDuringHandoff = true;
    }).observe(document.getElementById('keyboard'), {attributes: true, attributeFilter: ['hidden'], attributeOldValue: true});
    const practice = document.getElementById('practice');
    const setter = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML').set;
    const intermediate = document.createElement('button');
    document.body.append(intermediate);
    Object.defineProperty(practice, 'innerHTML', {configurable: true, set(html) {
      delete practice.innerHTML;
      intermediate.focus({preventScroll: true});
      setter.call(practice, html);
      intermediate.remove();
    }});
  });
  await named(dock, 'Next').tap();
  assert.equal(await dock.locator('[data-letter][aria-pressed=true]').count(), 0);
  await named(dock, 'No Principal Part').tap();
  await named(dock, 'Next').tap();
  await named(dock, 'No Principal Part').tap();
  await named(dock, 'Next').tap();
  assert.equal(await field.getAttribute('data-answer-index'), '3');
  assert(await field.evaluate(el => el === document.activeElement));
  assert.equal(await page.evaluate(() => window.closedDuringHandoff), false);
  assert.equal(await page.locator('#completion-status').innerText(), '3 of 5 answered');

  // Simulate a vertical viewport offset change without a resize.
  await page.evaluate(() => {
    const field = document.activeElement;
    scrollBy(0, field.getBoundingClientRect().top - 30);
    visualViewport.offsetTop = 52;
    visualViewport.dispatchEvent(new Event('scroll'));
  });
  await page.waitForFunction(() => document.activeElement.getBoundingClientRect().top >= 58);
  const active = await field.boundingBox();
  assert(active.y + active.height < (await dock.boundingBox()).y);
  await page.evaluate(() => {
    document.activeElement.style.minHeight = '82px';
    visualViewport.height = 195;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await page.waitForFunction(() => {
    const bounds = document.activeElement.getBoundingClientRect();
    return bounds.top >= visualViewport.offsetTop && bounds.bottom <= document.querySelector('#keyboard').getBoundingClientRect().top;
  }, null, {timeout: 3000});
  await page.evaluate(() => {
    document.activeElement.style.removeProperty('min-height');
    visualViewport.offsetTop = 0;
    visualViewport.height = 640;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await named(dock, 'Hide Keyboard').tap();
  assert(await dock.isHidden());
  await field.tap();
  assert(await dock.isVisible());
  await page.locator('#previous-card').click();
  assert.equal(await field.inputValue(), '—');
  assert(await page.locator('#session-results').isHidden());
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Versioned asset, restored accents, focus handoff and short/offset visual viewport adjustments passed');
}

async function multipleAccents(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(6500);
  const dock = page.locator('#keyboard');
  const setting = dock.getByRole('group',{name:'Multiple Accents'});
  const choose = async option => {
    await named(dock, 'Keyboard Settings').click();
    const checked = setting.getByRole('radio',{name:option});
    await checked.evaluate(el=>el.closest('label').click());
    await named(dock, 'Keyboard Settings').click();
  };
  try {
    for (const rule of ['presence','ignore','strict']) {
      for (const stored of [false,true]) {
        await page.goto(new URL('principal-parts.html?mode=worksheet',base).href);
        await page.evaluate(value=>localStorage.setItem('greeky-keyboard-layout-multiple-accents',value?'on':'off'),stored);
        await page.reload();
        await page.locator('#mode-configuration > summary').click();
        await page.locator(`label:has([name=accent][value=${rule}])`).click();
        await named(page,'Start Practice').click();
        const replace = named(page, 'Start New Session');
        if (await replace.isVisible()) await replace.click();
        const field=page.locator('#a0');
        await field.fill('άβα α');
        await named(dock,'Keyboard Settings').click();
        const forced = rule==='strict';
        assert.equal(await setting.getByRole('radio',{name:'On'}).isChecked(),forced||stored);
        assert.equal(await setting.getByRole('radio',{name:'On'}).isDisabled(),forced);
        if(forced) assert.match(await dock.locator('#multiple-accents-context').innerText(),/Require Exact Accents/);
        await named(dock,'Keyboard Settings').click();
        await dock.locator('[data-letter="2"]').click();
        await named(dock,'Acute').click();
        assert.equal(await field.inputValue(),forced||stored?'άβά α':'αβά α');
        assert.equal(await page.evaluate(()=>localStorage.getItem('greeky-keyboard-layout-multiple-accents')),stored?'on':'off');
        await named(dock,'Grave').click();
        assert.equal(await field.inputValue(),forced||stored?'άβὰ α':'αβὰ α');
        await named(dock,'Clear').click();
        await named(dock,'Undo').click();
        assert.equal(await field.inputValue(),forced||stored?'άβὰ α':'αβὰ α');
        if (!forced) {
          await choose(stored?'Off':'On');
          assert.equal(await page.evaluate(()=>localStorage.getItem('greeky-keyboard-layout-multiple-accents')),stored?'off':'on');
          assert.equal(await field.inputValue(),stored?'άβὰ α':'αβὰ α');
        }
      }
    }
  } finally {await page.close();}
  console.log('Multiple Accents: all six grading/persistence contexts, replacement and Undo passed');
}

async function answerFieldFocus(browser) {
  for (const appearance of ['light','dark']) {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    try {
      await page.addInitScript(theme=>localStorage.setItem('greeky.appearance.v1',theme),appearance);
      await page.goto(new URL('principal-parts.html',base).href);
      await named(page,'Start Practice').click();
      const greek=page.locator('#a0'), next=page.locator('#a1'), english=page.locator('#a5');
      const dock=page.locator('#keyboard');
      const frame=field=>field.locator('..');
      const style=field=>frame(field).evaluate(el=>{
        const css=getComputedStyle(el), rect=el.getBoundingClientRect();
        return {border:css.borderTopStyle, color:css.borderTopColor, width:css.borderTopWidth, w:rect.width,h:rect.height};
      });
      const focus=appearance==='dark'?'rgb(211, 149, 104)':'rgb(150, 87, 47)';
      const neutral=appearance==='dark'?'rgb(121, 138, 155)':'rgb(123, 124, 118)';
      const before=await style(greek);
      assert.equal(before.color,neutral);
      assert.equal(await greek.inputValue(),'');
      await greek.tap();
      const active=await style(greek);
      assert.deepEqual(active,{...before,border:'solid',color:focus,width:'1px'});
      assert.equal(await greek.evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
      await greek.fill('ἀνθρώπων'.repeat(8));
      await named(dock,'Move Caret to End').click();
      assert(await frame(greek).evaluate(el=>el.scrollLeft>0));
      assert.deepEqual(await style(greek),active);
      await named(dock,'Hide Keyboard').click();
      assert(await dock.isHidden());
      assert.deepEqual(await style(greek),active);
      await page.keyboard.press('Tab');
      assert(await next.evaluate(el=>el===document.activeElement));
      assert.equal((await style(next)).color,focus);
      assert.equal((await style(greek)).color,neutral);
      assert.equal(await page.locator('label[for=a1]').evaluate(el=>getComputedStyle(el).textDecorationLine),'underline');
      await named(dock,'Next').click();
      assert(await page.locator('#a2').evaluate(el=>el===document.activeElement));
      await english.tap();
      assert(await dock.isHidden());
      assert.equal((await style(english)).color,focus);
      await named(page,'Keyboard Help').click();
      const preview=page.getByRole('textbox',{name:'Tutorial Word'});
      assert.equal((await style(preview)).color,neutral);
      assert.equal((await style(preview)).border,'solid');
      assert(await preview.evaluate(el=>el===document.activeElement));
      assert.equal(await dock.locator('.letter-editor').evaluate(el=>getComputedStyle(el).borderTopColor),focus);
      await named(dock,'Close Tutorial').click();
      assert.equal(await greek.inputValue(),'ἀνθρώπων'.repeat(8));
    } finally {await page.close();}
  }
  console.log('Answer fields: solid neutral and copper boundaries, empty and long answers, native entry, Tab, Next, dock dismissal and tutorial passed');
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    await keyboardPractice(browser, 320, 568);
    await keyboardPractice(browser, 390, 740);
    await modes(browser);
    await stabilization(browser);
    await multipleAccents(browser);
    await answerFieldFocus(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
