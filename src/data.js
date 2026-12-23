const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const svg={
 menu:'M3 6h18M3 12h18M3 18h18',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14M12 17v.2',
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',next:'M3 12h18m-8-8 8 8-8 8',plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'m4 12 5 5L20 6',
 heart:'M20.5 5.6c-2.5-2.5-6.5-2-8.5.8C10 3.6 6 3.1 3.5 5.6c-5 5 1.9 11.2 8.5 15 6.6-3.8 13.5-10 8.5-15Z',
 spin:'M4 9c3.9-4.4 18-3.1 18 3 0 5.2-11 7.2-17 4-2-1-3-2.5-3-4m2-6v4h5m4 9 2-2-2-2',
 undo:'M3 5v7h7M3 12a9 9 0 1 1 2 7',trash:'M3 6h18M9 6V3h6v3M5 6l1.2 13a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2L19 6m-9 4v7m4-7v7',
 mix:'M2 11h20a10 10 0 0 1-20 0M8 21h8m-5-10 6-8q2-2 3 0t-1 3l-6 5M5 7l1-1M3 3l1 1m5-2 1 1',
 bag:'M4 7h16l1.5 12a2.2 2.2 0 0 1-2.2 2.5H4.7A2.2 2.2 0 0 1 2.5 19ZM8 9V6a4 4 0 1 1 8 0v3',
 cash:'M12 2v20m5-15c0-4-10-4-10 1 0 5 10 3 10 8 0 5-10 5-10 1',fire:'M9 12c1.5-4 0-7 3-10 0 4 8 6 8 13a8 8 0 0 1-16 0c0-3 1-5 3-7 0 2 1 4 2 4Zm3 2q-6 6 0 8 6-2 0-8',
 x:'M5 5l14 14M19 5 5 19',expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',pointer:'M7 13V5a2 2 0 0 1 4 0v7-3q2-2 3 0v3-2q2-2 3 0v2q2-2 3 1v4l-3 5H9l-6-8q0-3 4-1M4 5Q4 1 8 1',
 box:'M2 7l10-5 10 5v10l-10 5-10-5Zm0 0 10 5 10-5m-10 5v10M7 5l10 5',pause:'M8 5v14m8-14v14'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+svg[k]+'"/></svg>';
let lang=0;
const tr=s=>s.split('|')[lang]||s.split('|')[0];
const fmt=n=>'$'+n.toFixed(2);
const unit=(p,k)=>calories?'≈'+k+' '+tr('kkal|kcal'):fmt(p);
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)),tau=Math.PI*2;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fresh=()=>({rice:false,items:[],sauces:[],sides:[]});
const copy=obj=>JSON.parse(JSON.stringify(obj));
// Prices in USD follow the attached menu. Energy figures are sample portion estimates.
const ingredients=[
 ['Losos|Salmon',3,125,[46,182,492,649]],['Tunets|Tuna',3,94,[561,184,1009,644]],
 ['Avokado|Avocado',1,80,[1072,194,1504,658]],['Edamame',.75,62,[1545,190,1985,649]],
 ['Bodring|Cucumber',.75,8,[43,738,499,1217]],['Mango',1,32,[554,741,995,1217]],
 ['Vakame|Seaweed',.75,43,[1054,737,1504,1220]],['Sushi guruchi|Sushi rice',8,230,[1566,739,2004,1210]]
].map(([name,p,k,rect])=>({name,p,k,rect,sheet:'pl'}));
const sauces=[
 ['Shoyu',9,[300,102,693,1225],[99,42,12]],
 ['Spaysi mayo|Spicy mayo',85,[824,100,1225,1224],[252,128,45]],
 ['Ponzu',12,[1352,104,1749,1220],[247,220,143]],
 ['Ketchup',19,null,[216,23,8]]
].map(([name,k,rect,rgb])=>({name,p:0,k,rect,rgb,sheet:'bt'}));
const sides=[
 ['Miso sho‘rva|Miso soup',2.5,51,[24,320,622,1036]],['Gyoza',4,242,[626,445,1458,1039]],['Krevetka chipsi|Prawn crackers',3.5,124,[1458,302,2039,1050]]
].map(([name,p,k,rect])=>({name,p,k,rect,sheet:'sd'}));
const catalog={food:ingredients,sauce:sauces,side:sides};
const presets=[
 ['Losos va mango|Salmon & mango',[3,4,2,5,0]],
 ['Achiq tunets|Spicy tuna',[6,3,2,4,1],1],
 ['Yashil boul|Green bowl',[6,4,3,5,2],2]
];
function recipe(idx){
 const [,list,s]=presets[idx];
 const pos=[[.24,-.52,.52,-.12],[.52,.1,.5,.24],[.16,.51,.56,.25],[-.51,.34,.5,-.18],[-.29,-.24,.61,.18]];
 return {rice:true,items:list.map((i,j)=>{const [x,y,size,a]=pos[j];return {i,x,y,size,a}}),sauces:s===undefined?[]:[{i:s,pts:drizzle()}],sides:[]};
}
let state=recipe(0),calories=false,theme=0,historyList=[],favorites=[],storageOk=true;
try{
 const saved=JSON.parse(localStorage.getItem('pp-build-3')||'null');
 if(saved){lang=saved.lang;theme=saved.theme;favorites=saved.favorites;calories=saved.calories;state=saved.state}
}catch{storageOk=false}
function persist(){
 try{localStorage.setItem('pp-build-3',JSON.stringify({state,calories,theme,favorites,lang}))}catch{storageOk=false}
}
function lines(b=state){
 const rows=[];
 if(b.rice)rows.push({...ingredients[7],type:'rice'});
 const add=(list,type,source)=>list.forEach((it,j)=>{
  if(it.mix){
   const parts=it.mix.map(x=>catalog[x.type][x.i]);
   const sum=key=>parts.reduce((a,x)=>a+x[key],0);
   rows.push({name:type==='sides'?'Alohida miks|Mix on the side':'Miks|Mix',details:parts.map(x=>tr(x.name)).join(', '),p:sum('p'),k:sum('k'),type,j});
  }else rows.push({...source[it.i],type,j});
 });
 add(b.items,'items',ingredients);add(b.sauces,'sauces',sauces);add(b.sides,'sides',sides);
 return rows;
}
const sum=(key,b)=>lines(b).reduce((a,x)=>a+x[key],0);
const key=b=>JSON.stringify(b);
const hasFavorite=()=>favorites.findIndex(b=>key(b)===key(state));
const createCanvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const art={},cuts=new Map(),pendingSheets=new Map();
function loadSheet(name){
 if(art[name])return Promise.resolve(art[name]);
 if(!pendingSheets.has(name)){
  const im=new Image();
  im.src=images[name];
  const result=im.decode().then(()=>art[name]=im).finally(()=>pendingSheets.delete(name));
  pendingSheets.set(name,result);
 }
 return pendingSheets.get(name)
}
function loadImages(){
 const initial=['bw','pl','bt','sd'];
 let loaded=0;
 return Promise.all(initial.map(name=>loadSheet(name).then(()=>splash.progress(++loaded/(initial.length+1)))));
}
function crop(sheet,box){
 const id=sheet+box.join('-');
 if(!cuts.has(id)){
  const [x,y,r,b]=box,cv=createCanvas(r-x,b-y),ctx=cv.getContext('2d');
  ctx.drawImage(art[sheet],-x,-y);
  const d=ctx.getImageData(0,0,cv.width,cv.height);
  for(let k=3;k<d.data.length;k+=4){
   if(d.data[k]<12)d.data[k]=0;
   else if(d.data[k]>241)d.data[k]=255;
  }
  ctx.putImageData(d,0,0);cuts.set(id,cv);
 }
 return cuts.get(id);
}
const product=(type,i)=>{const m=catalog[type][i];return m.rect?crop(m.sheet,m.rect):ketchup()};
function thumb(img,w=230){
 const cv=createCanvas(w,Math.round(w*img.height/img.width)),c=cv.getContext('2d');
 c.imageSmoothingQuality='high';c.drawImage(img,0,0,cv.width,cv.height);return cv;
}
function ketchup(){
 if(cuts.has('red'))return cuts.get('red');
 const cv=createCanvas(395,1124),c=cv.getContext('2d'),base=product('sauce',1);
 c.drawImage(base,0,0,395,1124);
 c.globalCompositeOperation='source-atop';
 const glass=c.createLinearGradient(0,0,395,0);
 ['#6f0e04','#bf180b','#e73416','#9c0b05','#650d06'].forEach((v,i)=>glass.addColorStop(i/4,v));
 c.fillStyle=glass;c.fillRect(0,305,395,819);
 c.globalCompositeOperation='screen';c.globalAlpha=.6;c.drawImage(base,0,300,base.width,base.height-300,0,305,395,819);
 c.globalAlpha=1;c.globalCompositeOperation='source-atop';c.fillStyle='#006866';
 c.beginPath();c.moveTo(0,437);c.quadraticCurveTo(199,525,395,437);c.lineTo(395,937);c.quadraticCurveTo(199,1000,0,937);c.fill();
 c.fillStyle='#ff7768';c.font='78px Lilita';c.textAlign='center';c.fillText('POKE PAL',197,611,316);
 c.fillStyle='#fff5dc';c.font='94px Lilita';c.fillText('KETCHUP',197,717,350);
 c.fillStyle='#ff5741';c.beginPath();c.ellipse(197,834,72,61,0,0,tau);c.fill();
 c.fillStyle='#c2e286';c.fill(new Path2D('M198 804l-46-19 31-3-8-32 24 24 28-27-14 35 35 6-36 11-14 23Z'));
 cuts.set('red',cv);return cv;
}
