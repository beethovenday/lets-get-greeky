const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const url = new URL('vocab-vortex/',base).href;
const btn = (root, name) => root.getByRole('button',{name,exact:true});
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem('greeky.vocab-vortex.v1')));
const mode = async (page,name) => {
  const disclosure = page.locator('#choose-mode');
  if (!(await disclosure.evaluate(node=>node.open))) await disclosure.locator('summary').first().click();
  await page.getByRole('radio',{name:new RegExp('^'+name)}).check();
};


async function audit(page,label) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),label);
  if (!process.env.AXE_PATH) return;
  if (!(await page.evaluate(() => Boolean(window.axe)))) await page.addScriptTag({path:process.env.AXE_PATH});
  const violations = await page.evaluate(async () => (await axe.run({
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
  })).violations.map(({id,nodes}) => [id,nodes.map(node => ({target:node.target,reason:node.failureSummary}))]));
  assert.deepEqual(violations,[],label);
}

async function library(page) {
  await btn(page,'Change Selection').click();
  await audit(page,'Vocabulary Library');
  const query = page.getByRole('searchbox');
  for (const term of ['σῶμα','soma','body']) {
    await query.fill(term);
    assert.match(await page.locator('#entry-list').innerText(),/σῶμα/);
  }
  await btn(page,'Clear Selection').click();
  await btn(page,'Select All Shown').click();
  const body = page.getByRole('checkbox',{name:/σῶμα/});
  assert(await body.isChecked());
  await btn(page,'Clear Search').click();
  await page.getByText('Filters',{exact:true}).click();
  await page.getByRole('checkbox',{name:'Noun',exact:true}).check();
  await page.getByRole('checkbox',{name:'Adjective',exact:true}).check();
  await page.getByRole('checkbox',{name:'Third',exact:true}).check();
  assert(await body.isChecked());
  await btn(page,'Clear Filters').click();
  await btn(page,'View Selected').click();
  assert.equal(await page.locator('#entry-list input').count(),1);
  await page.getByLabel('Personal Set Name').fill('Bodies');
  await btn(page,'Save Selection as Personal Set').click();
  await page.getByRole('checkbox',{name:'Starter Selection'}).check();
  await page.getByRole('checkbox',{name:'Bodies'}).check();
  await btn(page,'Add Selected Collections').click();
  assert.match(await page.locator('#library-count').innerText(),/16 entries selected/);
  assert.deepEqual((await state(page)).sets[0].ids,['body']);
  await btn(page,'Start Mixed Practice From Collections').click();
  assert((await state(page)).sessions.mixed.effective.includes('body'));
  await btn(page,'Back to Vocab Vortex').click();
  await btn(page,'Change Selection').click();
  await btn(page,'Clear Selection').click();
  await query.fill('body');
  await btn(page,'Select All Shown').click();
  await btn(page,'Use Selection').click();
  assert.deepEqual((await state(page)).active,['body']);
}

async function complete(page) {
  await mode(page,'Complete Lexical Entry');
  await btn(page,'Start Practice').click();
  await btn(page,'Start With Eligible Entries').click();
  const genitive = page.getByLabel('Genitive Singular',{exact:true});
  const article = page.getByLabel('Article',{exact:true});
  const definition = page.getByLabel('Definition',{exact:true});
  const dock = page.locator('#keyboard');
  await btn(page,'Keyboard Help').click();
  assert(await page.getByRole('heading',{name:'Keyboard Tutorial'}).isVisible());
  await btn(dock,'Close Tutorial').click();
  await genitive.tap();
  assert(await dock.isVisible());
  await audit(page,'Active Greek Keyboard');
  await genitive.fill('σώματος');
  await dock.locator('[data-letter="1"]').tap();
  await btn(dock,'Move Caret to End').tap();
  assert.equal(await genitive.evaluate(node=>node.selectionStart),7);
  assert.equal(await dock.locator('[data-letter][aria-pressed="true"]').count(),0);
  await btn(dock,'Next').tap();
  assert(await article.evaluate(node=>document.activeElement===node));
  assert(await dock.isVisible());
  await article.fill('τό');
  await btn(dock,'Next').tap();
  assert(await definition.evaluate(node=>document.activeElement===node));
  assert(await dock.isHidden());
  await definition.fill('the body');
  await page.reload();
  await btn(page,'Resume Complete Lexical Entry').click();
  assert.equal(await definition.inputValue(),'the body');
  assert.equal(await genitive.inputValue(),'σώματος');
  await btn(page,'Check Answer').click();
  await btn(page,'Finish Practice').click();
  assert.match(await page.locator('#results-summary').innerText(),/3 of 3 responses correct/);
  await audit(page,'Practice Results');
  assert(await page.getByText('Expected Answer',{exact:true}).count());
  await btn(page,'Back to Vocab Vortex').click();
}

async function otherModes(page) {
  await mode(page,'Preposition Practice');
  await btn(page,'Start Practice').click();
  assert.match(await page.locator('#dialog-body').innerText(),/No selected entries/);
  await btn(page.getByRole('dialog'),'Choose Temporary Additions').click();
  await page.getByRole('searchbox').fill('διά');
  await btn(page,'Select All Shown').click();
  await btn(page,'Use Additions and Start').click();
  await btn(page,'Start With Eligible Entries').click();
  assert.deepEqual((await state(page)).active,['body']);
  assert.deepEqual((await state(page)).sessions.preposition.additions,['through']);
  const index = (await state(page)).sessions.preposition.questions.findIndex(item=>item.components[0].kind==='multiple');
  for (let i=0;i<index;i++) await btn(page,'Skip Question').click();
  await page.getByRole('checkbox',{name:'Genitive',exact:true}).check();
  await page.getByRole('checkbox',{name:'Accusative',exact:true}).check();
  assert.equal((await state(page)).sessions.preposition.evaluated[index],undefined);
  await btn(page,'Check Answer').click();
  assert.equal((await state(page)).sessions.preposition.evaluated[index][0].status,'correct');
  await btn(page,'Back to Vocab Vortex').click();
  await page.reload();
  await btn(page,'Resume Preposition Practice').click();
  assert.deepEqual((await state(page)).sessions.preposition.additions,['through']);
  await btn(page,'Finish Practice').click();
  await btn(page,'Finish Anyway').click();
  await btn(page,'Practice Missed (1 entry)').click();
  assert.deepEqual((await state(page)).sessions.preposition.original,['through']);
  await btn(page,'Back to Vocab Vortex').click();
  await mode(page,'Definition Recall');
  await btn(page,'Start Practice').click();
  await btn(page,'Start With Eligible Entries').click();
  await btn(page,'Back to Vocab Vortex').click();
  await btn(page,'Start Practice').click();
  await btn(page,'Start With Eligible Entries').click();
  await btn(page,'Cancel').click();
  assert((await state(page)).sessions.definition);
  await btn(page,'Discard Definition Recall').click();
  await btn(page,'Cancel').click();
  assert((await state(page)).sessions.definition);
  await btn(page,'Discard Definition Recall').click();
  await btn(page,'Discard Session').click();
  assert.equal((await state(page)).sessions.definition,undefined);
}

async function mixed(browser) {
  for (const correct of [true,false]) {
    const page = await browser.newPage();
    await page.goto(url);
    await btn(page,'Start Mixed Practice').click();
    const saved = (await state(page)).sessions.mixed;
    const index = saved.questions.findIndex(item=>item.components[0].kind==='choice');
    for (let i=0;i<index;i++) await btn(page,'Skip Question').click();
    const spec = saved.questions[index].components[0];
    const chosen = correct ? spec.correct[0] : spec.options.find(value=>!spec.correct.includes(value));
    await page.getByRole('radio',{name:chosen,exact:true}).click();
    if (correct) await page.waitForFunction(before => document.getElementById('progress').textContent.startsWith('Question '+(before+2)+' '),index);
    else {
      await page.getByText('Incorrect',{exact:true}).waitFor();
      await btn(page,'Next Question').click();
    }
    assert.equal((await state(page)).sessions.mixed.evaluated[index][0].original,chosen);
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:320,height:600},isMobile:true,hasTouch:true,colorScheme:'dark'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error));
    await page.goto(base);
    await page.getByRole('link',{name:'Vocab Vortex'}).click();
    assert.equal(await page.locator('[data-app-version]').innerText(),'v0.1');
    assert.equal(await page.locator('html').getAttribute('data-appearance'),'dark');
    await audit(page,'Dark Home');
    await library(page);
    await complete(page);
    await otherModes(page);
    await page.getByLabel('Appearance').selectOption('light');
    await page.addStyleTag({content:'html { font-size: 150% }'});
    await audit(page,'Enlarged Light Home');
    assert.deepEqual(errors,[]);
    await mixed(browser);
    console.log('Vocab Vortex practice, selection, continuity, feedback, keyboard and appearance passed.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
