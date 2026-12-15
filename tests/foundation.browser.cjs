const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const link = (page, name) => page.getByRole('link', {name, exact:true});
const button = (page, name) => page.getByRole('button', {name, exact:true});
const toggle = page => button(page, 'Dark Appearance');

async function checkAppearance(page, theme) {
  await page.waitForLoadState('domcontentloaded');
  assert.equal(await page.locator('html').getAttribute('data-appearance'), theme);
  assert.equal(await toggle(page).getAttribute('aria-pressed'), String(theme === 'dark'));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({viewport:{width:320,height:680},isMobile:true,hasTouch:true,colorScheme});
      const errors = [];
      page.setDefaultTimeout(7500);
      page.on('pageerror', error => errors.push(error));
      await page.goto(base);
      await checkAppearance(page,'light');
      assert.equal(await page.getByRole('link',{name:/Vocab Vortex|Syntax Lab/}).count(),0);
      await toggle(page).click();
      await checkAppearance(page,'dark');
      await link(page,'Open Principal Parts Lab').click();
      await checkAppearance(page,'dark');
      const help = button(page, 'Keyboard Help');
      await help.click();
      assert(await page.locator('#keyboard').isVisible());
      await button(page, 'Close Tutorial').click();
      assert(await help.evaluate(node => node === document.activeElement));
      await page.locator('[data-mode=worksheet]').click();
      await button(page,'Start Practice').click();
      const answer = page.locator('#session input[type=text]').first();
      await answer.fill('λύω');
      await toggle(page).click();
      await checkAppearance(page,'light');
      assert.equal(await answer.inputValue(),'λύω');
      await button(page,'Practice Modes').click();
      await button(page,'Resume Practice').click();
      assert.equal(await answer.inputValue(),'λύω');
      await button(page,'Practice Modes').click();
      await link(page,'Let’s Get Greeky').click();
      await link(page,'Open Quick Greek').click();
      await checkAppearance(page,'light');
      await button(page,'Start Mixed Practice').click();
      const heading = await page.locator('#question-heading').textContent();
      const [tutorial] = await Promise.all([
        page.waitForEvent('popup'),
        page.getByRole('link', {name:/^Keyboard Help/}).click(),
      ]);
      await tutorial.locator('#keyboard').waitFor();
      await tutorial.close();
      assert.equal(await page.locator('#question-heading').textContent(),heading);
      await toggle(page).click();
      await checkAppearance(page,'dark');
      assert.equal(await page.locator('#question-heading').textContent(),heading);
      await page.reload();
      await checkAppearance(page,'dark');
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('Entry navigation, all four app/OS appearance combinations, preference persistence and active practice preservation passed.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
