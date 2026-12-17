const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const [oldBuild, brokenBuild, fixedBuild] = process.argv.slice(2);
assert(oldBuild && brokenBuild && fixedBuild,'Provide previous, affected and fixed packaged directories.');
const oldSearch = fs.readFileSync(path.join(oldBuild,'studio-search.mjs'));
const review = 'review.html?id=LGG-COMP-08D-NAVIGATION&rev=r02&view=navigation';
const types = {'.json':'application/json','.html':'text/html','.mjs':'text/javascript','.png':'image/png'};
const statuses = {
  listing: '15 matching references',
  groupedListing: '32 matching references',
  brokenListing: 'Loading the reference index…',
  unavailable: 'Reference index unavailable.'
};
let active = oldBuild;
const requests = [];
const server = http.createServer((request,response)=>{
  const relative = new URL(request.url,'http://localhost').pathname.slice(1)||'index.html';
  requests.push(relative);
  const file = path.join(active,relative);
  if (!file.startsWith(active+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end();
    return;
  }
  const type = types[path.extname(file)]||'application/octet-stream';
  const cache = type==='text/html' ? 'no-cache' : 'public, max-age=3600';
  const bytes = active===brokenBuild && relative==='studio-search.mjs' ? oldSearch : fs.readFileSync(file);
  response.writeHead(200,{'Content-Type':type,'Cache-Control':cache}).end(bytes);
});

async function waitText(locator, phrase) {
  await locator.filter({hasText:phrase}).waitFor();
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port+'/';
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const warm = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    warm.on('pageerror',error=>errors.push(error.message));
    await warm.goto(base);
    await waitText(warm.locator('#search-status'),statuses.listing);
    active=brokenBuild;
    await warm.reload();
    await waitText(warm.locator('#search-status'),statuses.brokenListing);
    assert.equal(await warm.locator('#search-results li').count(),0);
    await warm.goto(base+review);
    await waitText(warm.locator('#status'),'Loading reference…');
    assert.equal(await warm.locator('#specimen').getAttribute('src'),null);
    assert(errors.some(message=>/does not provide an export.*reviewHref/.test(message)),JSON.stringify(errors));
    assert(errors.some(message=>/does not provide an export.*loadCatalog/.test(message)),JSON.stringify(errors));
    console.log('PASS: reproduced both affected shells with previous studio-search.mjs bytes.');

    active=fixedBuild;
    const warmRequests=requests.length;
    const previousErrors=errors.length;
    await warm.reload();
    await waitText(warm.locator('#status'),'r02 · Approved reference');
    await warm.frameLocator('#specimen').locator('#trigger').waitFor();
    await warm.getByRole('link',{name:'Back to Design Studio'}).click();
    await waitText(warm.locator('#search-status'),statuses.groupedListing);
    assert.equal(errors.length,previousErrors);
    assert(!requests.slice(warmRequests).includes('studio-search.mjs'));
    assert(requests.slice(warmRequests).some(value=>/^studio-search\.[0-9a-f]{16}\.mjs$/.test(value)));
    console.log('PASS: warm same-origin navigation and reload use fingerprinted modules.');

    const fresh=await browser.newPage();
    const freshErrors=[];
    fresh.on('pageerror',error=>freshErrors.push(error.message));
    await fresh.goto(base);
    await waitText(fresh.locator('#search-status'),statuses.groupedListing);
    await fresh.frameLocator('#reference').getByRole('heading',{name:'Keyboard Preferences'}).waitFor();
    await fresh.getByRole('searchbox').fill('review navigation');
    assert(await fresh.locator('#search-results').getByRole('link',{name:'Review Navigation and Verb Selector',exact:true}).isVisible());
    await fresh.getByRole('button',{name:'Clear Search'}).click();
    await waitText(fresh.locator('#search-status'),statuses.groupedListing);
    assert.equal(freshErrors.length,0);
    for(const asset of fs.readdirSync(fixedBuild).filter(name=>/\.[\da-f]{16}\.(mjs|json)$/.test(name))){
      const response=await fresh.request.get(base+asset);
      assert.equal(response.status(),200);
      assert.equal(response.headers()['content-type'],types[path.extname(asset)]);
      assert.deepEqual(await response.body(),fs.readFileSync(path.join(fixedBuild,asset)));
    }
    const build=JSON.parse(fs.readFileSync(path.join(fixedBuild,'studio-build.json')));
    assert.equal(await fresh.locator('#studio-build a').getAttribute('href'),
      'https://github.com/beethovenday/lets-get-greeky/commit/'+build.commit);

    for (const [label,pattern,respond] of [
      ['missing catalog module',/studio-search\.[\da-f]+\.mjs$/,route=>route.abort()],
      ['HTML fallback with wrong MIME',/studio-search\.[\da-f]+\.mjs$/,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fallback</title>'})],
      ['catalog fetch interruption',/LGG-DS-Registry-r01\.[\da-f]+\.json$/,route=>route.abort()],
      ['missing sealed record',/LGG-CMP-PREFERENCES-r02\.json$/,route=>route.fulfill({status:404,body:'missing'})],
    ]) {
      const context=await browser.newContext({viewport:{width:320,height:720}});
      const page=await context.newPage();
      await page.route(pattern,respond);
      await page.goto(base);
      await waitText(page.locator('#search-status'),statuses.unavailable);
      assert.equal(await page.locator('#studio-build a').innerText(),build.commit.slice(0,7));
      await page.frameLocator('#reference').getByRole('heading',{name:'Keyboard Preferences'}).waitFor();
      await page.selectOption('#appearance','dark');
      await page.frameLocator('#reference').locator('html[data-appearance=dark]').waitFor({state:'attached'});
      await page.getByRole('link',{name:'Standalone sealed specimen'}).waitFor();
      await page.goto(base+review);
      await waitText(page.locator('#title'),'Reference unavailable');
      await page.getByRole('link',{name:'Back to Design Studio'}).click();
      assert.equal(page.url(),base);
      await context.close();
      console.log('PASS: accessible recovery for '+label);
    }
    await fresh.route(/studio-review\.[\da-f]+\.mjs$/,route=>route.abort());
    await fresh.goto(base+review);
    await waitText(fresh.locator('#title'),'Reference unavailable');
    await fresh.getByRole('link',{name:'Back to Design Studio'}).click();
    assert.equal(fresh.url(),base);
    console.log('PASS: return navigation survives a missing review entry module.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
