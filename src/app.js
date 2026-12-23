const html=(el,s)=>{el.innerHTML=s;return el};
const panel=$('#panel'),body=$('#content'),held=$('#held'),bowl=$('#bowl');
let drag=null,toastTimer,mode='',tab=0;
function toast(s){
 const el=$('#message');el.textContent=tr(s);el.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800);
}
function translate(){
 document.documentElement.lang=lang?'en':'uz';document.title='Poke Pal · '+tr('Boul tuzish|Build a bowl');
 $$('[data-text]').forEach(el=>el.textContent=tr(el.dataset.text));
 $$('[data-label]').forEach(el=>{el.title=tr(el.dataset.label);el.setAttribute('aria-label',el.title)});
 $$('[data-icon]').forEach(el=>html(el,icon(el.dataset.icon)));
 html($('#language'),icon('globe')+(lang?'EN':'UZ')+icon('down'));
 html($('#title'),tr('Boul <em>tuzamiz!</em>|Build your <em>bowl!</em>'));
 html($('#tips'),icon('pointer')+tr('Masalliqni bosing yoki idishga torting|Tap an ingredient or drag it into the bowl'));
}
function price(m){
 if(!calories&&m.p===0)return tr('Bepul|Free');
 return unit(m.p,m.k)
}
function tile(type,i,mini=false){
 const m=catalog[type][i],el=document.createElement('button');
 el.className='item';el.dataset.type=type;el.dataset.id=i;
 el.setAttribute('aria-label',tr(m.name)+' '+price(m));
 el.append(thumb(product(type,i),type==='sauce'?128:212));
 el.insertAdjacentHTML('beforeend','<span class="name">'+tr(m.name)+'</span>'+(mini?'':'<span class="cost">'+price(m)+'</span>')+'<i class="add">'+icon('plus')+'</i>');
 if(!mini){
  el.addEventListener('pointerdown',e=>begin(e,type,i));
  el.onclick=e=>{if(e.detail===0)choose(type,i)};
 }
 return el;
}
function shops(){
 [['#ingredients','food',[7,0,1,2,3,4,5,6]],['#sauces','sauce',[0,1,2,3]],['#sides','side',[0,1,2]]].forEach(([id,type,ids])=>{
  $(id).replaceChildren(...ids.map(i=>tile(type,i)));
 });
}
function update(opts={}){
 const all=lines(),count=all.length;
 document.body.dataset.theme=theme;
 $$('#builder .item').forEach(el=>{
  const i=Number(el.dataset.id),type=el.dataset.type;
  const n=type==='food'&&i===7?Number(state.rice):(type==='food'?state.items:type==='side'?state.sides:state.sauces).filter(x=>x.i===i).length;
  el.classList.toggle('used',n>0);html(el.querySelector('.add'),n>1?n:icon(n?'check':'plus'));
 });
 $$('.sideCount').forEach(el=>el.textContent=state.sides.length+'/3');
 const target=$('#sideDrop');target.replaceChildren();
 state.sides.forEach((it,j)=>{
  const btn=document.createElement('button');
  btn.className='slot';btn.append(thumb(sideImage(it)));btn.insertAdjacentHTML('beforeend','<i>'+icon('x')+'</i>');
  btn.title=(it.mix?tr('Miks|Mix'):tr(sides[it.i].name))+' · '+tr('Olib tashlash|Remove');
  btn.setAttribute('aria-label',btn.title);btn.onclick=()=>remove('sides',j);
  target.append(btn);
  if(opts.side&&j===state.sides.length-1&&!reduced.matches)btn.animate([{transform:'translateY(-45%) scale(1.16)',opacity:.4},{transform:'translateY(3%) scale(.98)',offset:.8},{transform:'none'}],{duration:590,easing:'ease-in-out'});
 });
 $('#count').textContent=count;
 $('#summaryText').textContent=count+tr(' ta tanlov| selected')+'  ·  '+(calories?fmt(sum('p')):'≈'+sum('k')+' '+tr('kkal|kcal'));
 $('#total').textContent=unit(sum('p'),sum('k'));
 $('#total').classList.toggle('wide',sum('p')>=100);
 $('.foot').classList.toggle('cal',calories);
 $('#order').disabled=!state.rice||!state.items.length;
 $('#undo').disabled=!historyList.length;
 $('#reset').disabled=!count;
 $('#like').classList.toggle('on',hasFavorite()!==-1);
 $('#like').setAttribute('aria-pressed',hasFavorite()!==-1);
 $('#like').disabled=!state.items.length;
 html($('#units'),['Narx|Price','Kkal|Kcal'].map((s,i)=>'<button data-unit="'+i+'" aria-label="'+tr(s)+'" aria-pressed="'+(calories===!!i)+'" class="'+(calories===!!i?'on':'')+'">'+icon(i?'fire':'cash')+'<span>'+tr(s)+'</span></button>').join(''));
 settle(opts);persist();
}
function commit(fn,opts={}){
 historyList.push(copy(state));if(historyList.length>50)historyList.shift();
 fn();update(opts);
}
function remove(type,j){
 if(type==='rice'&&state.items.length){toast('Avval masalliqlarni olib tashlang|Remove the toppings first');return}
 commit(()=>{if(type==='rice')state.rice=false;else state[type].splice(j,1)});
}
function addSide(it){
 if(state.sides.length>=3){toast('Ko‘pi bilan 3 ta qo‘shimcha. Birini olib tashlang.|Three sides maximum. Remove one first.');return}
 commit(()=>state.sides.push(it),{side:true});
}
function addFood(it,p){
 it.size=it.size||.39;it.a=it.a??((state.items.length*1.5)%1.1-.55);
 Object.assign(it,p?contained(p,it.size):freeSpace(it.size));
 const rice=!state.rice;
 commit(()=>{state.rice=true;state.items.push(it)},{fall:it});
 if(rice)toast('Guruch asosi ham qo‘shildi|Sushi rice base included');
}
function choose(type,i,p,stroke){
 if(type==='side'){addSide({i});return}
 if(type==='food'){
  if(i===7){
   if(state.rice){toast('Idishda guruch bor|Rice is already in the bowl');return}
   commit(()=>state.rice=true,{fall:'rice'});return
  }
  addFood({i},p);return
 }
 if(!state.rice){toast('Avval idishga masalliq soling|Add food to the bowl first');return}
 const s=stroke||{i,pts:drizzle(state.sauces.length*1.29)};
 commit(()=>state.sauces.push(s),stroke?{}:{auto:s});
}
function pickExisting(e){
 if(drag||e.button!==0)return;
 const p=relative(e.clientX,e.clientY);
 if(distance(p)>1){if(distance(p)<1.7)openViewer(0);return}
 const it=state.items.slice().reverse().find(t=>Math.hypot(p.x-t.x,p.y-t.y)<=t.size*1.04);
 if(it)begin(e,'move',it.i,it);
 else openViewer(0)
}
function begin(e,type,i,it){
 if(drag||e.button!==0||!e.isPrimary)return;
 e.preventDefault();const el=e.currentTarget;
 el.setPointerCapture(e.pointerId);
 const grab=relative(e.clientX,e.clientY);
 drag={id:e.pointerId,type,i,it,el,x:e.clientX,y:e.clientY,grab,active:false,stroke:null};
}
function track(e){
 const d=drag;if(!d||e.pointerId!==d.id)return;
 if(!d.active){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
  stopAnimation();d.active=true;
  document.body.dataset.drag=d.type==='side'?'side':'food';
  held.replaceChildren(thumb(d.it?.mix?mixImage(d.it):product(d.type==='move'?'food':d.type,d.i),320));
  held.style.display='block';held.style.opacity='1';
  paintBowl(bowl,state,{omit:d.it});
 }
 const rect=bowl.getBoundingClientRect(),x=e.clientX,y=e.clientY;
 const p=relative(x,y,rect),ok=distance(p)<=1.008;
 const size=d.it?.size||.39;
 const w=d.type==='sauce'?clamp(rect.width*.16,43,85):rect.width*size*.9;
 held.style.width=w+'px';
 held.style.transform=d.type==='sauce'?'translate('+(x-w/2)+'px,'+(y-6)+'px) rotate(-143deg)':
 'translate('+(x-w/2)+'px,'+(y-w*.83)+'px) rotate(5deg)';
 if(d.type==='sauce'&&state.rice){
  if(ok){
   if(!d.stroke)d.stroke={i:d.i,pts:[]};
   const pts=d.stroke.pts,last=pts.at(-1);
   if(!last||Math.hypot(last[0]-p.x,last[1]-p.y)>.012){
    if(d.leftSurface&&pts.length)pts.push(null);
    d.leftSurface=false;pts.push([p.x,p.y]);
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>paintBowl(bowl,state,{live:d.stroke}));
   }
  }else d.leftSurface=true;
 }else if(d.type!=='side'){
  if(d.it){p.x+=d.it.x-d.grab.x;p.y+=d.it.y-d.grab.y}
  const target=contained(p,size);
  d.target=target;
  Object.assign($('#land').style,{display:ok?'block':'none',width:size*rim.rx*200+'%',height:size*rim.ry*200+'%',left:(rim.x+rim.rx*(target.x-size))*100+'%',top:(rim.y+rim.ry*(target.y-size))*100+'%'});
 }
}
function release(e,abort=false){
 if(!drag||e&&drag.id!==e.pointerId)return;
 if(!abort&&drag.active)track(e);
 const d=drag;drag=null;
 held.style.display='none';$('#land').style.display='none';delete document.body.dataset.drag;
 if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
 if(abort){settle();return}
 if(!d.active){
  if(d.it){openViewer(0);return}
  choose(d.type,d.i);return;
 }
 cancelAnimationFrame(frame);
 const p=relative(e.clientX,e.clientY),onFood=distance(p)<=1.008;
 if(d.stroke?.pts.length){choose('sauce',d.i,p,d.stroke);return}
 if(d.type==='side'){
  const rect=$('#composition').getBoundingClientRect();
  if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)choose('side',d.i);
  else toast('Qo‘shimchani idish yoniga torting|Drag a side next to the bowl');
 }else if(onFood){
  if(d.it){
   const it=d.it;
   commit(()=>{state.items.splice(state.items.indexOf(it),1);Object.assign(it,d.target);state.items.push(it)},{fall:it});
  }else choose(d.type,d.i,d.target||p)
 }else{
  settle();
  toast('Masalliqni idish ichiga qo‘ying|Drop inside the bowl');
 }
}
bowl.onpointerdown=pickExisting;
document.addEventListener('pointermove',track);
document.addEventListener('pointerup',e=>release(e));
document.addEventListener('pointercancel',e=>release(e,true));
document.addEventListener('lostpointercapture',e=>release(e,true));
window.addEventListener('blur',()=>release(null,true));
document.addEventListener('keydown',e=>{if(e.key==='Escape')release(null,true)});
$('#color').onclick=()=>{theme=(theme+1)%4;document.body.dataset.theme=theme;persist()};
$('#language').onclick=()=>{lang=1-lang;translate();shops();update()};
$('#units').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 calories=!!Number(btn.dataset.unit);shops();update();
 if(calories)toast('Kaloriya miqdori taxminiy|Calories are estimates');
};
$('#reset').onclick=()=>commit(()=>state=fresh());
$('#undo').onclick=()=>{if(historyList.length){state=historyList.pop();update()}};
$('#tabs').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 tab=+b.dataset.tab;
 $$('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));
 $$('[data-panel]').forEach(t=>t.classList.toggle('active',+t.dataset.panel===tab));
};
function buttons(pairs,cls=''){
 return pairs.map(([id,label])=>'<button class="'+cls+'" data-action="'+id+'">'+tr(label)+'</button>').join('');
}
function show(title,markup,id=''){
 mode=id;panel.dataset.mode=id;$('#panelTitle').textContent=tr(title);html(body,markup);
 if(!panel.open)panel.showModal();
 body.scrollTop=0;
}
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
$('#menu').onclick=()=>show('Menyu|Menu',buttons([['home','Boul tuzish|Build a bowl'],['presets','Tayyor boullar|Signature bowls'],['saved','Saqlanganlar|Saved bowls'],['mix','Miks|Mix'],['help','Qanday ishlaydi?|How it works']],'menuRow'));
function saveFavorite(){
 const j=hasFavorite();
 if(j<0)favorites.unshift(copy(state));else favorites.splice(j,1);
 update();
 toast(j>=0?'Saqlanganlardan olindi|Removed from saved':storageOk?'Boul saqlandi|Bowl saved':'Shu seans uchun saqlandi|Saved for this session');
}
function collection(saved){
 show(saved?'Saqlanganlar|Saved bowls':'Tayyor boullar|Signature bowls','',saved?'saved':'presets');
 const list=saved?favorites:presets.map((_,j)=>recipe(j));
 if(!list.length)body.textContent=tr('Boulni saqlash uchun yurakchani bosing.|Tap the heart to save a bowl here.');
 list.forEach((b,j)=>{
  const el=document.createElement('div');el.className='option';
  const btn=document.createElement('button');btn.append(paintBowl(createCanvas(220,261),b));
  btn.insertAdjacentHTML('beforeend','<span><b>'+(saved?tr('Boul |Bowl ')+(list.length-j):tr(presets[j][0]))+'</b><small>'+lines(b).map(x=>tr(x.name)).join(', ')+'</small>'+unit(sum('p',b),sum('k',b))+'</span>'+icon('next'));
  btn.onclick=()=>{commit(()=>state=copy(b));panel.close()};
  el.append(btn);body.append(el);
  if(saved){
   const del=document.createElement('button');del.className='round';del.setAttribute('aria-label',tr('O‘chirish|Delete'));html(del,icon('trash'));
   del.onclick=()=>{favorites.splice(j,1);collection(true);update()};el.append(del)
  }
 });
}
const actions={
 home:()=>panel.close(),close:()=>panel.close(),presets:()=>collection(false),saved:()=>collection(true),save:saveFavorite,
 mix:()=>openMix(),summary:()=>summary(false),order:()=>summary(true),checkout:()=>checkout(),
 help:()=>show('Qanday ishlaydi?|How it works','<ol>'+[
  'Tayyor namunani tahrirlang yoki “Tozalash” bilan yangidan boshlang.|Edit the sample or press Clear for an empty bowl.',
  'Masalliqni bosing yoki idishga torting. Ustidagi mahsulotlarni surib joyini almashtiring.|Tap or drag food into the bowl. Drag toppings to move them.',
  'Sousni bosing yoki shishani idish ustida yurgizing.|Tap a sauce or drag a bottle across the bowl to drizzle.',
  'Miksni alohida aralashtiring. Uni idishga yoki yoniga qo‘shing. Uchta qo‘shimcha sig‘adi.|Mix ingredients separately. Add the mix to the bowl or serve it alongside. Choose up to three sides.',
  '360° tugmasi orqali idish va qutini aylantirib ko‘ring. Sumka tugmasida tarkibni tahrirlang.|Use 360° to explore the bowl and box. Open the bag to edit the order.',
  'Color fon rangini o‘zgartiradi. Olov belgisi taxminiy kaloriyalarni ko‘rsatadi.|Color changes the background. Tap the flame for estimated calories.'
 ].map(s=>'<li>'+tr(s)+'</li>').join('')+'</ol>')
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action],[data-view]');
 if(!el||drag)return;
 if(el.dataset.action)actions[el.dataset.action]?.();
 else openViewer(+el.dataset.view);
});
async function init(){
 translate();await loadImages();shops();update();
 await document.fonts.ready;
 document.body.classList.add('ready');splash.done();
}
init().catch(err=>{console.error(err);splash.error()});

function openMix(){
 const parts=[];let cooked=false,running=false;
 show('Miks tayyorlash|Make a mix',
  '<div class="mixView"><canvas id="mixBowl" width="440" height="522"></canvas><div><p id="mixTip"></p><strong id="mixSum"></strong></div></div><div id="mixChoices"></div><div id="mixBtns"></div>','mix');
 const cv=$('#mixBowl'),c=cv.getContext('2d'),tray=$('#mixChoices'),btns=$('#mixBtns');
 const paint=t=>{
  paintBowl(cv,fresh());c.save();c.translate(219,198);c.scale(201,184);circle(c);
  mixLayers(c,parts,t);c.restore();
 };
 function repaint(){
  paint(cooked?1:0);
  let money=0,kcal=0;
  for(const p of parts){const m=catalog[p.type][p.i];money+=m.p;kcal+=m.k}
  $('#mixSum').textContent=fmt(money)+' · ≈'+kcal+' '+tr('kkal|kcal');
  $('#mixTip').textContent=tr(cooked?'Miks tayyor! Uni qayerga qo‘yamiz?|Your mix is ready. Where should it go?':'Kamida 2 ta masalliq yoki sous tanlang.|Choose at least 2 ingredients or sauces.');
  tray.querySelectorAll('button').forEach(b=>{
   const on=parts.some(p=>p.type===b.dataset.type&&p.i===+b.dataset.id);
   b.classList.toggle('used',on);b.setAttribute('aria-pressed',on);html(b.querySelector('i'),icon(on?'check':'plus'));
  });
  if(!cooked){
   html(btns,'<button class="cta" id="blend">'+icon('mix')+tr('Aralashtirish|Mix ingredients')+'</button>');
   $('#blend').disabled=parts.length<2;
   $('#blend').onclick=()=>{
    if(running)return;
    running=true;
    $('#blend').disabled=true;
    $('#blend').textContent=tr('Aralashmoqda…|Mixing…');
    const start=performance.now();
    const tick=now=>{
     if(!cv.isConnected||!panel.open)return;
     const t=reduced.matches?1:clamp((now-start)/1320,0,1);paint(t);
     if(t<1)requestAnimationFrame(tick);
     else{running=false;cooked=true;repaint()}
    };
    requestAnimationFrame(tick);
   };
  }else{
   const maxed=state.sides.length>=3;
   html(btns,'<button id="onTop" class="cta">'+tr('Boulga qo‘shish|Add to bowl')+'</button><button id="beside" class="secondary" '+(maxed?'disabled':'')+'>'+tr('Yoniga|On the side')+' '+state.sides.length+'/3</button><button data-action="close" class="plain">'+tr('Qo‘shmaslik|Discard')+'</button>');
   const portion={mix:parts.map(({type,i})=>({type,i}))};
   $('#onTop').onclick=()=>{
    panel.close();
    if(parts.every(p=>p.type==='sauce')){
     const s={...portion,pts:drizzle(state.sauces.length*1.29)};
     commit(()=>{state.rice=true;state.sauces.push(s)},{auto:s});
    }else addFood({...portion,size:.52})
   };
   $('#beside').onclick=()=>{panel.close();addSide(portion)};
  }
 }
 for(const type of ['food','sauce'])catalog[type].forEach((_,i)=>{
  const el=tile(type,i,true);
  el.onclick=()=>{
   if(running)return;
   cooked=false;const j=parts.findIndex(x=>x.type===type&&x.i===i);
   if(j>=0)parts.splice(j,1);else parts.push({type,i});repaint()
  };
  tray.append(el);
 });
 repaint();
}
let delivery=false;
const grand=()=>sum('p')+(delivery?4:0);
function summary(order){
 const rows=lines();
 show(order?'Buyurtmangiz|Your order':'Mening boulim|My bowl',
  '<div class="packStrip"></div><div id="rows"></div><div id="checkoutArea"></div>',order?'order':'summary');
 const pack=body.querySelector('.packStrip');
 for(const [i,title] of ['Idish|Bowl','To‘plam|Meal','Quti|Box'].entries()){
  const btn=document.createElement('button');btn.dataset.view=i;
  btn.append(flatModel(i));btn.insertAdjacentHTML('beforeend','<span>'+icon('spin')+tr(title)+'</span>');pack.append(btn);
 }
 if(!rows.length)$('#rows').textContent=tr('Hali mahsulot tanlamadingiz.|Your bowl is empty.');
 rows.forEach(r=>{
  const line=document.createElement('div');line.className='line';
  html(line,'<div>'+tr(r.name)+(r.details?'<small>'+r.details+'</small>':'')+'</div><span>'+price(r)+'</span>');
  if(!order&&(r.type!=='rice'||!state.items.length&&!state.sauces.length)){
   const del=document.createElement('button');del.setAttribute('aria-label',tr('Olib tashlash|Remove')+' '+tr(r.name));html(del,icon('x'));
   del.onclick=()=>{const scroll=body.scrollTop;remove(r.type,r.j);summary(false);body.scrollTop=scroll};line.append(del);
  }
  $('#rows').append(line);
 });
 html($('#checkoutArea'),(order?'<div id="delivery"><label><input type="radio" name="ship" value="pickup" '+(!delivery?'checked':'')+'>'+tr('Olib ketish|Pickup')+'</label><label><input type="radio" name="ship" value="deliver" '+(delivery?'checked':'')+'>'+tr('Yetkazish|Delivery')+' +$4</label></div>':'')+
  '<div class="bill"><span>'+tr('Jami|Total')+' · ≈'+sum('k')+tr(' kkal| kcal')+'</span><strong class="priceBig">'+fmt(order?grand():sum('p'))+'</strong></div>'+
  (order?buttons([['checkout','Davom etish|Continue']],'cta')+buttons([['summary','Tahrirlash|Edit bowl']],'plain'):buttons([['close','Boulga qaytish|Back to builder']],'secondary')));
 if(order)$('#delivery').onchange=e=>{delivery=e.target.value==='deliver';$('.priceBig').textContent=fmt(grand())};
}
function checkout(){
 show('Buyurtma tafsilotlari|Order details','<form id="demo"><p>'+tr('Bu sinov buyurtmasi. Ma’lumotlar yuborilmaydi va to‘lov olinmaydi.|This is a demo. No data is sent and no payment is taken.')+'</p>'+
  '<label>'+tr('Ism|Name')+'<input required maxlength="60" autocomplete="off" placeholder="'+tr('Ismingiz|Your name')+'"></label>'+
  '<label>'+tr('Telefon|Phone')+'<input required type="tel" minlength="5" maxlength="26" autocomplete="off" placeholder="+998"></label>'+
  '<label>'+(delivery?tr('Yetkazish manzili|Delivery address')+'<input required autocomplete="off" maxlength="140">':tr('Olib ketish joyi|Pickup spot')+'<select><option>Poke Pal · Harbour St</option><option>Poke Pal · Market Hall</option></select>')+'</label>'+
  '<div class="bill"><span>'+tr('Jami|Total')+'</span><strong class="priceBig">'+fmt(grand())+'</strong></div><button type="submit" class="cta">'+tr('Sinovni yakunlash|Finish demo')+icon('next')+'</button></form>'+buttons([['order','Ortga|Back']],'plain'));
 $('#demo').onsubmit=e=>{
  e.preventDefault();
  show('Boul tayyor!|Your bowl is ready!','<div class="complete"><p>'+tr('Sinov yakunlandi. Haqiqiy buyurtma yuborilmadi.|Demo complete. No real order was placed.')+'</p><button class="cta" id="again">'+tr('Yangi boul|Build another')+'</button></div>');
  $('.complete').prepend(flatModel(1));
  $('#again').onclick=()=>{panel.close();delivery=false;state=fresh();historyList=[];update()};
 };
}
