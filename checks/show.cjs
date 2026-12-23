const {chromium}=require(process.env.PW||'playwright-core');
const url=require('url').pathToFileURL(require('path').resolve('poke-builder.html')).href;
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 p.on('pageerror',e=>console.log('error',e.message.slice(0,300),e.stack.slice(0,290)));p.on('console',m=>console.log(m.text().slice(0,200)));
 await p.goto(url);await p.waitForSelector('body.ready',{timeout:4800});
 const snap=async name=>{await p.waitForTimeout(170);await p.screenshot({path:'checks/'+name+'.png'})};
 await snap('desk');
 const click=s=>p.locator(s).first().click({timeout:3000});
 await click('#sauces .item:last-child');
 for(let i of [1,2,3])await click('#sides .item:nth-child('+i+')');
 await snap('full');await click('#mix');
 for(let i of [1,3,6,12])await click('#mixChoices .item:nth-child('+i+')');
 await click('#blend');await p.waitForSelector('#onTop');await snap('mixed');
 await click('#onTop');await click('#order');await snap('order');await click('#panel .round');
 await click('#inspect button');
 for(let j of [0,1,2]){
  if(j)await click('#viewChoices [data-view="'+j+'"]');
  await p.waitForSelector('#orbit canvas',{timeout:7000});
  console.log(await p.evaluate(()=>[!!assembly,document.querySelector('#viewTitle').textContent]));
  await snap('model'+j)
 }
 await click('#closeView');await p.setViewportSize({width:320,height:568});await snap('small');await p.setViewportSize({width:390,height:844});await snap('fullmobile');
 await browser.close()
})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)});
