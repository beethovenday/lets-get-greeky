const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';

async function verify(browser, width) {
  const page = await browser.newPage({viewport:{width,height:760}, isMobile: width < 500, hasTouch: width < 500});
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  const id = name => page.locator('#' + name);
  const button = (name, context = page) => context.getByRole('button', {name, exact:true});
  const click = name => button(name).click();
  const mode = name => page.locator(`[data-mode=${name}]`).click();
  const config = () => id('mode-configuration').locator(':scope > summary').click();
  const targets = () => id('target-verbs').locator(':scope > summary').click();
  const choose = part => button(part, id('identify-response')).click();
  const current = () => page.locator('#practice input[type=text]');
  const next = () => id('next-card').click();
  const review = name => page.getByRole('radio', {name, exact:true}).check();
  const roundQuestions = () => page.evaluate(() => questions.map(({i,p,given}) => [i,p,given]));
  const focus = () => page.evaluate(() => document.activeElement?.dataset.identify);
  const footer = async name => {
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => !document.getElementById('results-nav').inert);
    await button(name, id('results-nav')).click();
  };

  const audit = await page.evaluate(() => {
    const fixture = [
      ['λύω', ['ἔ', 'ἕ'], 'ε\u0313\u0301', '—', 'χ', '—'],
      ['ἄγω', 'χ', '—', '—', '—', '—']
    ];
    const forms = indexReverseForms(fixture);
    return {
      current: [[...reverseForms.values()].filter(lexemes => lexemes.size > 1).length,
        [...reverseForms.values()].filter(lexemes => [...lexemes.values()].some(form => form.positions.size > 1)).length],
      duplicate: reverseQuestions(fixture, forms, [0], [1,2]).map(q => [q.given,q.positions]),
      eligible: reverseQuestions(fixture, forms, [0,1], [1,4]).map(q => q.given),
      alternative: assessIdentification([1,2],2),
      acceptedGreek: evaluate('λύω',['ἄγω','λύω']).ok
    };
  });
  assert.deepEqual(audit.current,[0,0]);
  assert.deepEqual(audit.duplicate,[['ἔ',[1,2]],['ἕ',[1]]]);
  assert.deepEqual(audit.eligible,['ἔ','ἕ']);
  assert.equal(audit.alternative.status,'correct');
  assert.equal(audit.acceptedGreek,true);

  await targets();
  await button('Clear', id('verb-selection')).click();
  await id('verbs').locator('input').nth(0).check();
  await id('verbs').locator('input').nth(1).check();
  await id('target-verbs').locator('summary').filter({hasText:'Principal Parts'}).click();
  for (const p of [3,4,5,6]) await id('parts').locator(`[data-part="${p}"]`).click();
  await config();
  await id('presentation').selectOption('full');
  await mode('reverse');
  await config();
  assert(await id('presentation-option').isHidden());
  assert.equal(await id('identify-parts').isChecked(),false);
  await id('identify-parts').check();
  await id('shuffle').uncheck();
  assert.match(await id('mode-summary').innerText(),/Identify principal parts/);
  await mode('target');
  await config();
  assert(await id('identify-option').isHidden());
  await click('Start Practice');
  assert.deepEqual(await roundQuestions(),[[0,1,'λύω'],[0,2,'λύω'],[1,1,'παιδεύω'],[1,2,'παιδεύω']]);
  assert.equal(await current().count(),1);
  assert.equal(await page.locator('.recall-card h3').innerText(),'λύω');
  assert.equal(await page.locator('.field-label').innerText(),'2nd PP');
  await current().focus();
  await button('No Principal Part',id('keyboard')).click();
  assert.equal(await current().inputValue(),'—');
  assert.match(await id('completion-status').innerText(),/1 of 4 answered/);
  await next();
  assert.equal(await page.locator('.field-label').innerText(),'3rd PP');
  await click('Previous Question');
  assert.equal(await current().inputValue(),'—');
  await click('Configure Mode');
  await click('Resume Practice');
  assert.equal(await current().inputValue(),'—');
  await click('Configure Mode');
  await mode('reverse');
  await click('Start Practice');
  await click('Start New Session');
  assert.equal(await current().count(),1);
  assert.equal(await page.locator('.recall-card h3').innerText(),'λύσω');
  assert.equal(await page.locator('.field-label').innerText(),'1st PP');
  assert.deepEqual(await id('identify-response').locator('button').allTextContents(),['2nd','3rd','4th','5th','6th']);
  await current().fill('ΛΎΩ');
  assert(await button('No Principal Part',id('keyboard')).isHidden());
  await button('Identify PP',id('keyboard')).click();
  assert(await id('keyboard').isHidden());
  assert.equal(await focus(),'1');
  await choose('4th');
  await choose('4th');
  assert.equal(await button('4th',id('identify-response')).getAttribute('aria-pressed'),'false');
  await choose('4th');
  assert.equal(await button('4th',id('identify-response')).getAttribute('aria-pressed'),'true');
  await next();
  await current().fill('wrong');
  await choose('3rd');
  await click('Previous Question');
  assert.equal(await current().inputValue(),'ΛΎΩ');
  assert.equal(await button('4th',id('identify-response')).getAttribute('aria-pressed'),'true');
  await next();
  await next();
  await current().fill('παιδεύω');
  await id('progress-review').locator('summary').click();
  assert.match(await page.locator('[data-card="2"]').innerText(),/Partially answered/);
  await page.locator('[data-card="3"]').click();
  await choose('3rd');
  assert.equal(await id('completion-status').innerText(),'6 of 8 answered');
  await click('Configure Mode');
  await id('identify-parts').uncheck();
  await click('Resume Practice');
  assert.equal(await button('3rd',id('identify-response')).getAttribute('aria-pressed'),'true');
  await click('Check Answers');
  assert.match(await id('confirmation-message').innerText(),/6\/8/);
  assert.match(await id('confirmation-message').innerText(),/2\/8/);
  await click('Continue Practicing');
  assert.match(await page.locator('#progress-review summary').innerText(),/Question 4 of 4/);
  await click('Check Answers');
  await click('Review Unanswered');
  assert.equal(await focus(),'1');
  assert.equal(await current().inputValue(),'παιδεύω');
  await next();
  await click('Check Answers');
  await click('Submit Anyway');
  assert.match(await id('result-actions').innerText(),/4 of 8 correct/);
  assert.match(await id('result-actions').innerText(),/Incorrect 2/);
  assert.match(await id('result-actions').innerText(),/Unanswered 2/);
  assert.match(await id('result-actions').innerText(),/1st PP Recall\s+2\/4/);
  assert.match(await id('result-actions').innerText(),/Principal Part Identification\s+2\/4/);
  assert.match(await id('result-actions').innerText(),/2 verbs to review/);
  assert.equal(await id('review-title').innerText(),'λύω');
  assert.deepEqual(await id('review-item').locator('article').evaluateAll(items => items.map(x=>x.dataset.status)),['correct','incorrect','incorrect','correct']);
  assert.match(await id('review-item').innerText(),/ΛΎΩ/);
  await review('Review Missed');
  await click('Next Verb');
  assert.deepEqual(await id('review-item').locator('article').evaluateAll(items => items.map(x=>x.dataset.status)),['correct','unanswered','unanswered','correct']);
  await page.evaluate(() => document.body.style.fontSize = '200%');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.evaluate(() => document.body.style.fontSize = '');
  await id('retry-options').locator('summary').click();
  await id('retry-verbs').locator('input').first().uncheck();
  await click('Repeat Selected Verbs');
  assert.deepEqual(await roundQuestions(),[[1,1,'παιδεύσω'],[1,2,'ἐπαίδευσα']]);
  assert.equal(await id('completion-status').innerText(),'0 of 4 answered');
  await current().fill('παιδεύω');
  await choose('2nd');
  await next();
  await current().fill('παιδεύω');
  await choose('3rd');
  await click('Check Answers');
  assert(await id('confirmation').isHidden());
  assert.match(await id('result-actions').innerText(),/4 of 4 correct/);
  await footer('Restart Full Set');
  assert.equal((await roundQuestions()).length,4);
  assert.equal(await id('completion-status').innerText(),'0 of 8 answered');
  await click('Configure Mode');
  await id('identify-parts').check();
  await page.reload();
  await config();
  assert(await id('identify-parts').isChecked());
  await mode('worksheet');
  await config();
  assert.equal(await id('presentation').inputValue(),'full');

  await targets();
  await button('Clear', id('verb-selection')).click();
  await id('verbs').locator('input').nth(9).check();
  await mode('reverse');
  await config();
  await id('identify-parts').uncheck();
  await click('Start Practice');
  assert.deepEqual(await roundQuestions(),[[9,1,'ἔσομαι']]);
  assert(await id('identify-response').isHidden());
  await current().fill('εἰμί');
  await click('Check Answers');
  assert.match(await id('result-actions').innerText(),/1 of 1 form correct/);
  assert.equal(await page.locator('.recall-breakdown').count(),0);
  await footer('Return to Practice Modes');
  await button('Clear',id('verb-selection')).click();
  for (const i of [0,1]) await id('verbs').locator('input').nth(i).check();
  await mode('target');
  await config();
  await id('shuffle').check();
  await page.evaluate(() => { Math.random = () => .5; });
  await click('Start Practice');
  const mixed = [[0,1,'λύω'],[1,2,'παιδεύω'],[0,2,'λύω'],[1,1,'παιδεύω']];
  assert.deepEqual(await roundQuestions(),mixed);
  await next();
  await click('Configure Mode');
  await click('Resume Practice');
  assert.deepEqual(await roundQuestions(),mixed);
  assert.match(await page.locator('#progress-review summary').innerText(),/Question 2 of 4/);
  await click('Configure Mode');
  await mode('worksheet');
  await config();
  await id('presentation').selectOption('focused');
  await click('Start Practice');
  await click('Start New Session');
  assert.equal(await page.locator('#practice input[type=text]').count(),2);
  await click('Next Verb');
  assert.equal(await page.locator('#practice input[type=text]').count(),2);
  assert.deepEqual(errors,[]);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const width of [320,390,1024]) await verify(browser,width);
    console.log('Recall generation, ambiguity, independent scoring, review, and retries passed at 320, 390, and 1024 px.');
  } finally {await browser.close();}
})().catch(error => {console.error(error); process.exitCode=1;});
