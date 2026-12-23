// Re-render the low-power fallback after changing the procedural artwork.
const {chromium}=require(process.env.PW||'playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.on('pageerror',e=>console.log('page error',e.message));p.on('console',m=>console.log(m.text().slice(0,300)));
 const target=require('url').pathToFileURL(require('path').resolve('poke-builder.html')).href+'?intro=1';
 if(process.argv.includes('--poster')){
  // Freeze the simulation at its first frame so there is no jump when the GPU takes over.
  await p.route('**/poke-builder.html?intro=1',r=>r.fulfill({contentType:'text/html; charset=utf-8',
   body:fs.readFileSync('poke-builder.html','utf8').replace('scene.draw(Math.max(0,now-origin)*.001)','scene.draw(0)')}));
 }
 await p.goto(target);
 await p.waitForSelector('#splash canvas.painted',{timeout:3600});
 await p.waitForTimeout(150);
 if(process.argv.includes('--poster')){
  const data=await p.evaluate(()=>new Promise(resolve=>{
   requestAnimationFrame(()=>{
    const canvas=document.querySelector('#splash canvas');
    const copy=document.createElement('canvas');
    copy.width=copy.height=800;
    copy.getContext('2d').drawImage(canvas,0,0,800,800);
    resolve(copy.toDataURL('image/webp',.9));
   })
  }));
  const file=Buffer.from(data.split(',')[1],'base64');
  console.log('WebP bytes',file.length);
  assert(file.length>8000);
  fs.writeFileSync('assets/welcome.webp',file);
  return;
 }
 for(const [width,height,title] of [[1440,900,'wide'],[390,844,'phone'],[375,667,'short'],[844,390,'side']]){
  await p.setViewportSize({width,height});await p.waitForTimeout(155);await p.screenshot({path:'checks/hero-'+title+'.png'})
 }
 }finally{await browser.close()}
})()
