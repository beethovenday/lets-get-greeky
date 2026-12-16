const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = process.env.LGG_STUDIO_TEST_URL ?? 'http://localhost:3000/dev/design-reference/studio/';
const evidence = process.env.LGG_STUDIO_EVIDENCE;
const file = 'revisions/LGG-CMP-PREFERENCES/r02/LGG-CMP-PREFERENCES-r02.html';
const palette = {
  light: ['#EFEAE1', '#F8F5EF', '#192F44', '#96572F', '#FFFFFF', '#7B7C76'],
  dark: ['#14283F', '#23394E', '#F8F5EF', '#D39568', '#14283F', '#798A9B'],
};

function color(hex) {
  return 'rgb(' + hex.slice(1).match(/../g).map(hex => parseInt(hex,16)).join(', ') + ')';
}

function contrast(a,b) {
  const luminance = hex => hex.slice(1).match(/../g).reduce((total, byte, i) => {
    const channel = parseInt(byte,16)/255;
    return total + [0.2126,0.7152,0.0722][i] * (channel <= 0.04045 ? channel/12.92 : ((channel+0.055)/1.055)**2.4);
  },0);
  const values = [luminance(a),luminance(b)].sort((x,y)=>y-x);
  return Number(((values[0]+.05)/(values[1]+.05)).toFixed(2));
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  const results = [];
  try {
    for (const [appearance, tokens] of Object.entries(palette)) {
      const [paper,surface,ink,selected,selectedInk,border] = tokens;
      const ratios = {ordinary:contrast(ink,surface),selected:contrast(selectedInk,selected),
        border:contrast(border,surface), focusPage:contrast(selected,paper), focusSurface:contrast(selected,surface)};
      assert(ratios.ordinary>=4.5 && ratios.selected>=4.5 && ratios.border>=3 && ratios.focusPage>=3 && ratios.focusSurface>=3);
      for (const [width,height,scale] of [[320,720,100],[375,812,100],[390,844,100],[430,932,100],
          [568,320,100],[1024,768,100],[390,844,150],[320,720,200],[568,320,200]]) {
        const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
        const url = new URL(file,root);
        await page.goto(url.href+'?'+new URLSearchParams({appearance,scale}));
        const measure = () => page.locator('label.choice').evaluateAll(labels => labels.map(label => {
          const {x,y,width,height}=label.getBoundingClientRect();
          const style = getComputedStyle(label);
          const input = label.querySelector('input');
          const content = label.querySelector('.preference-copy>span, .mark');
          const bounds = content.getBoundingClientRect();
          return {name:input.name,checked:input.checked,x:x+scrollX,y:y+scrollY,width,height,
            background:style.backgroundColor, foreground:style.color,border:style.borderColor,
            weight:style.fontWeight,outline:style.outlineColor,outlineWidth:style.outlineWidth,
            boxShadow:style.boxShadow,contentFits:bounds.left>=x && bounds.right<=x+width && bounds.bottom<=y+height,
            inViewport:x>=0 && x+width<=innerWidth};
        }));
        const initial = await measure();
        const geometry = values => values.map(({x,y,width,height})=>[x,y,width,height]);
        assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),color(paper));
        const cssTokens = await page.locator('html').evaluate(el=>['page','surface','ink','selection','on-selection','border']
          .map(name=>getComputedStyle(el).getPropertyValue('--'+name).trim().toUpperCase()));
        assert.deepEqual(cssTokens,tokens);
        assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth),width);
        for (const item of initial) {
          assert(item.height>=44 && item.width>=44 && item.inViewport && item.contentFits, JSON.stringify(item));
          const target = ['part2','part3','part4','part5','review-filter'].includes(item.name);
          assert.equal(item.background,color(item.checked && !target?selected:surface));
          assert.equal(item.foreground,color(item.checked && !target?selectedInk:ink));
          if (target && item.checked) assert.match(item.boxShadow,/inset/);
          if (!target) assert.equal(item.weight,item.checked?'700':'500');
        }
        const group = name => page.getByRole('radiogroup',{name,exact:true});
        for (const name of ['Shuffle','Identify Principal Parts','Require Correct Breathing']) {
          const radios = group(name).getByRole('radio');
          assert.equal(await radios.count(),2);
          for (const label of ['On','Off']) {
            const radio=group(name).getByRole('radio',{name:label,exact:true});
            await radio.focus();
            assert.equal(await radio.isChecked() || await radio.evaluate(el=>el.matches(':focus-visible')),true);
            await page.keyboard.press('Space');
            assert(await radio.isChecked());
            assert.deepEqual(geometry(await measure()),geometry(initial));
          }
          const joined=await group(name).locator('label').evaluateAll(options=>options.map(e=>e.getBoundingClientRect().toJSON()));
          assert.equal(joined[0].right,joined[1].left);
          assert.equal(joined[0].width,joined[1].width);
        }
        const qwerty=page.getByRole('radio',{name:'Greek QWERTY',exact:true});
        await qwerty.focus();
        await page.keyboard.press('Space');
        assert(await qwerty.isChecked());
        await page.keyboard.press('ArrowRight');
        assert(await page.getByRole('radio',{name:'Alphabetical',exact:true}).isChecked());
        const focus=await page.locator('input:focus').locator('..').evaluate(el=>[getComputedStyle(el).outlineWidth,getComputedStyle(el).outlineColor]);
        assert.deepEqual(focus,['3px',color(selected)]);
        for (const states of [[false,false],[false,true],[true,false],[true,true]]) {
          for (const [i,name] of ['Diaeresis','Breve'].entries()) {
            const input=page.getByRole('checkbox',{name,exact:true});
            if (await input.isChecked()!==states[i]) { await input.focus(); await page.keyboard.press('Space'); }
          }
          assert.deepEqual(await Promise.all(['Diaeresis','Breve'].map(name=>page.getByRole('checkbox',{name,exact:true}).isChecked())),states);
          assert.deepEqual(geometry(await measure()),geometry(initial));
        }
        for (const name of ['Require an Attempt (Default)','Require Exact Accents','Ignore Accents']) {
          const option=page.getByRole('radio',{name,exact:true});
          await option.focus();
          await page.keyboard.press('Space');
          assert(await option.isChecked());
          assert.deepEqual(geometry(await measure()),geometry(initial));
        }
        await page.getByLabel('Practice Mode',{exact:true}).selectOption('Reveal Cards');
        assert.equal(await page.locator('#grading-form').isVisible(),false);
        await page.getByLabel('Practice Mode',{exact:true}).selectOption('Reverse Recall');
        assert(await page.getByRole('radio',{name:'Ignore Accents',exact:true}).isChecked());
        await page.getByRole('button',{name:'Restore Default Grading Settings'}).click();
        assert(await page.getByRole('radio',{name:'Require an Attempt (Default)',exact:true}).isChecked());
        assert(await group('Require Correct Breathing').getByRole('radio',{name:'On',exact:true}).isChecked());
        const target=page.getByRole('checkbox',{name:'3rd PP',exact:true});
        await target.focus();
        await page.keyboard.press('Space');
        assert(await target.isChecked());
        const ordinary=page.getByRole('radio',{name:'Missed Verbs',exact:true});
        await ordinary.focus();
        await page.keyboard.press('Space');
        assert(await ordinary.isChecked());
        assert.deepEqual(geometry(await measure()),geometry(initial));
        const measuredGroups = await page.locator('.compact-pair, .accent-options, .joined').evaluateAll(elements =>
          elements.map(el=>({label:el.getAttribute('aria-labelledby')??el.parentElement.querySelector('legend')?.textContent,
            width:el.getBoundingClientRect().width,gap:getComputedStyle(el).columnGap})));
        results.push({appearance,width,height,scale,ratios,groups:measuredGroups,labels:initial});
        if (evidence && width===390 && scale===100) {
          await page.reload();
          await page.screenshot({path:path.join(evidence,`LGG-CMP-PREFERENCES-r02-${appearance}-390-composition.png`),fullPage:true});
        }
        await page.close();
      }
    }
    if (evidence) fs.writeFileSync(path.join(evidence,'LGG-CMP-PREFERENCES-r02-browser-geometry.json'),JSON.stringify({browser:browser.version(),results},null,2)+'\n');
    console.log(`PASS: ${results.length} theme/viewport/text profiles with native selection, keyboard, contrast, reflow and geometry checks.`);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
