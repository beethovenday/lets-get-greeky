const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const base = new URL(process.argv.includes('--local') ? 'http://127.0.0.1:3840/' : 'https://design.letsgetgreeky.com/');
const artifact = process.env.STUDIO_ARTIFACT;
const expected = process.env.STUDIO_COMMIT;
const summary = process.env.GITHUB_STEP_SUMMARY;
const read = name => fs.readFileSync(path.join(artifact,name));

(async()=>{
  assert.match(expected,/^[0-9a-f]{40}$/);
  assert.equal(JSON.parse(read('studio-build.json')).commit,expected);
  const searchFiles=fs.readdirSync(artifact).filter(name=>/^studio-search\.[a-f0-9]{16}\.mjs$/.test(name));
  assert.equal(searchFiles.length,1);
  const {createSearchEntries,reviewHref}=await import(pathToFileURL(path.join(artifact,searchFiles[0])).href);
  const registry = JSON.parse(read('LGG-DS-Registry-r01.json'));
  const records = new Map(registry.entries.map(entry=>[entry.record,JSON.parse(read(entry.record))]));
  const entries = createSearchEntries(registry,records);
  assert(entries.length>0);
  const visible=entries.filter(entry=>entry.browse!==false);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(12000);
    // This is an origin smoke check. The separate local suite covers warm caches.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    const responses = new Map();
    const failures = [];
    page.on('pageerror',error=>failures.push(error.name));
    page.on('requestfailed',request=>{
      // Navigating away from an iframe can cancel its previous document load.
      if (request.failure()?.errorText !== 'net::ERR_ABORTED' || !request.isNavigationRequest()) {
        failures.push(new URL(request.url()).pathname+' '+request.failure()?.errorText);
      }
    });
    page.on('response',response=>{
      if ((!response.ok() && response.status()!==304) || response.request().redirectedFrom() || new URL(response.url()).origin!==base.origin) {
        failures.push(new URL(response.url()).pathname+' HTTP '+response.status());
      }
      const file=new URL(response.url()).pathname.slice(1);
      if (response.ok() && /\.(mjs|json)$/.test(file) && !responses.has(file)){
        const mime=response.headers()['content-type']??'';
        responses.set(file,response.body().then(body=>({mime,body}),()=>({mime,body:null})));
      }
    });
    async function loadedBuild(){
      await page.locator('#studio-build').getByRole('link',{name:expected.slice(0,7),exact:true}).waitFor();
      assert.equal(await page.locator('#studio-build a').getAttribute('href'),
        'https://github.com/beethovenday/lets-get-greeky/commit/'+expected);
      await page.locator('#search-results li').last().waitFor();
      assert.equal(await page.locator('#search-results li').count(),visible.length);
      await page.waitForLoadState('networkidle');
    }
    const homepage=await page.goto(new URL('?verify='+Date.now(),base).href);
    assert(homepage.ok());
    await loadedBuild();
    await page.frameLocator('#reference').getByRole('heading',{name:'Keyboard Preferences'}).waitFor();
    await page.selectOption('#appearance','dark');
    await page.selectOption('#scale','150');
    await page.frameLocator('#reference').locator('html[data-appearance=dark]').waitFor({state:'attached'});
    const filter=visible[0].id;
    await page.getByRole('searchbox').fill(filter);
    const target=page.locator('#search-results').getByRole('link',{name:visible[0].title,exact:true});
    await target.waitFor();
    assert((await page.locator('#search-results li').count())<visible.length);
    await page.getByRole('button',{name:'Clear Search'}).click();
    await loadedBuild();

    const rows=page.locator('#search-results li');
    for(const entry of visible){
      const link=rows.getByRole('link',{name:entry.title,exact:true});
      assert.equal(await link.count(),1);
      assert.equal(new URL(await link.getAttribute('href'),base).href,new URL(reviewHref(entry),base).href);
      assert((await link.locator('..').innerText()).includes(entry.status));
    }
    const destinations=entries.map(entry=>({entry,href:new URL(reviewHref(entry),base)}));
    for (const {entry,href} of destinations){
      const response=await page.goto(href.href);
      assert(response.ok() && response.url()===href.href);
      await page.getByRole('heading',{name:entry.title,exact:true}).waitFor();
      assert.equal(await page.locator('#status').innerText(),entry.revision+' · '+entry.status);
      if(entry.approvalSource){
        const approval=page.getByRole('link',{name:'Owner approval',exact:true});
        if(await approval.count()) assert.equal(await approval.getAttribute('href'),entry.approvalSource);
      }
      const specimen=new URL(await page.locator('#standalone').getAttribute('href'));
      assert.equal(specimen.origin,base.origin);
      assert.equal(specimen.pathname,'/'+entry.sourcePath);
      assert.equal(specimen.searchParams.get('view'),entry.view);
      await page.frameLocator('#specimen').locator('main').waitFor({state:'attached'});
      await page.waitForLoadState('networkidle');
      await page.getByRole('link',{name:'Back to Design Studio',exact:true}).click();
      await page.waitForURL(base.href);
      await loadedBuild();
    }

    const checked=new Set();
    for(const [file,snapshot] of responses){
      const {mime,body}=await snapshot;
      assert.match(mime,file.endsWith('.mjs')?/^(?:application|text)\/javascript(?:;|$)/i:/^application\/json(?:;|$)/i);
      assert(body?.equals(read(file)), 'Artifact bytes differ or could not be read for '+file);
      checked.add(file);
    }
    for(const name of records.keys())assert(checked.has(name), 'Missing fetched record '+name);
    for(const name of fs.readdirSync(artifact).filter(name=>/\.[0-9a-f]{16}\.(mjs|json)$/.test(name))){
      assert(checked.has(name), 'Missing fetched shell dependency '+name);
    }
    assert.deepEqual(failures,[]);
    const identity=await page.request.get(new URL('studio-build.json?verify='+Date.now(),base).href,{maxRedirects:0,headers:{'Cache-Control':'no-cache'}});
    assert.equal(identity.status(),200);
    assert.equal((await identity.json()).commit,expected);
    const message=`Chromium: **passed**. Verified build identity, search, preview, ${destinations.length} catalog routes and return links, and ${checked.size} module/catalog/record responses against the exact package.\n`;
    console.log(message);
    fs.appendFileSync(summary,message);
  }finally{
    await browser.close();
  }
})().catch(error=>{
  // Avoid posting response bodies or uncontrolled server strings to the job summary.
  const message=`Chromium: **failed** (${error.name}). See the step log for the assertion or timeout.\n`;
  console.error(error.message);
  fs.appendFileSync(summary,message);
  process.exitCode=1;
});
