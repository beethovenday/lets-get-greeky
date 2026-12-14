const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

const base = process.env.SYNTAX_TEST_URL ?? 'http://127.0.0.1:3000/';
const password = fs.readFileSync(process.env.SYNTAX_PREVIEW_PASSWORD_FILE, 'utf8').trim();
const path = 'syntax-lab/exercise.json';

async function run(browser) {
  const anonymous = await browser.newContext();
  for (const route of ['', path]) {
    const denied = await anonymous.request.get(new URL(route, base).href);
    assert.equal(denied.status(), 401);
    assert.ok(denied.headers()['www-authenticate'].startsWith('Basic '));
  }
  await anonymous.close();

  const context = await browser.newContext({
    viewport: {width: 320, height: 680},
    hasTouch: true,
    httpCredentials: {username: 'demo', password}
  });
  const content = await context.request.get(new URL(path, base).href);
  assert.equal(content.status(), 200);
  assert.match(content.headers()['cache-control'], /no-store/);
  const exercise = await content.json();
  for (const route of ['/.git/config', '/syntax-lab/preview.py', '/password', '/exercise.json']) {
    assert.equal((await context.request.get(new URL(route, base).href)).status(), 404);
  }

  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', {name, exact: true});
  const word = (container, id) => page.locator(`#${container} [data-token="${id}"]`);
  const pressed = async (locator, value) => assert.equal(await locator.getAttribute('aria-pressed'), String(value));
  const full = page.locator('#full-passage');
  const field = page.locator('#agreement');
  const check = button('Check Answer');
  const undo = button('Undo Agreement Edit');
  const clear = button('Clear Agreement');
  const restart = button('Restart Exercise');
  const result = page.locator('#result');
  const fullToggle = page.locator('#full-passage summary');
  const contrast = async control => {
    const ratio = await control.evaluate(element => {
      const css = getComputedStyle(element);
      const luminance = color => color.match(/\d+/g).map(Number)
        .map(channel => channel / 255)
        .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
      const values = [css.color, css.backgroundColor].map(luminance);
      return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
    });
    assert.ok(ratio >= 4.5);
  };

  await page.goto(base);
  await page.getByRole('link', {name: 'Syntax Lab'}).click();
  await page.locator('#question').waitFor();
  assert.equal(await page.locator('#question').textContent(), exercise.question);
  assert.equal(await full.getAttribute('open'), null);
  assert.ok(await check.isDisabled());
  assert.ok(await page.locator('#prerequisite').isVisible());

  const excerpt = exercise.tokens.slice(...exercise.excerpt);
  const passageText = tokens => tokens.map(token => token.break ? '\n\n' :
    token.text ?? token.word + (token.number ?? '')).join('');
  assert.equal(await page.locator('#excerpt-text').textContent(), passageText(excerpt));
  const target = excerpt.find(token => token.number);
  assert.equal(await page.locator('#excerpt-text strong sup').textContent(), String(target.number));
  const agreeing = excerpt.find(token => token.word === exercise.agreement.expected);
  const duplicate = exercise.tokens.find(token => token.word === agreeing.word && token.id !== agreeing.id);
  const other = excerpt.filter(token => token.word)[1];

  await fullToggle.click();
  assert.equal((await page.locator('#full-text p').allTextContents()).join('\n\n'), passageText(exercise.tokens));
  assert.equal(await page.locator('#full-text sup').count(), 9);
  await word('full-text', duplicate.id).click();
  assert.equal(await field.inputValue(), duplicate.word);
  await pressed(word('excerpt-text', agreeing.id), false);
  await word('excerpt-text', agreeing.id).scrollIntoViewIfNeeded();
  const scrollBeforeTap = await page.evaluate(() => scrollY);
  await word('excerpt-text', agreeing.id).tap();
  assert.equal(await page.evaluate(() => scrollY), scrollBeforeTap);
  assert.equal(await field.inputValue(), agreeing.word);
  await pressed(word('full-text', agreeing.id), true);
  await pressed(word('full-text', duplicate.id), false);
  assert.equal(await field.evaluate(node => document.activeElement === node), false);
  assert.ok(await page.locator('#keyboard').isHidden());
  await fullToggle.click();
  await word('excerpt-text', other.id).click();
  await word('excerpt-text', other.id).click();
  assert.equal(await field.inputValue(), '');
  await undo.click();
  assert.equal(await field.inputValue(), other.word);
  await undo.click();
  await pressed(word('excerpt-text', agreeing.id), true);
  await fullToggle.click();
  await pressed(word('full-text', agreeing.id), true);
  await undo.click();
  await pressed(word('full-text', duplicate.id), true);
  await undo.click();
  assert.equal(await field.inputValue(), '');
  assert.ok(await undo.isDisabled());

  await word('excerpt-text', agreeing.id).focus();
  await page.keyboard.press('Space');
  assert.equal(await word('excerpt-text', agreeing.id).evaluate(word => word.matches(':focus-visible')), true);
  await pressed(word('excerpt-text', agreeing.id), true);
  await field.fill(agreeing.word + ' student entry');
  await pressed(word('excerpt-text', agreeing.id), false);
  await undo.click();
  await pressed(word('excerpt-text', agreeing.id), true);
  await clear.click();
  assert.equal(await field.inputValue(), '');
  await undo.click();
  await pressed(word('excerpt-text', agreeing.id), true);

  for (const {options, expected} of exercise.groups) {
    const choice = button(expected);
    for (const option of options) assert.ok(await button(option).isEnabled());
    await choice.click();
    await pressed(choice, true);
    await choice.click();
    await pressed(choice, false);
    await choice.click();
  }
  assert.equal(await result.textContent(), '');
  await clear.click();
  assert.ok(await check.isDisabled());
  await pressed(button(exercise.groups[0].expected), true);
  await undo.click();
  assert.ok(await check.isEnabled());

  await page.getByRole('link', {name: /Return to Home/}).click();
  await page.getByRole('link', {name: 'Syntax Lab'}).click();
  assert.ok(await check.isEnabled());
  assert.equal(await field.inputValue(), agreeing.word);
  await pressed(word('full-text', agreeing.id), true);

  for (const [width, height] of [[320, 680], [390, 844], [844, 390]]) {
    await page.setViewportSize({width, height});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.setViewportSize({width: 320, height: 680});
  const sizes = await page.locator('#excerpt-text .word').evaluateAll(words =>
    words.map(word => [word.offsetWidth, word.offsetHeight]));
  assert.ok(sizes.every(([width, height]) => width >= 24 && height >= 24));
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.evaluate(() => { document.documentElement.style.fontSize = ''; });

  await button('Greek Keyboard').click();
  const dock = page.locator('#keyboard');
  await dock.waitFor();
  assert.equal(await field.getAttribute('inputmode'), 'none');
  assert.equal(await dock.getByText('No PP', {exact: true}).count(), 0);
  await dock.getByRole('button', {name: 'More'}).click();
  await dock.getByRole('button', {name: 'Alphabetical (Α–Ω)'}).click();
  assert.equal(await dock.getAttribute('data-keyboard-layout'), 'alphabetical');
  await dock.getByRole('button', {name: 'More'}).click();
  await dock.getByRole('button', {name: 'Clear'}).click();
  assert.equal(await field.inputValue(), '');
  await undo.click();
  assert.equal(await field.inputValue(), agreeing.word);
  await dock.getByRole('button', {name: 'Backspace'}).click();
  assert.notEqual(await field.inputValue(), agreeing.word);
  assert.equal(await result.textContent(), '');
  await dock.getByRole('button', {name: 'Done'}).click();
  assert.ok(await dock.isHidden());
  assert.equal(await field.getAttribute('inputmode'), 'text');
  await page.locator('#help summary').click();
  await button('Keyboard Tutorial').click();
  assert.ok(await page.getByRole('region', {name: 'Keyboard Tutorial'}).isVisible());
  await button('Close Tutorial').click();
  assert.ok(await dock.isHidden());

  const correct = exercise.groups.map(group => group.expected);
  const first = exercise.groups[0].options.find(option => option !== correct[0]);
  await button(first).click();
  const unmatched = '  student entry  ';
  await field.fill(unmatched);
  await check.click();
  assert.match(await result.textContent(), /Review/);
  assert.equal(await page.locator('.outcome.incorrect').count(), 2);
  assert.equal(await page.locator('.outcome.correct').count(), 5);
  assert.equal(await page.locator('.expected').count(), 2);
  assert.equal(await page.locator('.submitted-agreement').textContent(), unmatched);
  assert.ok(await button(first).isDisabled());
  assert.ok(await check.isDisabled());
  await contrast(button(first));
  await contrast(button(correct[0]));
  assert.ok(await word('excerpt-text', agreeing.id).isDisabled());
  await fullToggle.click();
  await fullToggle.click();

  await restart.click();
  await button('Cancel').click();
  assert.equal(await page.locator('.submitted-agreement').textContent(), unmatched);
  assert.equal(await page.locator('.outcome.incorrect').count(), 2);
  await restart.click();
  await button('Restart').click();
  await field.waitFor();
  assert.equal(await field.inputValue(), '');
  assert.ok(await undo.isDisabled());
  assert.equal(await full.getAttribute('open'), '');
  assert.equal(await page.locator('.word[aria-pressed=true]').count(), 0);
  assert.equal(await result.textContent(), '');
  await contrast(button(correct[0]));

  for (const variant of exercise.agreement.accepted) {
    const original = ' ' + variant.normalize('NFD') + ' ';
    await field.fill(original);
    for (const expected of correct) await button(expected).click();
    assert.equal(await button(correct[0]).evaluate(element =>
      getComputedStyle(element).textDecorationLine), 'underline');
    await contrast(button(correct[0]));
    await check.click();
    assert.equal(await result.textContent(), 'All answers are correct.');
    assert.equal(await page.locator('.outcome.correct').count(), 7);
    assert.equal(await page.locator('.submitted-agreement').textContent(), original);
    await restart.click();
    await button('Restart').click();
  }
  assert.deepEqual(errors, []);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    await run(browser);
    console.log('Syntax Lab browser acceptance passed');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
