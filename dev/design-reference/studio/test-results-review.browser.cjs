const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const root = process.env.LGG_STUDIO_TEST_URL ?? 'http://localhost:3300/dev/design-reference/studio/';
const evidence = process.env.LGG_STUDIO_EVIDENCE;
const version = process.env.LGG_STUDIO_REVISION ?? 'r02';
assert(['r01','r02'].includes(version));
const revised = version === 'r02';
const family = 'LGG-CMP-RESULTS-REVIEW';
const spec = new URL(`revisions/${family}/${version}/${family}-${version}.html`, root);
const matched = new Set(['picker','reveal-picker','options-open','options-closed','compact','full']);
const palettes = {
  light: ['#EFEAE1','#F8F5EF','#192F44','#192F44','#FFFFFF','#96572F','#7B7C76','#C6C3BB','#106427','#CCEECF','#A10E0E','#F5C5C1','#686661'],
  dark: ['#14283F','#23394E','#F8F5EF','#D39568','#14283F','#D39568','#798A9B','#4B5E71','#8AF3A7','#1F5A4C','#FABBBA','#582D3A','#B6B3AC'],
};
const tokens = ['page','surface','ink','primary','on-primary','focus','border','divider','correct','correct-fill','incorrect','incorrect-fill','reference'];
function contrast(first,second) {
  const brightness = value => value.slice(1).match(/../g).reduce((sum,byte,index)=>{
    const x=parseInt(byte,16)/255;
    return sum+[.2126,.7152,.0722][index]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  },0);
  const [low,high]=[brightness(first),brightness(second)].sort((a,b)=>a-b);
  return (high+.05)/(low+.05);
}
const actionCases = {
  assessed:['Restart Full Set','Practice Missed'],
  correct:['Restart Full Set'],
  reveal:['Restart Full Set','Practice Unsorted','Practice Still Learning'],
  learning:['Restart Full Set','Practice Still Learning'],
  unsorted:['Restart Full Set','Practice Unsorted'],
  got:['Restart Full Set'],
  empty:[],
};
const labels = locator => locator.locator('button').allTextContents();
const transitions = [];

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const [appearance,palette] of Object.entries(palettes)){
   for(const [width,height,scale] of [[320,720,100],[375,812,100],[390,844,100],[430,932,100],[568,320,100],[1024,768,100],[390,844,150],[320,720,200],[568,320,200]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    page.setDefaultTimeout(6500);
    const capture=async(name,locator)=>{
      if(evidence&&width===390&&scale===100&&matched.has(name)){
        const file=path.join(evidence,`${family}-r02-${appearance}-390-${version}-${name}.png`);
        if(locator)await locator.screenshot({path:file});else await page.screenshot({path:file,fullPage:!/(compact|picker|full)/.test(name)});
      }
    };
    const go=async(extra={})=>page.goto(spec.href+'?'+new URLSearchParams({appearance,scale,...extra}));
    const fixture=value=>page.locator('#fixture').selectOption(value);
    const openReview=()=>page.locator('#review-label').click();
    await go();
    const colors=await page.locator('html').evaluate((element,keys)=>keys.map(key=>getComputedStyle(element).getPropertyValue('--'+key).trim()),tokens);
    assert.deepEqual(colors,palette);
    assert.deepEqual(await labels(page.locator('#full')),actionCases.assessed);
    assert.match(await page.locator('#summary').innerText(),/80%[\s\S]*12 Correct · 1 Incorrect · 2 Unanswered/);
    assert(!(await page.locator('#review').getAttribute('open')));
    assert(!(await page.locator('#breakdown').getAttribute('open')));
    assert(!(await page.locator('#compact').isVisible()));
    const color=Object.fromEntries(tokens.map((token,i)=>[token,palette[i]]));
    for(const [a,b,minimum] of [['ink','surface',4.5],['on-primary','primary',4.5],['correct','correct-fill',4.5],['incorrect','incorrect-fill',4.5],['focus','surface',3],['focus','page',3],['border','surface',3],['reference','surface',3]]){
      assert(contrast(color[a],color[b])>=minimum,`${appearance} ${a}/${b}`);
    }
    await capture('summary');
    await fixture('pattern');
    await page.locator('#breakdown summary').click();
    assert.match(await page.locator('#breakdown-body').innerText(),/3rd PP\s+2 \/ 5[\s\S]*4th PP\s+1 \/ 5/);
    await capture('breakdown',page.locator('#breakdown'));
    await fixture('reverse');
    await page.locator('#breakdown summary').click();
    assert.match(await page.locator('#breakdown-body').innerText(),/Recall\s+3 \/ 3[\s\S]*Identify\s+2 \/ 3/);
    await fixture('assessed');
    await openReview();
    assert(await page.getByRole('button',{name:'Previous review item'}).isDisabled());
    const trigger=page.locator('#trigger');
    const picker=page.locator('#picker');
    const group=page.getByRole('group',{name:'Review Filter'});
    assert.equal(await group.count(),1);
    assert.equal(await group.locator('legend').evaluate(el=>el.classList.contains('sr')),revised);
    async function checkTrigger(){
      await picker.evaluate(el=>{
        el.transitionStates=[];
        el.onbeforetoggle=event=>el.transitionStates.push(event.newState);
      });
      await trigger.click();
      await page.locator('#picker:popover-open').waitFor();
      assert.equal(await trigger.getAttribute('aria-expanded'),'true');
      assert.equal(await picker.getByRole('button',{name:'Close picker'}).count(),revised?0:1);
      await trigger.click();
      assert.deepEqual(await picker.evaluate(el=>{
        el.onbeforetoggle=null;
        return el.transitionStates;
      }),['open','closed']);
      assert.equal(await trigger.getAttribute('aria-expanded'),'false');
      assert.equal(await picker.evaluate(el=>el.matches(':popover-open')),false);
      assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
    }
    if(revised)await checkTrigger();
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.locator('#picker:popover-open').waitFor();
    await capture('picker');
    await page.keyboard.press('Escape');
    assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
    await trigger.click();
    await page.getByRole('heading',{name:'Practice Results'}).click();
    await page.locator('#picker').waitFor({state:'hidden'});
    await trigger.click();
    await page.locator('#picker [data-verb="2"]').click();
    assert.match(await trigger.innerText(),/παρασκευάζω[\s\S]*3 of 3/);
    assert(await page.getByRole('button',{name:'Next review item'}).isDisabled());
    await page.getByRole('radio',{name:/Missed Verbs/}).focus();
    await page.keyboard.press('Space');
    assert.match(await trigger.innerText(),/παρασκευάζω[\s\S]*2 of 2/);
    await page.getByRole('button',{name:'Previous review item'}).click();
    assert.match(await trigger.innerText(),/λαμβάνω/);
    assert.equal(await page.locator('#responses .field.good').count(),3);
    assert.equal(await page.locator('#responses .field.bad').count(),1);
    assert.equal(await page.locator('#responses .response:not(.definition) .reference').count(),2);
    const bounds=await page.locator('#responses .response:not(.definition) .field').evaluateAll(fields=>fields.map(el=>{
      const r=el.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height};
    }));
    assert(bounds.every(field=>field.left===bounds[0].left && field.right===bounds[0].right && field.height>=54 && field.right<=width));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await capture('responses',page.locator('#responses'));
    const objective=await page.locator('.score').innerText();
    await page.getByRole('radio',{name:/All Verbs/}).focus();
    await page.keyboard.press('Space');
    await page.getByRole('button',{name:'Next review item'}).click();
    const definition=page.getByRole('checkbox',{name:'Definition Missed'});
    await definition.focus();
    await page.keyboard.press('Space');
    assert(await definition.isChecked());
    assert.equal(await page.locator('.score').innerText(),objective);
    assert.match(await page.getByRole('radio',{name:/Missed Verbs/}).locator('..').innerText(),/3/);
    await capture('definition',page.locator('.definition'));
    const optionsToggle=page.locator('#options > summary');
    await optionsToggle.click();
    assert.equal(await page.locator('#options details').count(),revised?0:1);
    if(revised){
      assert(await page.getByRole('group',{name:'Select Verbs to Repeat'}).isVisible());
      assert(await page.getByRole('button',{name:'Repeat Selected Verbs',exact:true}).isDisabled());
      assert.equal(await page.locator('[data-repeat]').count(),0);
    }else await page.getByText('Select Verbs to Repeat',{exact:true}).click();
    const selected=page.getByRole('checkbox',{name:'παιδεύω',exact:true});
    await selected.focus();
    await page.keyboard.press('Space');
    await capture('options-open',page.locator('#options'));
    if(revised){
      const checkedFilter=await page.locator('input[name=filter]:checked').inputValue();
      await optionsToggle.scrollIntoViewIfNeeded();
      const scrollState=()=>page.evaluate(()=>({y:scrollY,max:document.scrollingElement.scrollHeight-innerHeight}));
      const before=await scrollState();
      await optionsToggle.click();
      const closed=await scrollState();
      assert(Math.abs(closed.y-Math.min(before.y,closed.max))<=1,JSON.stringify({before,closed}));
      assert.equal(await optionsToggle.evaluate(el=>el===document.activeElement),true);
      assert(!(await selected.isVisible()));
      await capture('options-closed',page.locator('#options'));
      const beforeReopening=await scrollState();
      await optionsToggle.click();
      const reopened=await scrollState();
      assert(Math.abs(reopened.y-Math.min(beforeReopening.y,reopened.max))<=1,JSON.stringify({beforeReopening,reopened}));
      transitions.push({appearance,width,height,scale,before,closed,beforeReopening,reopened});
      assert.equal(await optionsToggle.evaluate(el=>el===document.activeElement),true);
      assert(await selected.isChecked());
      assert.equal(await page.locator('input[name=filter]:checked').inputValue(),checkedFilter);
      assert.equal(await page.getByRole('status').innerText(),'');
      assert(!(await page.locator('#compact').isVisible()) || await page.locator('#full').evaluate(el=>el.inert));
    }else{
      await optionsToggle.click();
      await capture('options-closed',page.locator('#options'));
      await optionsToggle.click();
    }
    await page.getByRole('button',{name:'Repeat Selected Verbs',exact:true}).click();
    assert.match(await page.getByRole('status').innerText(),/Repeat Selected Verbs: παιδεύω/);
    await fixture('narrowed');
    await page.locator('#options > summary').click();
    await page.locator('[data-repeat]').click();
    assert.match(await page.getByRole('status').innerText(),/λαμβάνω, παιδεύω./);
    await page.locator('#full [data-action=restart]').click();
    assert.match(await page.getByRole('status').innerText(),/λαμβάνω, παιδεύω, παρασκευάζω/);
    for(const [variant,expected] of Object.entries(actionCases)){
      await fixture(variant);
      const full=page.locator('#full');
      assert.deepEqual(await labels(full),expected);
      assert.equal(await page.locator('#compact').isVisible(),false);
      if(expected.length)assert.equal(await full.locator('.primary').textContent(),expected.at(-1));
      await capture('actions-'+variant,expected.length?full:page.locator('#summary'));
    }
    await fixture('reveal');
    assert.equal(await page.locator('.score').count(),0);
    await openReview();
    assert.equal(await group.count(),1);
    assert.equal(await group.locator('legend').evaluate(el=>el.classList.contains('sr')),revised);
    if(revised)await checkTrigger();
    for(const [label,count] of [['All Cards',5],['Still Learning',2],['Got It',2],['Unsorted',1]]){
      const radio=page.getByRole('radio',{name:new RegExp(label)});
      await radio.focus();await page.keyboard.press('Space');
      assert.match(await trigger.innerText(),new RegExp('1 of '+count));
      assert.equal(await page.locator('#responses .field.good,#responses .field.bad').count(),0);
      await capture('reveal-'+label.toLowerCase().replaceAll(' ','-'));
    }
    await trigger.click();
    assert.match(await page.locator('#picker').innerText(),/Go to Card[\s\S]*Unsorted/);
    await capture('reveal-picker');
    await page.keyboard.press('Escape');
    await fixture('empty');await openReview();
    assert.equal(await page.locator('#full button,#compact button').count(),0);
    assert(!(await page.locator('#options').isVisible()));
    assert(await page.getByText('No items in this filter.').isVisible());
    await fixture('assessed');await openReview();
    await page.evaluate(()=>window.scrollTo(0,document.querySelector('#review').offsetTop-220));
    if(height>=700&&scale===100){
      await page.locator('#compact').waitFor();
      const compact=page.locator('#compact-actions button.primary');
      await compact.focus();
      assert.equal(await page.locator('#full').evaluate(el=>el.inert),true);
      await capture('compact');
      await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
      await page.locator('#compact').waitFor({state:'hidden'});
      assert.equal(await page.locator('#full .primary').evaluate(el=>el===document.activeElement),true);
      await page.evaluate(()=>window.scrollTo(0,document.querySelector('#review').offsetTop-220));
      await page.locator('#compact').waitFor();
      assert.equal(await compact.evaluate(el=>el===document.activeElement),true);
    }
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    await page.waitForFunction(()=>!document.querySelector('#full').inert);
    await capture('full');
    await page.locator('#full .primary').click();
    assert.match(await page.getByRole('status').innerText(),/λαμβάνω, παρασκευάζω/);
    await page.setViewportSize({width:Math.min(width,390),height});
    await go({scale:200,view:'response'});
    await page.locator('#next').click();
    await page.locator('#next').click();
    const first=page.locator('#responses .reference').first();
    assert(await first.locator('.outside').isVisible());
    assert(await page.locator('.definition .outside').isVisible());
    if(evidence&&width===390&&scale===100){
      await capture('expected-fallback',first);
      await capture('reference-fallback',page.locator('.definition'));
    }
    if(width===390&&scale===100){
      await go({view:'actions'});
      const client=await page.context().newCDPSession(page);
      await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.4});
      await page.waitForFunction(()=>visualViewport.width<innerWidth);
      await page.evaluate(()=>scrollTo(0,0));
      await page.waitForFunction(()=>{
        const dock=document.querySelector('#compact');
        if(dock.hidden)return true;
        const rect=dock.getBoundingClientRect(), viewport=visualViewport;
        return rect.left>=viewport.offsetLeft-.5 && rect.right<=viewport.offsetLeft+viewport.width+.5
          && rect.bottom<=viewport.offsetTop+viewport.height+.5;
      });
      await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
      await page.setViewportSize({width:568,height:320});
      await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
      await page.waitForFunction(()=>!document.querySelector('#full').inert);
    }
    await page.close();
    console.log(`PASS ${appearance} ${width}×${height} ${scale}%`);
   }
  }
 if(evidence&&revised)fs.writeFileSync(path.join(evidence,`${family}-r02-transitions.md`),
  '# Practice Options browser transitions\n\nThe scroll offset stays stable unless collapsing reduces the document’s maximum offset. All numbers are CSS pixels.\n\n| Appearance | Viewport | Text | Offset before | Closed offset / maximum | Reopened offset |\n|---|---|---|---:|---:|---:|\n'+transitions.map(row=>`| ${row.appearance} | ${row.width} × ${row.height} | ${row.scale}% | ${row.before.y} | ${row.closed.y} / ${row.closed.max} | ${row.reopened.y} |`).join('\n')+'\n');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
