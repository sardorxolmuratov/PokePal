const {chromium}=require(process.env.PW||'playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--disable-webgl']});
 const errors=[];
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));
 const urls=[],home='https://test.local/';
 let fail=false;
 await p.route(home+'**',async route=>{
  const path=new URL(route.request().url()).pathname.slice(1)||'index.html';
  urls.push(path);
  if(fail&&path.endsWith('pl.webp'))return route.abort();
  await route.fulfill({body:fs.readFileSync(path),contentType:path.endsWith('js')?'text/javascript':path.endsWith('webp')?'image/webp':'text/html; charset=utf-8'});
 });
 try{
  await p.goto(home+'?intro=1');
  await p.waitForSelector('#splash');
  await p.waitForTimeout(520);
  await p.screenshot({path:'checks/fallback.png'});
  assert.equal(await p.locator('#splash .painted').count(),0);
  assert.equal(urls.filter(url=>url.includes('bx')).length,0);
  await p.tap('#splash');
  await p.waitForSelector('body.ready',{timeout:2000});
  await p.tap('.summary');
  await p.waitForFunction(()=>Boolean(art.bxo&&art.bxc));
  await p.tap('.packStrip button:nth-child(2)');
  await p.waitForSelector('#orbit .still');
  console.log('No WebGL, skip, deferred package sheets and 2D preview passed');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.goto(home);
  await p.waitForSelector('body.ready',{timeout:2500});
  assert.equal(await p.locator('#splash').count(),0);
  fail=true;await p.reload();await p.waitForSelector('#splash button:visible',{timeout:2000});
  fail=false;await p.tap('#splash button');
  await p.waitForSelector('body.ready',{timeout:2500});
  assert.deepEqual(errors,[]);
  console.log('Reduced motion and retry after missing asset passed');
 }finally{await browser.close()}
})()
