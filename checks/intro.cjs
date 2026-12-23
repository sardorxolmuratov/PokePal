const {chromium}=require(process.env.PW||'playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://test.local/**',async route=>{
  const path=new URL(route.request().url()).pathname.slice(1)||'index.html';
  if(path.endsWith('pl.webp'))await new Promise(r=>setTimeout(r,1700));
  await route.fulfill({body:fs.readFileSync(path),contentType:path.endsWith('js')?'text/javascript':path.endsWith('webp')?'image/webp':'text/html; charset=utf-8'});
 });
 await p.goto('https://test.local/',{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(550);
 await p.screenshot({path:'checks/intro.png'});
 await p.waitForSelector('body.ready',{timeout:5000});
 await p.waitForSelector('#splash',{state:'detached',timeout:1500});
 assert.equal(await p.locator('#ingredients button').count(),8);
 await p.screenshot({path:'checks/loaded.png'});
 await p.tap('#inspect button');await p.waitForSelector('#orbit canvas',{timeout:5000});
 assert(await p.evaluate(()=>!!assembly));assert.deepEqual(errors,[]);
 console.log('Mobile loader, builder, deferred 3D passed');
 }finally{await browser.close()}
})()
