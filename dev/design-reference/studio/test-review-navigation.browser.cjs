const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const root = new URL(process.env.LGG_STUDIO_TEST_URL ?? 'http://localhost:3307/dev/design-reference/studio/');

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:900}});
    page.setDefaultTimeout(7000);
    await page.goto(root.href);
    const {entries} = await (await page.request.get(new URL('LGG-DS-Registry-r01.json',root).href)).json();
    const reviewed = entries.filter(e=>e.id.startsWith('LGG-COMP-08D-') || e.id.includes('PREFERENCES'));
    assert.equal(reviewed.length,11);
    for (const entry of reviewed) {
      const row = page.locator('#search-results li').filter({has:page.getByRole('link',{name:entry.title,exact:true})});
      const href = await row.getByRole('link',{name:entry.title,exact:true}).getAttribute('href');
      const route = new URL(href,root);
      assert.equal(route.pathname,new URL('review.html',root).pathname);
      assert.equal(route.searchParams.get('rev'),entry.candidate);
      assert.equal(route.searchParams.get('view'),entry.view??'all');
      const direct = await browser.newPage();
      direct.setDefaultTimeout(7000);
      await direct.goto(route.href);
      await direct.getByRole('heading',{name:entry.title,exact:true}).waitFor();
      assert.match(await direct.locator('#status').innerText(),/r02 · Approved reference/);
      const source = new URL(await direct.getByRole('link',{name:'Open standalone specimen'}).getAttribute('href'));
      assert.equal(source.searchParams.get('view'),entry.view??'all');
      assert.equal(new URL(await direct.locator('iframe').getAttribute('src')).href,source.href);
      await direct.getByRole('link',{name:'Back to Design Studio'}).click();
      assert.equal(direct.url(),root.href);
      await direct.close();
    }

    await page.selectOption('#view','binary');
    await page.selectOption('#appearance','dark');
    await page.selectOption('#scale','200');
    await page.selectOption('#width','320');
    await page.locator('#open').click();
    assert.match(await page.locator('#title').innerText(),/Joined On\/Off/);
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

    for (const [width,height,scale] of [[320,720,200],[390,844,100],[1280,900,150]]) {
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
    console.log('PASS: eleven catalog routes, deep links, candidate and approved states, preview settings, focus, picker, dock, standalone geometry and history-independent return.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
