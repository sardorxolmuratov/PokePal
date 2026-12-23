const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright-core');
const url=require('url').pathToFileURL(require('path').resolve('poke-builder.html')).href;
(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const errors=[];
const page=async opts=>{
 const p=await browser.newPage(opts);
 p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('network')});
 p.setDefaultTimeout(5500);
 await p.goto(url);await p.waitForSelector('body.ready');return p;
};
try{
const p=await page({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const tap=sel=>p.locator(sel).first().tap();
const read=()=>p.evaluate(()=>JSON.parse(JSON.stringify(state)));
const session=await p.context().newCDPSession(p);
const gesture=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
const touch=async(...arr)=>{
 await gesture('touchStart',[arr[0]]);
 for(const a of arr.slice(1))await gesture('touchMove',[a]);
 await gesture('touchEnd',[]);
};
const center=async sel=>{const b=await p.locator(sel).first().boundingBox();return [b.x+b.width/2,b.y+b.height/2]};
const pos=(x,y)=>p.evaluate(([x,y])=>{const r=bowl.getBoundingClientRect();return [r.left+r.width*(rim.x+x*rim.rx),r.top+r.height*(rim.y+y*rim.ry)]},[x,y]);
assert.equal((await read()).items.length,5);
await tap('#reset');
await tap('#ingredients .item');
assert((await read()).rice);
await touch(await center('#ingredients [data-id="0"]'),await pos(-.3,.25));
let q=await read();assert.equal(q.items.length,1);assert(Math.abs(q.items[0].x+.3)<.015);assert(Math.abs(q.items[0].y-.25)<.015);
await touch(await pos(-.3,.25),await pos(.36,-.25));
q=await read();assert.equal(q.items.length,1);assert(Math.abs(q.items[0].x-.36)<.015);
await touch(await center('#ingredients [data-id="1"]'),await pos(.92,.68));
assert.equal((await read()).items.length,1);
await tap('[data-tab="1"]');
await touch(await center('#sauces [data-id="3"]'),await pos(.68,.12),await pos(.1,.23),await pos(-.5,.42),await pos(-.99,.82),await pos(-.14,-.34),await pos(.25,-.15));
q=await read();assert(q.sauces[0].pts.includes(null));
await tap('#sauces .item');await p.waitForTimeout(980);assert.equal((await read()).sauces.length,2);
await tap('#undo');assert.equal((await read()).sauces.length,1);
console.log('Touch placement, reposition, outside rejection, freehand sauce, auto pour, undo passed');
await tap('[data-tab="2"]');for(let j=1;j<=4;j++)await tap('#sides .item:nth-child('+Math.min(j,3)+')');
assert.equal((await read()).sides.length,3);assert.equal(await p.locator('#total').textContent(),'$21.00');
await tap('.slot');assert.equal((await read()).sides.length,2);
await tap('#color');assert.equal(await p.getAttribute('body','data-theme'),'1');
await tap('#units [data-unit="1"]');assert.match(await p.textContent('#total'),/kkal/);
const preMix=await read();
const blend=async (a=1,b=5)=>{
 await tap('#mix');await tap('#mixChoices button:nth-child('+a+')');await tap('#mixChoices button:nth-child('+b+')');
 await tap('#blend');await p.waitForSelector('#onTop');
};
await blend();await tap('#mixBtns [data-action="close"]');assert.deepEqual(await read(),preMix);
await blend(10,12);await tap('#onTop');assert.equal((await read()).sauces.at(-1).mix.length,2);await tap('#undo');assert.deepEqual(await read(),preMix);
await blend();await tap('#beside');assert.equal((await read()).sides[2].mix.length,2);
await blend();await tap('#onTop');assert.equal((await read()).items[1].mix.length,2);
console.log('Three side limit, totals, themes, calorie switch and all three mix choices passed');
await tap('#like');q=await read();await p.reload();await p.waitForSelector('body.ready');
assert.deepEqual(await read(),q);assert.equal(await p.getAttribute('#like','aria-pressed'),'true');
await tap('#menu');await tap('#panel [data-action="presets"]');await tap('.option:nth-child(2) button');
assert.equal((await read()).sauces.length,1);await tap('#menu');await tap('#panel [data-action="saved"]');await tap('.option button');assert.deepEqual(await read(),q);
await tap('#language');assert.equal(await p.getAttribute('html','lang'),'en');
await tap('.summary');await tap('.packStrip button:nth-child(2)');await p.waitForSelector('#orbit canvas');
assert(await p.evaluate(()=>!!assembly));await tap('#plus');assert.equal(await p.textContent('#zoom'),'120%');
const [x,y]=await center('#orbit');
await gesture('touchStart',[[x-20,y],[x+20,y]]);await gesture('touchMove',[[x-50,y],[x+50,y]]);await gesture('touchEnd',[]);
assert(await p.evaluate(()=>zoom>1.2));
await tap('#viewChoices button:nth-child(3)');await p.waitForSelector('#orbit canvas');
await touch([x,y],[x-100,y+30]);assert(await p.evaluate(()=>!spin&&yaw>.6));
await tap('#closeView');await tap('#panel .round');
console.log('Saved recipes, reload, language, 3D box, pinch zoom and rotation passed');
await tap('#order');await tap('input[value="deliver"]');
assert.equal(await p.textContent('.priceBig'),await p.evaluate(()=>fmt(grand())));
await tap('[data-action="checkout"]');
await p.locator('#demo input').nth(0).fill('Test');await p.locator('#demo input').nth(1).fill('1234567');await p.locator('#demo input').nth(2).fill('Demo');
await tap('#demo .cta');await tap('#again');assert.equal((await read()).rice,false);
console.log('Demo checkout, delivery total, reset passed');
await p.close();
const desk=await page({viewport:{width:1440,height:900}});
await desk.locator('#ingredients [data-id="6"]').dragTo(desk.locator('#bowl'),{targetPosition:{x:181,y:150}});
assert.equal(await desk.evaluate(()=>state.items.at(-1).i),6);
await desk.click('#inspect button');await desk.waitForSelector('#orbit canvas');await desk.click('#full');await desk.waitForTimeout(350);
console.log('Full screen',await desk.evaluate(()=>[document.fullscreenElement?.id,viewer.className]));
await desk.click('#closeView');await desk.waitForTimeout(300);
assert(await desk.evaluate(()=>!document.fullscreenElement&&!viewer.open));
await desk.click('#units [data-unit="1"]');
for(const dims of [[320,568],[360,640],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[812,375],[844,390],[932,430],[1024,768],[1440,900],[1920,1080]]){
 const [width,height]=dims;await desk.setViewportSize({width,height});await desk.waitForTimeout(50);
 const overlap=await desk.evaluate(()=>{
  const r=el=>el.getBoundingClientRect(),issues=[];
  if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+2)issues.push([document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
  for(const el of [...document.querySelectorAll('button,.total,.name,.cost')]){
   if(el.offsetWidth&&el.scrollWidth>el.offsetWidth+3)issues.push([el.className,el.textContent,el.scrollWidth,el.offsetWidth]);
  }
  if(r(document.querySelector('.total strong')).right>r(document.querySelector('#order')).left)issues.push('footer');
  if(r(document.querySelector('#bowl')).bottom>r(document.querySelector('.actions')).top)issues.push('bowl');
  return issues
 });
 assert.deepEqual(overlap,[],width+'x'+height+' layout');
}
console.log('Mouse movement and 14 viewports checked.');
assert.deepEqual(errors,[]);console.log('No page errors or HTTP requests');
}finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exit(1)});
