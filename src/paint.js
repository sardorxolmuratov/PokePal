// Food coordinates are relative to the inside of the rim, in units of its radii.
// The same transform is used for hit testing, drag feedback and rendering.
const rim={x:377/756,y:342/896,rx:351/756,ry:323/896};
const relative=(x,y,rect=$('#bowl').getBoundingClientRect())=>({
 x:((x-rect.left)/rect.width-rim.x)/rim.rx,
 y:((y-rect.top)/rect.height-rim.y)/rim.ry
});
const distance=p=>Math.hypot(p.x,p.y);
function contained(p,size){
 const scale=Math.min(1,(1-size)/Math.max(.001,distance(p)));
 return {x:p.x*scale,y:p.y*scale};
}
function freeSpace(size,b=state){
 let best={x:0,y:0},score=-100;
 for(let j=0;j<=90;j++){
  const radius=Math.sqrt(j/90)*(1-size*.8),a=j*2.39996;
  const x=radius*Math.cos(a),y=radius*Math.sin(a);
  const d=b.items.reduce((s,it)=>Math.min(s,Math.hypot(it.x-x,it.y-y)-it.size),3)-radius*.22;
  if(d>score){best={x,y};score=d}
 }
 return best;
}
function drizzle(turn=0){
 const pts=[];
 for(let j=0;j<125;j++){
  const a=j/124,y=(a-.5)*1.34,x=.72*Math.sin(a*7*Math.PI-.6)*Math.sqrt(1-y*y);
  const angle=.345+turn,c=Math.cos(angle),s=Math.sin(angle);
  pts.push([x*c-y*s+.016*Math.sin(a*58),x*s+y*c+.014*Math.sin(a*77)]);
 }
 return pts;
}
const sauceCache=new WeakMap();
function blendRGB(parts){
 const inks=parts.map(p=>sauces[p.i].rgb);
 return [0,1,2].map(k=>Math.round(Math.sqrt(inks.reduce((v,r)=>v+r[k]*r[k],0)/inks.length)));
}
// Resample each curved trail into overlapping domes. Light the surface from the
// top left using the local normal so pooled ends and bends catch reflections.
function pourTexture(s){
 if(sauceCache.has(s))return sauceCache.get(s);
 const n=s.live?352:800,cv=createCanvas(n),c=cv.getContext('2d'),d=c.createImageData(n,n);
 const col=s.mix?blendRGB(s.mix):sauces[s.i].rgb,h=new Float32Array(n*n),pts=s.pts;
 if(pts.includes(null)){
  let part=[];
  for(const p of pts.concat(null)){
   if(p)part.push(p);
   else if(part.length){c.drawImage(pourTexture({...s,pts:part}),0,0);part=[]}
  }
  if(!s.live)sauceCache.set(s,cv);
  return cv;
 }
 let run=0;
 const dot=(x,y,r)=>{
  x=(x+1)*n/2;y=(y+1)*n/2;
  const lx=Math.max(1,Math.floor(x-r)),rx=Math.min(n-2,Math.ceil(x+r));
  for(let j=Math.max(1,Math.floor(y-r));j<=Math.min(n-2,y+r);j++){
   for(let i=lx;i<=rx;i++){
    const z=r*r-(j-y)**2-(i-x)**2,idx=j*n+i;
    if(z>0)h[idx]=Math.max(h[idx],Math.sqrt(z)*.68);
   }
  }
 };
 const w=n*(s.mix ? .014 : [.008,.015,.012,.014][s.i]);
 let last;
 for(let k=0;k<pts.length;k++){
  const p=pts[k],a=pts[k-1]||p,b=pts[k+1]||p;
  const x0=(a[0]+p[0])/2,y0=(a[1]+p[1])/2,x1=(p[0]+b[0])/2,y1=(p[1]+b[1])/2;
  const steps=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*n/3));
  for(let j=0;j<=steps;j++){
   const t=j/steps,u=1-t,x=u*u*x0+2*t*u*p[0]+t*t*x1,y=u*u*y0+2*t*u*p[1]+t*t*y1;
   if(last)run+=Math.hypot(last.x-x,last.y-y);
   last={x,y};
   const r=w*(.89+.17*Math.sin(10*run)+.09*Math.sin(21*run)+.06*Math.cos(50*run)+.31*Math.exp(-16*run));
   dot(x,y,r);
  }
 }
 if(last){
  dot(last.x,last.y,w*(pts.length<3?2.1:1.42));
  if(pts.length>9){
   dot(last.x+.027,last.y+.07,w*.53);
   dot(last.x-.013,last.y+.096,w*.24)
  }
 }
 const data=d.data,ds=Math.max(2,Math.round(n*.005));
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
  const idx=j*n+i,m=idx*4;
  if(!h[idx]){
   if(i>ds&&j>ds&&h[idx-ds*n-ds]){data[m]=55;data[m+1]=16;data[m+3]=91}
   continue;
  }
  const nx=(h[idx-1]-h[idx+1])*.65,ny=(h[idx-n]-h[idx+n])*.65;
  const nz=1/Math.hypot(nx,ny,1),light=(-.42*nx-.65*ny+.64)*nz;
  const v=.62+light*.51;
  const luster=((-nx*.29-ny*.4+.87)*nz);
  const spec=Math.pow(Math.max(0,luster),26)*(150+48*Math.sin(.13*i+.05*j))+17*Math.max(0,light);
  for(let k=0;k<3;k++)data[m+k]=col[k]*v+spec;
  data[m+3]=(s.i===0?218:254)*Math.min(1,h[idx]);
 }
 c.putImageData(d,0,0);if(!s.live)sauceCache.set(s,cv);
 return cv;
}
function seedRand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}
function sesame(c){
 const rand=seedRand(19335);
 for(let i=0;i<56;i++){
  const r=Math.sqrt(rand())*.9,a=rand()*tau;
  c.beginPath();c.ellipse(Math.cos(a)*r,Math.sin(a)*r,.008,.019,rand()*tau,0,tau);
  c.fillStyle=i%4===0?'#2e241b':'#fff2cb';
  c.shadowColor='#4a210690';c.shadowBlur=2;c.shadowOffsetY=2;c.fill();
 }
 c.shadowColor='transparent';
}
function drawPile(c,t,lift=0){
 const im=t.mix?mixImage(t):product('food',t.i);
 const r=t.size*(1+.18*lift),aspect=im.height/im.width;
 c.save();c.translate(t.x,t.y-lift*.35);c.rotate(t.a+lift*.21);
 c.shadowColor='rgba(60,20,0,'+(.51-.21*lift)+')';c.shadowBlur=c.canvas.width*(.012+lift*.02);
 c.shadowOffsetX=c.canvas.width*.003;c.shadowOffsetY=c.canvas.width*(.013+lift*.044);
 c.drawImage(im,-r,-r*aspect,r*2,r*2*aspect);c.restore();
}
function circle(c){c.beginPath();c.arc(0,0,1,0,tau);c.clip()}
function drawFood(c,b,{fall,progress=1,omit,live,finish=false}={}){
 c.save();circle(c);
 const t=clamp(progress,0,1);
 const lift=t<.82?1-(t/.82)**2:-Math.sin((t-.82)/.18*Math.PI)*.06;
 if(b.rice&&fall==='rice'&&t<1){
  c.save();c.globalAlpha=Math.min(1,t*2);
  const s=.24+.79*Math.sin(t*Math.PI*.56);
  c.translate(0,-.39*lift);c.scale(s,s);
  c.drawImage(product('food',7),-1.04,-1.04,2.08,2.08);c.restore();
 }
 b.items.forEach(it=>{if(it!==omit&&it!==fall)drawPile(c,it)});
 if(fall&&fall!=='rice'){
  // Above the back rim while falling, then behind the front lip on contact.
  if(lift>0){c.restore();c.save()}
  drawPile(c,fall,lift);
  if(lift>0)circle(c)
 }
 for(const s of b.sauces){
  c.drawImage(pourTexture(s),-1,-1,2,2);
 }
 if(live&&live.pts.length)c.drawImage(pourTexture({...live,live:true}),-1,-1,2,2);
 if(finish&&b.items.length)sesame(c);
 const edge=c.createRadialGradient(0,0,.78,0,0,1);
 edge.addColorStop(0,'#56250700');edge.addColorStop(.87,'#56250711');edge.addColorStop(1,'#54210640');
 c.fillStyle=edge;c.fillRect(-1,-1,2,2);
 c.restore();
}
function paintBowl(canvas,b=state,opts={}){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);
 c.save();
 const rice=b.rice&&(opts.fall!=='rice'||opts.progress>.69);
 const im=rice?crop('bw',[1110,247,1866,1144]):crop('bw',[168,245,930,1141]);
 c.drawImage(im,0,0,w,h);
 c.translate(rim.x*w,rim.y*h);c.scale(rim.rx*w,rim.ry*h);
 drawFood(c,b,opts);c.restore();return canvas;
}
function foodTop(b){
 const cv=createCanvas(1024),c=cv.getContext('2d');
 c.translate(512,512);c.scale(512,512);circle(c);
 c.fillStyle='#e1d5c2';c.fillRect(-1,-1,2,2);
 if(b.rice)c.drawImage(art.bw,1138,270,698,643,-1,-1,2,2);
 drawFood(c,b);return cv;
}
const mixes=new WeakMap(),swirls=new WeakMap();
function mixImage(t){
 if(!mixes.has(t)){
  const cv=createCanvas(480),c=cv.getContext('2d');c.translate(240,240);c.scale(234,234);mixLayers(c,t.mix,1);mixes.set(t,cv);
 }
 return mixes.get(t);
}
function mixLayers(c,parts,t){
 const food=parts.filter(p=>p.type==='food'),liquid=parts.filter(p=>p.type==='sauce');
 const rnd=seedRand(71),blend=t*t*(3-2*t);
 if(!food.length&&liquid.length){
  const rgb=blendRGB(liquid);
  const tone=f=>'rgb('+rgb.map(v=>Math.round(v*f)).join(',')+')';
  c.save();c.scale(.925,.925);circle(c);
  const gloss=c.createRadialGradient(-.25,-.36,0,0,0,1);
  gloss.addColorStop(0,tone(1.2));gloss.addColorStop(.88,tone(1));gloss.addColorStop(1,tone(.65));
  c.fillStyle=gloss;c.fillRect(-1,-1,2,2);
  c.save();c.globalAlpha=1-blend;
  liquid.forEach((p,i)=>{
   const a=i*tau/liquid.length;
   c.rotate(blend*tau/liquid.length);c.beginPath();
   for(let j=0;j<=96;j++){
    const r=j/96,b=a+blend*5*r;
    c.lineTo(Math.cos(b)*r,Math.sin(b)*r)
   }
   for(let j=96;j>=0;j--){
    const r=j/96,b=a+blend*5*r+tau/liquid.length;
    c.lineTo(Math.cos(b)*r,Math.sin(b)*r)
   }
   c.fillStyle='rgb('+sauces[p.i].rgb.join(',')+')';c.fill()
  });
  c.restore();c.strokeStyle='#ffffff77';c.lineCap='round';c.lineWidth=.022;c.beginPath();c.arc(.03,.05,.92,3.39,4.22);c.stroke();
  for(let i=0;i<12;i++){
   const a=rnd()*tau+blend*tau;c.beginPath();c.arc(Math.cos(a)*.92,Math.sin(a)*.92,.009+rnd()*.026,0,tau);
   c.lineWidth=.006;c.stroke();
  }
  c.restore();return;
 }
 const n=food.length?Math.max(16,food.length*4):0;
 for(let j=0;j<n;j++){
  const p=food[j%food.length],start=(j%food.length)*tau/food.length-1.4;
  const a=2.4*j+start*.09,r=.69*Math.sqrt((n-j)/n);
  const dx=(food.length===1?0:.47)*Math.cos(start)+(rnd()-.5)*.32;
  const dy=(food.length===1?0:.47)*Math.sin(start)+(rnd()-.5)*.32;
  const turn=blend*tau*2,xx=dx*(1-blend)+r*Math.cos(a)*blend,yy=dy*(1-blend)+r*Math.sin(a)*blend;
  c.save();c.rotate(turn);drawPile(c,{i:p.i,x:xx,y:yy,a:rnd()*tau+turn*.65,size:.3+.09*rnd()});c.restore();
 }
 liquid.forEach((p,i)=>{
  c.save();c.rotate(2*i+blend*tau);c.scale(1-.2*blend,1-.2*blend);
  if(!swirls.has(p))swirls.set(p,{i:p.i,pts:drizzle()});
  c.globalAlpha=1-.25*blend;c.drawImage(pourTexture(swirls.get(p)),-1,-1,2,2);c.restore()
 });
}
function sideImage(it){
 if(!it.mix)return product('side',it.i);
 const cv=createCanvas(430,510),c=cv.getContext('2d');paintBowl(cv,fresh());
 c.save();c.translate(214,192);c.scale(195,180);circle(c);c.drawImage(mixImage(it),-1,-1,2,2);c.restore();return cv;
}
let frame;
function stopAnimation(){
 cancelAnimationFrame(frame);
 $('#nozzle')?.remove()
}
function settle(opts={}){
 stopAnimation();
 const cv=$('#bowl');
 if(!opts.fall&&!opts.auto||reduced.matches){paintBowl(cv);return}
 const start=performance.now(),duration=opts.auto?880:675;
 let nozzle;
 if(opts.auto&&!opts.auto.mix){
  nozzle=thumb(product('sauce',opts.auto.i),150);nozzle.id='nozzle';$('#dish').append(nozzle)
 }
 function step(now){
  const progress=clamp((now-start)/duration,0,1);
  if(progress===1){nozzle?.remove();paintBowl(cv);return}
  if(opts.auto){
   const s=opts.auto;
   const live={i:s.i,mix:s.mix,pts:s.pts.slice(0,Math.max(1,Math.ceil(progress*s.pts.length)))};
   if(nozzle){
    const [x,y]=live.pts.at(-1);
    nozzle.style.left=(rim.x+rim.rx*x)*100+'%';nozzle.style.top=(rim.y+rim.ry*y)*100+'%';
    nozzle.style.opacity=Math.min(1,progress*9,(1-progress)*7);
   }
   paintBowl(cv,{...state,sauces:state.sauces.slice(0,-1)},{live});
  }else paintBowl(cv,state,{...opts,progress});
  frame=requestAnimationFrame(step);
 }
 frame=requestAnimationFrame(step);
}
