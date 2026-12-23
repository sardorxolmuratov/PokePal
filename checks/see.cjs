const {chromium}=require(process.env.PW || 'playwright-core');
const url=require('url').pathToFileURL(require('path').resolve('poke-builder.html')).href;
(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage();p.on('pageerror',e=>console.log(e.message,e.stack));p.on('console',m=>console.log(m.text().slice(0,200)));
await p.goto(url);await p.waitForSelector('body.ready',{timeout:4500});
for(const dim of process.argv.slice(2)){
 const [width,height]=dim.split('x').map(Number);
 await p.setViewportSize({width,height});await p.waitForTimeout(210);
 console.log(dim,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
 await p.screenshot({path:'checks/'+dim+'.png',fullPage:true});
}
await browser.close()
})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)});
