/* Offline integration smoke test. Run from repo with: node tests/smoke.cjs */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml' };
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  const f = path.resolve(ROOT, '.' + (url.pathname==='/'?'/index.html':url.pathname));
  if (!f.startsWith(ROOT + path.sep)) {res.writeHead(403).end();return;}
  fs.readFile(f,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);});
});
async function visible(page,selector){ const x=page.locator(selector).first(); await x.waitFor({state:'visible',timeout:5000});return x;}
async function click(page,selector){await (await visible(page,selector)).click();}
async function text(page,selector,re){const el=await visible(page,selector);assert.match(await el.innerText(),re);}
async function noError(page) { assert.equal(await page.locator('#error').isVisible(),false,await page.locator('#error').textContent()); }
async function noOverflow(page,label) {const d=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,vp:window.innerWidth}));assert.ok(d.doc<=d.vp+2,label+' overflows viewport: '+JSON.stringify(d));}
async function setup(context,origin,errors) {
  // Abort all external resources. This checks local application behavior, not CDN availability, rendering, auth, or multiplayer.
  await context.route('**/*', async route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort('internetdisconnected'));
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.goto(origin+'/');
  await visible(page,'#app h1');
  return page;
}
async function learn(page) {
  await click(page,'[data-page=syllabus]');
  await click(page,'[data-learn-lesson]');
  await click(page,'[data-learn-start=adaptive]');
  await visible(page,'[data-learn-choice]');
  await click(page,'[data-learn-choice]');
  await click(page,'[data-learn-submit]');
  await visible(page,'.learn-feedback');
  await click(page,'[data-learn-undo]');
  await visible(page,'.lesson-panel');
  await noError(page);
}
async function explore(page) {
  await click(page,'[data-page=syllabus]');
  await click(page,'[data-go=explore]');
  const search=await visible(page,'[data-bank-query]');
  await search.fill('original-reciprocal-2');
  await text(page,'[data-bank-count]',/^1 of /);
  await click(page,'[data-bank-save="original-reciprocal-2"]');
  const saved=page.locator('[data-bank-save="original-reciprocal-2"]');
  await saved.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('[data-bank-save="original-reciprocal-2"]')?.getAttribute('aria-pressed')==='true');
  await click(page,'[data-bank-start="original-reciprocal-2"]');
  await text(page,'.stem',/x³/);
  await text(page,'#timer',/Untimed|Study|—/i);
  await click(page,'[data-answer="1"]');
  await click(page,'[data-submit]');
  await text(page,'#app h1',/Session complete|TMUA Paper 1.*results/i);
  await click(page,'[data-discard]');
  await click(page,'[data-page=dashboard]');
  await text(page,'#app',/No sessions yet/);
  await noError(page);
}
async function step(page){
  await click(page,'[data-page=step]');
  await click(page,'[data-step="screen:bank"]');
  await click(page,'[data-step^="open:"]');
  const work=await visible(page,'textarea[data-write="0"]');
  await work.fill('My written derivation');
  await click(page,'[data-step="hint:0"]');
  await click(page,'[data-step="reveal"]');
  await text(page,'.step-readback',/My written derivation/);
  await (await visible(page,'[data-rubric="0:0"]')).check();
  await text(page,'#stepScore',/[1-9]\d* \/ 20 marks/);
  await click(page,'[data-step="save"]');
  await click(page,'[data-step="screen:history"]');
  await text(page,'.step-row',/Hints used|Independent attempt/);
  await click(page,'[data-step="screen:mocks"]');
  await click(page,'[data-step="start-mock:2"]');
  assert.equal(await page.locator('.step-navigator [data-step^="mockjump:"]').count(),12,'STEP mock has 12 questions');
  await (await visible(page,'textarea[data-write="0"]')).fill('My paper working');
  await click(page,'.step-navigator [data-step="mockjump:1"]');
  await click(page,'.step-navigator [data-step="mockjump:0"]');
  assert.equal(await page.locator('textarea[data-write="0"]').inputValue(),'My paper working');
  await click(page,'[data-step="finish-mock"]');
  await (await visible(page,'[data-rubric="0:0"]')).check();
  await click(page,'[data-step="marked"]');
  await click(page,'[data-step="save-mock"]');
  await text(page,'#app h1',/[1-9]\d* \/ 120/);
  await click(page,'[data-step="screen:history"]');
  await visible(page,'[data-step^="remove-session:"]');
  await click(page,'[data-step^="remove-session:"]');
  assert.equal(await page.locator('[data-step^="remove-session:"]').count(),0,'discarded STEP mock absent from history');
  await noError(page);
}
async function mock(page) {
  await click(page,'[data-page=syllabus]');
  await click(page,'[data-go=mocks]');
  await click(page,'[data-mock="1"]');
  await visible(page,'.exam-shell');
  await click(page,'[data-exam="answer:0"]');
  assert.equal(await page.locator('[data-exam="answer:0"]').getAttribute('aria-checked'),'true');
  await click(page,'[data-exam=flag]');
  await click(page,'[data-exam=navigator]');
  assert.equal(await page.locator('.exam-dialog .exam-table tbody tr').count(),20,'TMUA mock contains 20 questions');
  await text(page,'.exam-dialog .exam-table tbody tr:first-child',/Complete.*Flagged/s);
  await click(page,'[data-exam="jump:19"]');
  await text(page,'.exam-clock',/20 of 20/);
  await click(page,'[data-exam=next]');
  await text(page,'.exam-review',/19 incomplete/);
  await click(page,'[data-exam=end]');
  await text(page,'#app h1',/Session complete|TMUA Paper 1.*results/i);
  assert.equal(await page.getByText('Bot-training Elo',{exact:true}).count(),0,'solo mock should not show irrelevant Elo');
  await click(page,'[data-discard]');
  await visible(page,'[data-mock="1"]');
  await click(page,'[data-page=dashboard]');
  await text(page,'#app',/No sessions yet/);
  await noError(page);
}
async function tidal(page) {
  await click(page,'a.tidal-link');
  await visible(page,'[data-act=tmua]');
  await noOverflow(page,'Tidal lobby');
  await click(page,'[data-act=esat]');
  await page.selectOption('#track','physical');
  await click(page,'[data-act=start]');
  await click(page,'[data-act=sonar]');
  assert.equal(await page.locator('[data-option]:disabled').count(),2);
  await click(page,'[data-option]:enabled');
  await visible(page,'.explain');
  await noOverflow(page,'Tidal solution');
  await click(page,'a.back');
  await click(page,'#nav [data-page=friend]');
  await click(page,'#subnav [data-go=tidal]');
  await text(page,'[data-act=start]',/Resume/i);
  await click(page,'[data-act=tmua]');
  await click(page,'[data-act=practice]');
  await text(page,'.game',/Untimed/);
  await noOverflow(page,'Tidal TMUA');
  await click(page,'a.back');
  await click(page,'[data-page=community]');
  await visible(page,'[data-go=krillion]');
  await click(page,'.cr [data-go=tidal]');
  await visible(page,'[data-act=practice]');
  await click(page,'a.back');
  await visible(page,'#app h1');
}
async function run() {
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const errors=[];
  try {
    const desktop=await browser.newContext({viewport:{width:1440,height:900}});
    const page=await setup(desktop,origin,errors);
    await noOverflow(page,'desktop home');
    await tidal(page); console.log('PASS desktop Tidal navigation / ESAT / TMUA');
    await visible(page,'[data-page=step]');
    await learn(page); console.log('PASS desktop home / adaptive TMUA learn / discard');
    await explore(page); console.log('PASS bank search / bookmark / direct untimed practice / result discard');
    await mock(page); console.log('PASS TMUA mock / 20 questions / navigator / flag / submit / discard');
    await step(page); console.log('PASS STEP written practice / hint / partial credit / 12-question mock / discard');
    await desktop.close();
    const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    const m=await setup(mobile,origin,errors);
    await noOverflow(m,'mobile home');
    await tidal(m); console.log('PASS mobile Tidal navigation / ESAT / TMUA');
    await click(m,'[data-page=syllabus]');
    await visible(m,'[data-learn-lesson]');
    await noOverflow(m,'mobile syllabus');
    await noError(m); console.log('PASS mobile home / TMUA syllabus');
    await mobile.close();
    assert.deepEqual(errors,[],'uncaught page errors');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;}).finally(()=>server.close());
