const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
const base = process.env.GREEK_TEST_URL ?? 'http://localhost:3000/';
const captures = process.env.LGG_STUDENT_CAPTURE_DIR;
const button = (page,name) => page.getByRole('button',{name,exact:true});
const link = (page,name) => page.getByRole('link',{name,exact:true});
const route = name => new URL(name,base).href;

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const appearance of ['light','dark']) {
      for (const [width,height,scale] of [[320,680,100],[375,740,100],[390,844,100],[430,844,100],[768,1024,100],[1024,768,100],[1280,900,100],[390,844,200],[568,320,200]]) {
        const context=await browser.newContext({viewport:{width,height}});
        try {
          await context.addInitScript(({appearance,scale})=>{
            localStorage.setItem('greeky.appearance.v1',appearance);
            document.addEventListener('DOMContentLoaded',()=>{ document.documentElement.style.fontSize=scale+'%'; });
          },{appearance,scale});
          const page=await context.newPage();
          const errors=[];
          page.on('pageerror',error=>errors.push(error.message));
          const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width} × ${height}, ${scale}%`);
          const capture=async name=>{
            if (captures && (([390,1280].includes(width) && scale===100) || (width===568 && scale===200))) {
              await page.screenshot({path:path.join(captures,`LGG-Student-Staging-${name}-${appearance}-${width}-${scale}-2026-12-19-r01.png`),fullPage:name!=='menu'});
            }
          };
          await page.goto(base);
          await button(page,'Menu').waitFor();
          await page.locator('img:visible').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
          assert.equal(await page.locator('h1').textContent(),'A little Greek goes a long way.');
          await layout();
          await capture('home');
          assert((await button(page,'Menu').boundingBox()).width>=44);
          const scroll=await page.evaluate(()=>scrollY);
          await button(page,'Menu').click();
          const drawer=page.getByRole('dialog',{name:'Menu'});
          assert(await drawer.isVisible());
          assert(await button(drawer,'Close Menu').evaluate(el=>el===document.activeElement));
          assert.equal(await link(drawer,'Home').getAttribute('aria-current'),'page');
          await page.keyboard.press('Shift+Tab');
          assert(await drawer.getByRole('radio',{name:appearance==='light'?'Light':'Dark'}).evaluate(el=>el===document.activeElement));
          const options = drawer.locator('.site-appearance-options');
          assert.equal(await options.locator('label:has(input:focus-visible)').evaluate(el=>getComputedStyle(el).outlineWidth),'3px');
          await page.keyboard.press('Tab');
          assert(await button(drawer,'Close Menu').evaluate(el=>el===document.activeElement));
          async function namedAppearance(theme) {
            const geometry=await options.evaluate(group=>{
              const rect=el=>el.getBoundingClientRect();
              const anchor=rect(group);
              return {
                gap:parseFloat(getComputedStyle(group).columnGap),
                checked:group.querySelectorAll('input:checked').length,
                choices:[...group.querySelectorAll('label')].map(label=>{
                  const input=label.querySelector('input');
                  const labelText=label.querySelector('.site-appearance-copy > span');
                  const box=rect(label), text=rect(labelText), control=rect(input);
                  const { backgroundColor, borderTopColor, color, fontWeight }=getComputedStyle(label);
                  return {
                    box:[box.x-anchor.x,box.y-anchor.y,box.width,box.height],
                    centered:Math.abs(box.x+box.width/2-text.x-text.width/2)<1,
                    nativeHidden:input.type==='radio' && control.width===1 && control.height===1 && getComputedStyle(input).opacity==='0' && !input.hidden && !input.hasAttribute('aria-hidden'),
                    selected:input.checked, backgroundColor, borderTopColor, color, fontWeight,
                  };
                }),
              };
            });
            assert.equal(geometry.gap,6*scale/100);
            assert.equal(geometry.checked,1);
            assert(Math.abs(geometry.choices[0].box[2]-geometry.choices[1].box[2])<1);
            for(const choice of geometry.choices) {
              assert(choice.centered && choice.nativeHidden && choice.box[3]>=44);
              const colors = theme==='light'
                ? ['rgb(150, 87, 47)','rgb(248, 245, 239)','rgb(123, 124, 118)','rgb(255, 255, 255)','rgb(25, 47, 68)']
                : ['rgb(211, 149, 104)','rgb(35, 57, 78)','rgb(121, 138, 155)','rgb(20, 40, 63)','rgb(248, 245, 239)'];
              const [copper,surface,border,selectedText,text]=colors;
              assert.deepEqual([choice.backgroundColor,choice.borderTopColor,choice.color,choice.fontWeight],
                choice.selected?[copper,copper,selectedText,'700']:[surface,border,text,'500']);
            }
            return geometry.choices.map(choice=>choice.box);
          }
          const before=await namedAppearance(appearance);
          const other=appearance==='light'?'dark':'light';
          await options.locator(`label:has([value="${other}"])`).click();
          assert.equal(await page.locator('html').getAttribute('data-appearance'),other);
          assert.deepEqual(await namedAppearance(other),before);
          await options.locator(`label:has([value="${appearance}"])`).click();
          assert.equal(await page.locator('html').getAttribute('data-appearance'),appearance);
          assert.deepEqual(await namedAppearance(appearance),before);
          const contrast = await drawer.evaluate(panel => {
            const linear = n => (n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
            const lum = value => value.match(/[0-9.]+/g).slice(0,3)
              .map(n => linear(Number(n) / 255)).reduce((a, c, i) => a + c * [.2126,.7152,.0722][i], 0);
            const ratio = (a,b) => (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
            const result = (el,surface) => ratio(lum(getComputedStyle(el).color),lum(getComputedStyle(surface).backgroundColor));
            return [
              result(panel.querySelector('nav a'), panel),
              result(panel.querySelector('label:has(input:checked)'), panel.querySelector('label:has(input:checked)')),
            ];
          });
          assert(contrast.every(ratio => ratio>=4.5), JSON.stringify(contrast));
          await capture('menu');
          await button(drawer,'Principal Parts Lab Practice Modes').click();
          assert(await link(drawer,'Reverse Recall').isVisible());
          await page.keyboard.press('Escape');
          assert.equal(await drawer.isVisible(),false);
          assert(await button(page,'Menu').evaluate(el=>el===document.activeElement));
          assert.equal(await page.evaluate(()=>scrollY),scroll);
          await button(page,'Menu').click();
          assert(await link(drawer,'Reverse Recall').isVisible());
          await page.mouse.click(2, Math.floor(height/2));
          await drawer.waitFor({state:'hidden'});
          assert(await button(page,'Menu').evaluate(el=>el===document.activeElement));
          await link(page,'Philosophy & Process').click();
          assert.equal(new URL(page.url()).pathname,new URL(route('philosophy-and-process/')).pathname);
          assert.equal(await page.locator('.student-essay-copy section').count(),7);
          assert.equal(await page.locator('.student-essay-mobile-toc').isVisible(),width<896 || scale===200);
          await layout();
          await capture('essay');
          assert.deepEqual(errors,[]);
        } finally { await context.close(); }
      }
    }
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base);
    await link(page,'Explore Quick Greek').click();
    await button(page,'Start Mixed Practice').waitFor();
    await link(page,'Home').click();
    await link(page,'Launch Quick Greek').click();
    await page.locator('#question-heading').waitFor();
    assert(await page.locator('.site-brand img:nth-child(2)').isVisible());
    const chosen=page.locator('#app button[data-answer]:enabled').first();
    if(await chosen.count()) await chosen.click();
    await link(page,'Home').click();
    await link(page,'Resume Quick Greek').waitFor();
    const round=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('lgg.quick-greek.round.v1')).round);
    await button(page,'Menu').click();
    await button(page,'Principal Parts Lab Practice Modes').click();
    await link(page,'Reverse Recall').click();
    assert.equal(await page.locator('[data-mode=reverse]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#session').isVisible(),false);
    await button(page,'Start Practice').click();
    const field=page.locator('#practice input[data-answer-index]').first();
    await field.fill('δοκιμή');
    await button(page,'Menu').click();
    assert.equal(await link(page,'Reverse Recall').getAttribute('aria-current'),'location');
    await page.locator('#site-drawer label:has(input[value=dark])').click();
    await button(page,'Close Menu').click();
    assert.equal(await field.inputValue(),'δοκιμή');
    await button(page,'Menu').click();
    await link(page.getByRole('dialog'),'Home').click();
    await link(page,'Resume Quick Greek').click();
    await page.locator('#question-heading').waitFor();
    assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('lgg.quick-greek.round.v1')).round),round);
    await page.reload();
    await page.locator('#question-heading').waitFor();
    await button(page,'Menu').click();
    await link(page.getByRole('dialog'),'Principal Parts Lab').click();
    await button(page,'Resume Practice').click();
    assert.equal(await field.inputValue(),'δοκιμή');
    assert.deepEqual(errors,[]);
    console.log('Student shell appearances, keyboard and focus, essay, routes and cross-module recovery passed.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
