const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const roles = ['paper', 'surface', 'ink', 'primary', 'on-primary', 'focus', 'control-line', 'line',
  'correct', 'correct-fill', 'incorrect', 'incorrect-fill', 'reference-line'];
const references = {
  light: 'efeae1 f8f5ef 192f44 192f44 ffffff 96572f 7b7c76 c6c3bb 106427 cceecf a10e0e f5c5c1 686661',
  dark: '14283f 23394e f8f5ef d39568 14283f d39568 798a9b 4b5e71 8af3a7 1f5a4c fabbba 582d3a b6b3ac'
};

function luminance(hex) {
  return [0.2126, 0.7152, 0.0722].reduce((total, weight, index) => {
    const channel = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255;
    return total + weight * (channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  }, 0);
}

const pairs = [
  ['ink', 'paper', 4.5], ['ink', 'surface', 4.5], ['primary', 'on-primary', 4.5],
  ['focus', 'surface', 3], ['focus', 'paper', 3], ['focus', 'on-selection', 4.5], ['control-line', 'surface', 3],
  ['control-line', 'paper', 3], ['reference-line', 'surface', 3],
  ['correct', 'correct-fill', 4.5], ['incorrect', 'incorrect-fill', 4.5]
];

const type = {
  'section h2': ['20px', '700'],
  'section:nth-of-type(2) > p': ['16px', '400'],
  '.study-support': ['14px', '400'],
  '.study-field-label': ['18px', '600'],
  '.study-prompt': ['36px', '400'],
  '.study-field.greek': ['26px', '400'],
  '.study-passage': ['27px', '400'],
  '.study-choice': ['16px', '500'],
  '.study-action': ['19px', '600']
};

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({colorScheme, viewport: {width: 320, height: 680}});
      await page.goto(new URL('dev/foundation-gallery.html', base).href);
      for (const appearance of ['light', 'dark']) {
        if (appearance === 'dark') await page.getByRole('button', {name: 'Dark Appearance'}).click();
        const single = page.getByRole('group', {name: 'Single Selection'});
        const selected = single.locator('label:has(input:checked)');
        const available = single.locator('label:has(input:not(:checked):not(:disabled))');
        const tokens = await page.evaluate(names => Object.fromEntries(names.map(name => [
          name, getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim()
        ])), roles);
        assert.deepEqual(Object.values(tokens), references[appearance].split(' ').map(color => '#' + color));
        tokens['on-selection'] = await page.locator('html').evaluate(node =>
          getComputedStyle(node).getPropertyValue('--on-selection').trim());
        for (const [first, second, min] of pairs) {
          const values = [luminance(tokens[first]), luminance(tokens[second])].sort((a, b) => b - a);
          const ratio = (values[0] + .05) / (values[1] + .05);
          assert(ratio >= min, `${appearance} ${first}/${second}: ${ratio.toFixed(2)} < ${min}`);
          if (colorScheme === 'light') console.log(appearance, first, second, ratio.toFixed(2));
        }
        const style = (locator, property) => locator.evaluate((el, prop) => getComputedStyle(el)[prop], property);
        assert.equal(await style(selected, 'backgroundColor'), await style(available, 'backgroundColor'));
        assert.equal(await style(selected, 'borderTopWidth'), '1px');
        assert.match(await style(selected, 'boxShadow'), /1px inset/);
        const first = single.getByRole('radio', {name: 'Worksheet'});
        const second = single.getByRole('radio', {name: 'Reverse Recall'});
        const firstLabel = single.locator('label').first();
        await firstLabel.scrollIntoViewIfNeeded();
        const original = await firstLabel.boundingBox();
        await second.focus();
        await page.keyboard.press('Space');
        assert(await second.isChecked());
        assert(!(await first.isChecked()));
        assert.deepEqual(await firstLabel.boundingBox(), original);
        assert(await single.getByRole('radio', {name: 'Unavailable'}).isDisabled());
        await first.check();

        const multiple = page.getByRole('group', {name: 'Multiple Selection'});
        await multiple.getByRole('button', {name: 'Select All'}).click();
        assert.equal(await multiple.locator('input:checked').count(), 2);
        await multiple.getByRole('button', {name: 'Clear All'}).click();
        assert.equal(await multiple.locator('input:checked').count(), 0);
        assert(await first.isChecked());
        await multiple.getByRole('checkbox', {name: '2nd Principal Part'}).check();
        assert.equal(await multiple.locator('input:checked').count(), 1);
        assert.equal(await multiple.locator('input:not(:checked)').count(), 1);
        assert.equal(await style(single, 'borderTopWidth'), '0px');
        assert.equal(await style(multiple, 'borderTopWidth'), '0px');

        const binary = page.getByRole('group', {name: 'Shuffle Questions'});
        const on = binary.getByRole('radio', {name: 'On'});
        const off = binary.getByRole('radio', {name: 'Off'});
        const segment = binary.locator('label').last();
        await binary.scrollIntoViewIfNeeded();
        const joined = await binary.boundingBox();
        const segmentSize = await segment.boundingBox();
        await on.focus();
        await page.keyboard.press('ArrowRight');
        assert(await off.isChecked());
        assert.equal(await style(segment, 'fontWeight'), '700');
        assert.equal(await style(segment, 'backgroundColor'), await style(selected, 'borderTopColor'));
        assert.deepEqual(await binary.boundingBox(), joined);
        assert.deepEqual(await segment.boundingBox(), segmentSize);
        await off.focus();
        await page.keyboard.press('ArrowLeft');
        assert(await on.isChecked());
        for (const [state, label, symbol] of [['correct', 'Correct', '✓'], ['incorrect', 'Incorrect', '×']]) {
          const specimen = page.locator(`.study-choice[data-feedback="${state}"]`);
          assert.equal(await specimen.locator('span').first().innerText(), label);
          const indicator = specimen.locator('span[aria-hidden="true"]');
          assert.equal(await indicator.innerText(), symbol);
          assert((await indicator.boundingBox()).x > (await specimen.locator('span').first().boundingBox()).x);
        }
        for (const [selector, [size, weight]] of Object.entries(type)) {
          const example = page.locator(selector).first();
          assert.equal(await style(example, 'fontSize'), size, selector);
          assert.equal(await style(example, 'fontWeight'), weight, selector);
        }
        for (const [selector, min] of [['.study-action', 50], ['.study-choice', 44], ['.study-field', 54]]) {
          assert((await page.locator(selector).first().boundingBox()).height >= min);
        }
        for (const [width, scale, stacked] of [[375, '100%', false], [390, '100%', false],
          [320, '100%', true], [390, '150%', true]]) {
          await page.setViewportSize({width, height: 844});
          await page.locator('html').evaluate((el, size) => { el.style.fontSize = size; }, scale);
          const previous = await page.getByRole('button', {name: 'Previous Question'}).boundingBox();
          const primary = await page.getByRole('button', {name: 'Check Answer'}).boundingBox();
          if (stacked) {
            assert.equal(previous.x, primary.x);
            assert.equal(previous.width, primary.width);
            assert(primary.y >= previous.y + previous.height);
          } else {
            assert.equal(previous.y, primary.y);
            assert(primary.x >= previous.x + previous.width);
          }
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          if (process.env.LGG_EVIDENCE_DIR && colorScheme === 'light' && scale === '150%') {
            await page.locator('.gallery-action-pair').screenshot({
              path: `${process.env.LGG_EVIDENCE_DIR}/gallery-actions-stacked-${appearance}.png`
            });
          }
        }
        await page.locator('html').evaluate(el => { el.style.fontSize = ''; });
        await page.setViewportSize({width: 390, height: 844});
        await page.keyboard.press('Tab');
        await page.locator('.study-field').focus();
        assert.equal(await style(page.locator('.study-field'), 'outlineWidth'), '2px');
        if (process.env.LGG_EVIDENCE_DIR && colorScheme === 'light') {
          await page.screenshot({path: `${process.env.LGG_EVIDENCE_DIR}/gallery-on-${appearance}.png`, fullPage: true});
          await off.focus();
          await page.keyboard.press('Space');
          assert(await off.isChecked());
          await page.screenshot({path: `${process.env.LGG_EVIDENCE_DIR}/gallery-off-${appearance}.png`, fullPage: true});
          await on.focus();
          await page.keyboard.press('Space');
        }
        for (const [width, height] of [[320, 680], [568, 320]]) {
          await page.setViewportSize({width, height});
          await page.locator('html').evaluate(el => { el.style.fontSize = '150%'; });
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        await page.locator('html').evaluate(el => { el.style.fontSize = ''; });
        await page.setViewportSize({width: 320, height: 680});
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
