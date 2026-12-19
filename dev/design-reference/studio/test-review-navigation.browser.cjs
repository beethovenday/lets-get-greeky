const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const root = new URL(process.env.LGG_STUDIO_TEST_URL ?? 'http://localhost:3307/dev/design-reference/studio/');

async function verifyKeyboard(browser) {
  const base = new URL('revisions/LGG-CMP-GREEK-KEYBOARD/r02/LGG-CMP-GREEK-KEYBOARD-r02.html',root);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const action=name=>page.getByRole('button',{name,exact:true});
  const answer=(n=0)=>page.locator('#answer-'+n);
  const key=letter=>page.locator('[data-key="'+letter+'"]');
  const settings=()=>action('Keyboard Settings');
  const result=page.getByRole('status');
  const go=async(view='complete',appearance='light',scale='100')=>{
    await page.goto(base+'?'+new URLSearchParams({view,appearance,scale}));
    await key('α').waitFor({state:'attached'});
  };
  await go();
  assert.equal(await key('α').evaluate(el=>getComputedStyle(el).fontFamily.split(',')[0]),'Georgia');
  assert.equal(await key('α').evaluate(el=>getComputedStyle(el).fontSize),'22px');
  assert.equal(await key('α').evaluate(el=>el.getBoundingClientRect().height),41);
  await settings().click();
  const dia=page.getByRole('checkbox',{name:'Diaeresis'}), breve=page.getByRole('checkbox',{name:'Breve'});
  assert(!await dia.isChecked() && !await breve.isChecked());
  for(const [d,b] of [[true,false],[true,true],[false,true],[false,false]]){
    if(await dia.isChecked()!==d) await dia.locator('..').click();
    if(await breve.isChecked()!==b) await breve.locator('..').click();
    assert.equal(await page.locator('[data-mark="6"]').count(),Number(d));
    assert.equal(await page.locator('[data-mark="8"]').count(),Number(b));
  }
  await page.getByRole('radio',{name:'Alphabetical (Α–Ω)'}).locator('..').click();
  assert.equal(await page.locator('.letter-row-0 [data-key]').allTextContents().then(x=>x.join('')),'αβγδεζηθ');
  await page.getByRole('radio',{name:'Greek QWERTY'}).locator('..').click();
  await dia.focus();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator(':focus').getAttribute('aria-label'),'Keyboard Settings');
  if(await page.locator('#keyboard-settings').isVisible()) await settings().click();
  await key('α').click();
  await action('Acute').click();
  assert.equal(await answer().inputValue(),'ά');
  assert.equal(await action('Acute').getAttribute('aria-pressed'),'true');
  await action('Grave').click();
  assert.equal(await answer().inputValue(),'ὰ');
  await action('Grave').click();
  assert.equal(await answer().inputValue(),'α');
  await key('β').click();
  await action('Clear').click();
  assert.equal(await answer().inputValue(),'');
  await action('Undo').click();
  assert.equal(await answer().inputValue(),'αβ');
  const tile=page.locator('[data-letter="0"]');
  const box=await tile.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.waitForTimeout(560);
  await page.mouse.up();
  await page.locator('[data-insertion]').waitFor();
  await key('γ').click();
  assert.equal(await answer().inputValue(),'αγβ');
  await action('Backspace').click();
  assert.equal(await answer().inputValue(),'αβ');
  await answer().evaluate(el=>el.setSelectionRange(0,2,'backward'));
  await key('δ').click();
  assert.equal(await answer().inputValue(),'δ');
  await action('Keyboard Help').click();
  const tutorial=page.getByRole('textbox',{name:'Tutorial Word'});
  for(const letter of 'αγορα') await key(letter).click();
  await page.locator('[data-letter="0"]').click();
  await action('Smooth Breathing').click();
  await page.locator('[data-letter="4"]').click();
  await action('Acute').click();
  assert.equal(await tutorial.inputValue(),'ἀγορά');
  await action('Return to Practice').click();
  assert.equal(await answer().inputValue(),'δ');
  await action('Hide Keyboard').click();
  await action('Keyboard Help').click();
  await action('Close Tutorial').click();
  assert(await action('Keyboard Help').isVisible());
  assert.equal(await answer().inputValue(),'δ');
  await answer().click();
  await action('No PP').click();
  assert.equal(await answer().inputValue(),'—');
  await action('No PP').click();
  assert.equal(await answer(1).inputValue(),'—');
  assert.equal(await page.locator(':focus').getAttribute('id'),'answer-2');
  await action('Next').click();
  assert.match(await page.locator('#context').innerText(),/Verb 2 of 2/);

  await page.locator('#mode').selectOption('targeted');
  await action('No PP').click();
  assert.match(await page.locator('#context').innerText(),/Question 1 of 2/);
  await action('Next').click();
  await action('No PP').click();
  assert.match(await page.locator('#context').innerText(),/Question 2 of 2/);
  assert.equal(await result.innerText(),'');
  await action('Hide Keyboard').click();
  await action('Submit').click();
  assert.match(await result.innerText(),/Submitted/);

  await page.locator('#mode').selectOption('reverse');
  await key('α').click();
  await action('Next').click();
  assert.equal(await answer().inputValue(),'α');
  assert.equal(await page.locator(':focus').getAttribute('value'),'2nd');
  assert.equal(await page.locator('[name=ordinal]:checked').count(),0);
  await action('Next').click();
  await action('Next').click();
  await action('Submit').click();
  const incomplete=page.getByRole('dialog');
  assert.match(await incomplete.innerText(),/3 responses/);
  await action('Continue Practice').click();
  assert(!await incomplete.isVisible());
  await action('Submit').click();
  await action('Review Unanswered').click();
  await page.getByText(/Question 1 of 2/).waitFor();
  assert.match(await page.locator('#context').innerText(),/Question 1 of 2/);
  assert.equal(await answer().inputValue(),'α');

  for(const appearance of ['light','dark']){
    for(const [width,height,scale] of [[320,740,'100'],[390,844,'100'],[430,932,'200'],[844,390,'150']]){
      await page.setViewportSize({width,height});
      await go('answer',appearance,scale);
      assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth),width);
      assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).getPropertyValue('--copper').trim()),appearance==='light'?'#96572F':'#D39568');
      const status=await page.locator('.letter-scroll').evaluate(el=>[el.clientWidth,el.scrollWidth]);
      assert(status[1]>status[0]);
      await action('Move Caret to End').click();
      const offsets=await page.evaluate(()=>[document.querySelector('.letter-scroll').scrollLeft,document.querySelector('.field-window').scrollLeft]);
      if(width<600) assert(offsets.every(offset=>offset>0),JSON.stringify({width,height,scale,offsets}));
    }
  }
  await page.setViewportSize({width:390,height:844});
  const client=await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  await go('marks');
  const {root:documentRoot}=await client.send('DOM.getDocument');
  for(const selector of ['.letter-scroll .letter:first-child','.letter-scroll .letter:nth-child(2)','#answer-0','.letter-row-0 [data-key]']){
    const {nodeId}=await client.send('DOM.querySelector',{nodeId:documentRoot.nodeId,selector});
    const {fonts}=await client.send('CSS.getPlatformFontsForNode',{nodeId});
    console.log(selector,fonts.map(f=>f.familyName+':'+f.glyphCount).join(', '));
    if(process.env.LGG_CHECK_GEORGIA) assert.deepEqual(fonts.map(f=>f.familyName),['Georgia']);
  }
  assert.deepEqual(errors,[]);
  for(const appearance of ['light','dark']){
    await go('marks',appearance);
    const selected=page.locator('[data-letter="0"]');
    const plain=page.locator('[data-letter="1"]');
    const smooth=action('Smooth Breathing');
    const unmarked=action('Rough Breathing');
    const visual=locator=>locator.evaluate(el=>{
      const style=getComputedStyle(el);
      const rgb=style.backgroundColor.match(/\d+/g).map(Number);
      const grayscale=0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
      const {x,y,width,height}=el.getBoundingClientRect();
      return {background:style.backgroundColor, grayscale, shadow:style.boxShadow,
        decoration:style.textDecorationLine, weight:style.fontWeight, font:style.fontFamily,
        after:getComputedStyle(el,'::after').content, bounds:[x,y,width,height]};
    });
    const filled=await visual(selected);
    const neutral=await visual(plain);
    assert.equal(await selected.getAttribute('aria-pressed'),'true');
    assert.equal(filled.decoration,'none');
    assert.equal(filled.after,'none');
    assert.equal(filled.font,neutral.font);
    assert.equal(filled.weight,'400');
    assert(Math.abs(filled.grayscale-neutral.grayscale)>75);
    const pressed=await visual(smooth);
    const other=await visual(unmarked);
    assert.equal(pressed.background,other.background);
    assert.match(pressed.shadow,/inset/);
    assert.equal(other.shadow,'none');
    assert.equal(pressed.after,'none');
    assert.equal(pressed.decoration,'none');
    assert.equal(await smooth.getAttribute('aria-pressed'),'true');
    assert.equal(await unmarked.getAttribute('aria-pressed'),'false');
    await smooth.click();
    assert.deepEqual((await visual(smooth)).bounds,pressed.bounds);
    assert.equal(await smooth.getAttribute('aria-pressed'),'false');
    await smooth.click();
    await settings().click();
    for(const name of ['Diaeresis','Breve']){
      const option=page.getByRole('checkbox',{name});
      if(!await option.isChecked()) await option.locator('..').click();
    }
    await settings().click();
    for(const name of ['Acute','Iota Subscript','Diaeresis','Breve']){
      await action(name).click();
      assert.equal(await action(name).getAttribute('aria-pressed'),'true');
      assert.equal((await visual(action(name))).after,'none');
    }
    for(const code of ['\u0313','\u0301','\u0345','\u0308','\u0306']){
      assert((await answer().inputValue()).normalize('NFD').includes(code));
    }
    assert.equal(await action('Iota Subscript').locator('.greek').textContent(),'ᾳ');
    assert.equal(await action('Macron').locator('path').getAttribute('d'),'M5 12h14');
    await page.keyboard.press('Tab');
    await smooth.focus();
    assert.equal(await smooth.evaluate(el=>el.matches(':focus-visible')),true);
    assert.equal(await smooth.evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
    if(process.env.LGG_KEYBOARD_CAPTURE_DIR){
      const capture=async label=>page.screenshot({path:require('node:path').join(process.env.LGG_KEYBOARD_CAPTURE_DIR,
        'LGG-CMP-GREEK-KEYBOARD-r02-2026-12-17-r02-'+appearance+'-390-'+label+'.png')});
      await capture('selected-and-applied');
      await page.addStyleTag({content:'main { filter: grayscale(1); }'});
      await capture('grayscale-selection');
    }
  }
  await page.close();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    await verifyKeyboard(browser);
    const page = await browser.newPage({viewport:{width:1280,height:900}});
    page.setDefaultTimeout(7000);
    await page.goto(root.href);
    const {entries} = await (await page.request.get(new URL('LGG-DS-Registry-r01.json',root).href)).json();
    const {createSearchEntries,reviewHref}=await import('./studio-search.mjs');
    const sources=new Map(await Promise.all(entries.map(async entry=>[
      entry.record,await (await page.request.get(new URL(entry.record,root).href)).json()
    ])));
    const reviewed=createSearchEntries({entries},sources).filter(e=>e.id.startsWith('LGG-COMP-08D-') || e.id.includes('PREFERENCES') || e.id.startsWith('LGG-COMP-KB-') || e.id.startsWith('LGG-COMP-BRAND-') || e.id==='LGG-CMP-ANSWER-FIELDS');
    assert.equal(reviewed.length,42);
    await page.locator('#search-results').getByRole('link',{name:'Complete Results Screen',exact:true}).waitFor();
    assert.equal(await page.locator('#search-results li').count(),reviewed.filter(e=>e.browse!==false).length);
    for (const entry of reviewed) {
      const route = new URL(reviewHref(entry),root);
      if(entry.browse!==false){
        const link=page.locator('#search-results').getByRole('link',{name:entry.title,exact:true});
        assert.equal(new URL(await link.getAttribute('href'),root).href,route.href);
      }
      assert.equal(route.pathname,new URL('review.html',root).pathname);
      assert.equal(route.searchParams.get('rev'),entry.revision);
      assert.equal(route.searchParams.get('view'),entry.view);
      const direct = await browser.newPage();
      direct.setDefaultTimeout(7000);
      await direct.goto(route.href);
      await direct.getByRole('heading',{name:entry.title,exact:true}).waitFor();
      assert.equal(await direct.locator('#status').innerText(),entry.revision + ' · ' + entry.status);
      const source = new URL(await direct.getByRole('link',{name:'Open standalone specimen'}).getAttribute('href'));
      assert.equal(source.searchParams.get('view'),entry.view??'all');
      assert.equal(new URL(await direct.locator('iframe').getAttribute('src')).href,source.href);
      const content=direct.frameLocator('#specimen');
      if(entry.isolate){
        await content.locator(entry.isolate).waitFor();
        assert.equal(await content.locator(entry.isolate).evaluate(el=>
          [...el.parentElement.children].filter(sibling=>sibling!==el&&!sibling.hidden).length),0);
      }
      if(entry.expand)assert(await content.locator(entry.expand).evaluate(el=>el.open));
      if(entry.focus)await content.locator(entry.focus).waitFor();
      if(entry.view==='targets'){
        assert(await content.locator('#targets input[type=radio]').count());
        assert(await content.locator('#targets input[type=checkbox]').count());
      }
      if(entry.isolate?.includes('first-child')){
        await content.getByRole('radio',{name:'Greek QWERTY'}).focus();
        await direct.keyboard.press('Space');
        assert(!await content.getByRole('radio',{name:'Alphabetical'}).isChecked());
      }
      if(entry.isolate?.includes('last-child')){
        await content.getByRole('checkbox',{name:'Breve'}).focus();
        await direct.keyboard.press('Space');
        assert(await content.getByRole('checkbox',{name:'Diaeresis'}).isChecked());
      }
      await direct.getByRole('link',{name:'Back to Design Studio'}).click();
      assert.equal(direct.url(),root.href);
      await direct.close();
    }

    const answerEntry = reviewed.find(entry=>entry.id==='LGG-CMP-ANSWER-FIELDS');
    const fieldsHistory=reviewed.filter(entry=>entry.id==='LGG-CMP-ANSWER-FIELDS');
    assert.deepEqual(fieldsHistory.map(entry=>[entry.revision,entry.browse!==false]),[['r02',true],['r01',false]]);
    await page.goto(new URL(reviewHref(answerEntry),root).href);
    const related=page.locator('#related-reviews');
    await page.locator('#details summary').click();
    await related.getByRole('link',{name:'Keyboard and Answer Field',exact:true}).waitFor();
    await related.getByRole('link',{name:'Answer Review Fields',exact:true}).waitFor();
    const answerHistory = reviewed.filter(entry=>entry.id==='LGG-COMP-KB-ANSWER');
    assert.deepEqual(answerHistory.map(entry=>[entry.revision,entry.browse!==false]),[['r04',true],['r02',false]]);
    for(const appearance of ['light','dark']){
      await page.setViewportSize({width:320,height:780});
      await page.goto(new URL(answerEntry.sourcePath,root)+'?'+new URLSearchParams({appearance,scale:'200'}));
      assert.deepEqual(await page.locator('.comparison figcaption').allTextContents(),
        ['Inactive · Empty','Inactive · Filled','Active · Empty','Active · Filled']);
      assert.equal(await page.locator('.comparison input,.comparison button,.comparison [tabindex]').count(),0);
      assert.equal(await page.locator('input:focus').count(),0);
      const borderAndSurface = selector=>page.locator(selector).evaluate(el=>{
        const css=getComputedStyle(el);
        return [css.borderTopStyle,css.borderTopWidth,css.borderTopColor,css.backgroundColor,css.borderTopLeftRadius];
      });
      assert.deepEqual(await borderAndSurface('.comparison figure:nth-child(1) .field'),await borderAndSurface('.edit:has(#empty) .field'));
      assert.deepEqual(await borderAndSurface('.comparison figure:nth-child(2) .field'),await borderAndSurface('.edit:has(#filled) .field'));
      await page.locator('#empty').click();
      assert.deepEqual(await borderAndSurface('.comparison figure:nth-child(3) .field'),await borderAndSurface('.edit:has(#empty) .field'));
      const focus = appearance==='dark'?'rgb(211, 149, 104)':'rgb(150, 87, 47)';
      const border = selector=>page.locator(selector).evaluate(el=>{
        const css=getComputedStyle(el);return [css.borderTopStyle,css.borderTopWidth,css.borderTopColor];
      });
      assert.deepEqual(await border('.edit:has(#empty) .field'),['solid','1px',focus]);
      await page.keyboard.press('Tab');
      assert(await page.locator('#filled').evaluate(el=>document.activeElement===el));
      assert.deepEqual(await borderAndSurface('.comparison figure:nth-child(4) .field'),await borderAndSurface('.edit:has(#filled) .field'));
      assert.equal(await page.locator('label[for=filled]').evaluate(el=>getComputedStyle(el).textDecorationLine),'underline');
      assert.equal((await border('.reference .field >> nth=0'))[0],'dashed');
      assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth),320);
    }
    await page.setViewportSize({width:1280,height:900});
    await page.goto(root.href);
    await page.getByRole('searchbox').fill('solid copper');
    await page.locator('#search-results').getByRole('link',{name:'Answer Fields',exact:true}).waitFor();
    await page.getByRole('button',{name:'Clear Search'}).click();

    const accentEntry = reviewed.find(entry=>entry.id==='LGG-COMP-KB-MULTIPLE-ACCENTS');
    for (const appearance of ['light','dark']) {
      for (const grading of ['presence','ignore','strict']) {
        const context = await browser.newContext({viewport:{width:390,height:844}});
        try {
          const standalone = await context.newPage();
          await standalone.goto(new URL(accentEntry.sourcePath,root)+'?'+new URLSearchParams({appearance,grading}));
          await standalone.getByRole('button',{name:'Keyboard Settings'}).click();
          const options=standalone.getByRole('group',{name:'Multiple Accents'});
          const on=options.getByRole('radio',{name:'On'});
          const off=options.getByRole('radio',{name:'Off'});
          assert.equal(await on.isChecked(),grading==='strict');
          assert.equal(await on.isDisabled(),grading==='strict');
          if(grading==='strict') assert.match(await standalone.locator('#multiple-accents-context').innerText(),/Require Exact Accents/);
          else {
            assert(await off.isChecked());
            await on.evaluate(input=>input.closest('label').click());
            assert(await on.isChecked());
          }
        } finally {await context.close();}
      }
    }
    const brands = reviewed.filter(entry => entry.browse !== false && entry.id.startsWith('LGG-COMP-BRAND-'));
    assert.equal(brands.length, 7);
    for (const appearance of ['light','dark']) {
      for (const [width,scale] of [[320,'200'],[390,'100'],[1080,'100']]) {
        await page.setViewportSize({width,height:840});
        for (const entry of brands) {
          await page.goto(new URL(entry.sourcePath,root)+'?'+new URLSearchParams({view:entry.view,appearance,scale}));
          const content = page.locator(`article[data-view="${entry.view}"]:visible`);
          await content.getByRole('heading',{name:entry.title,exact:true}).waitFor();
          assert.equal(await content.count(),1);
          assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth),width);
          assert.equal(await page.locator('html').getAttribute('data-appearance'),appearance);
          assert.equal(await content.locator('.gamma-glyph').count(),0);
          const image = content.locator('img');
          if (['gamma','lockups'].includes(entry.view)) {
            assert.equal(await image.count(),5);
            await image.evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
            if (entry.view==='gamma') {
              assert.deepEqual(await image.evaluateAll(images=>images.map(img=>img.width)),[16,32,48,64,180]);
            } else {
              const expected = appearance==='light' ? '-Light-' : '-Dark-';
              assert((await image.evaluateAll(images=>images.map(img=>img.getAttribute('src')))).every(src=>src.includes(expected)));
              assert.equal(await content.getByRole('img',{name:'Let’s Get Greeky',exact:true}).count(),3);
              assert.equal(await content.getByRole('img',{name:'Let’s Get Greeky (LGG)',exact:true}).count(),2);
            }
          } else assert.equal(await image.count(),Number(entry.view==='cerby'));
          if (entry.view==='cerby') {
            await content.getByRole('img',{name:/Cerby/}).waitFor();
            await image.evaluate(el=>el.decode());
            assert.deepEqual(await image.evaluate(el=>[el.naturalWidth,el.naturalHeight]),[1535,1024]);
          }
          if (['wordmark','lettermark','cerby','language','lockups'].includes(entry.view)) {
            await page.locator('body[data-brand-font=ready]').waitFor({state:'attached'});
            const client = await page.context().newCDPSession(page);
            await client.send('DOM.enable');
            await client.send('CSS.enable');
            const {root:documentNode}=await client.send('DOM.getDocument');
            const {nodeId}=await client.send('DOM.querySelector',{nodeId:documentNode.nodeId,selector:'.brand-mark:not([hidden] *)'});
            const {fonts}=await client.send('CSS.getPlatformFontsForNode',{nodeId});
            assert(fonts.length && fonts.every(font=>font.isCustomFont && /Fraunces/i.test(font.familyName)));
            await client.detach();
          }
          if (entry.view==='palette') {
            const tokens = await page.locator('[data-token]').allTextContents();
            assert.deepEqual(tokens,appearance==='light'?['#F8F5EF','#192F44','#96572F']:['#14283F','#F8F5EF','#D39568']);
            await page.locator('select').focus();
            await page.keyboard.press(appearance==='light'?'ArrowDown':'ArrowUp');
            assert.notEqual(await page.locator('html').getAttribute('data-appearance'),appearance);
          }
        }
      }
    }
    await page.setViewportSize({width:1280,height:900});
    await page.goto(root.href);
    await page.getByRole('searchbox').fill('Grumble');
    await page.locator('#search-results').getByRole('link',{name:'Cerby Mascot Usage',exact:true}).waitFor();
    await page.getByRole('searchbox').fill('dashed border expected answer');
    await page.locator('#search-results').getByRole('link',{name:'Answer Review Fields',exact:true}).waitFor();
    await page.getByRole('searchbox').fill('zz-no-such-design-reference');
    await page.getByText(/No matching references/).waitFor();
    await page.getByRole('button',{name:'Clear Search'}).click();
    assert.equal(await page.locator('#search-results section').count(),5);
    await page.selectOption('#view','binary');
    await page.selectOption('#appearance','dark');
    await page.selectOption('#scale','200');
    await page.selectOption('#width','320');
    await page.locator('#open').click();
    await page.getByRole('heading',{name:'On/Off Switch',exact:true}).waitFor();
    const binary = new URL(await page.locator('#standalone').getAttribute('href'));
    assert.equal(binary.searchParams.get('appearance'),'dark');
    assert.equal(binary.searchParams.get('scale'),'200');
    assert.equal(await page.locator('iframe').evaluate(el=>el.clientWidth),320);
    await page.frameLocator('iframe').getByRole('heading',{name:'Practice Preferences'}).waitFor();

    const approvalRoute = new URL('review.html?id=LGG-COMP-08D-NAVIGATION&rev=r02&view=navigation',root);
    const registryRequest=/LGG-DS-Registry-r01(?:\.[0-9a-f]{16})?\.json$/;
    await page.route(registryRequest,async route=>{
      const response=await route.fetch();
      const registry=await response.json();
      const entry=registry.entries.find(e=>e.id==='LGG-COMP-08D-NAVIGATION');
      entry.approved=null;
      entry.review_status='Reviewable candidate';
      await route.fulfill({response,json:registry});
    });
    await page.goto(approvalRoute.href);
    await page.getByText('r02 · Reviewable candidate',{exact:true}).waitFor();
    await page.unroute(registryRequest);
    await page.reload();
    await page.getByText('r02 · Approved reference',{exact:true}).waitFor();

    for (const [width,height,scale] of [[320,720,200],[375,812,150],[390,844,100],[430,932,150],[1280,900,150]]) {
      await page.setViewportSize({width,height});
      approvalRoute.searchParams.set('appearance','dark');
      approvalRoute.searchParams.set('scale',scale);
      await page.goto(approvalRoute.href);
      const back=page.getByRole('link',{name:'Back to Design Studio'});
      await page.keyboard.press('Tab');
      assert(await back.evaluate(el=>el===document.activeElement));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      const bounds=await back.boundingBox();
      assert(bounds.height>=44 && bounds.y>=0);
      const frame=page.frameLocator('#specimen');
      const trigger=frame.locator('#trigger');
      await trigger.focus();
      await page.keyboard.press('Enter');
      await frame.locator('#picker:popover-open').waitFor();
      await page.keyboard.press('Escape');
      assert(await trigger.evaluate(el=>el===document.activeElement));
      assert.equal(await trigger.getAttribute('aria-expanded'),'false');
      const dimensions=await frame.locator('html').evaluate(()=>({width:innerWidth,height:innerHeight}));
      const standalone=await browser.newPage({viewport:dimensions});
      await standalone.goto(await page.locator('#standalone').getAttribute('href'));
      const geometry = el=>[el.getBoundingClientRect().width,el.getBoundingClientRect().height];
      assert.deepEqual(await trigger.evaluate(geometry),await standalone.locator('#trigger').evaluate(geometry));
      await standalone.close();
      if (width===390) {
        await frame.locator('html').evaluate(()=>scrollTo(0,document.querySelector('#review').offsetTop-150));
        const compact=frame.locator('#compact .primary');
        await compact.waitFor();
        await compact.focus();
        assert(await frame.locator('#full').evaluate(el=>el.inert));
        await frame.locator('html').evaluate(()=>scrollTo(0,document.body.scrollHeight));
        await frame.locator('#compact').waitFor({state:'hidden'});
        assert(await frame.locator('#full .primary').evaluate(el=>el===document.activeElement));
        assert.equal(await page.evaluate(()=>scrollY),0);
      }
      await back.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(root.href);
    }

    for(const query of [
      'id=LGG-COMP-08D-NAVIGATION&rev=r01&view=navigation',
      'id=LGG-COMP-08D-NAVIGATION&rev=r02&view=other',
      'id=../../index.html&rev=r02&view=navigation'
    ]){
      await page.goto(new URL('review.html?'+query,root).href);
      await page.getByRole('heading',{name:'Reference unavailable'}).waitFor();
      assert.equal(await page.locator('#specimen').getAttribute('src'),null);
      await page.getByRole('link',{name:'Back to Design Studio'}).click();
      assert.equal(page.url(),root.href);
    }
    console.log('PASS: 42 catalog and compatibility routes, deep links, candidate and approved states, preview settings, focus, picker, dock, standalone geometry and history-independent return.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
