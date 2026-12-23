// The same order supplies the WebGL model, receipt thumbnails and 2D fallback.
function flatModel(idx){
 if(idx===0)return paintBowl(createCanvas(440,522),state,{finish:true});
 // The two packaging images are only needed for receipts and the 2D viewer.
 const sheet=idx===2?'bxc':'bxo';
 if(!art[sheet]){
  const placeholder=createCanvas(990,idx===2?674:701),ctx=placeholder.getContext('2d');
  ctx.drawImage(boxArt(true),35,40,920,598);
  loadSheet(sheet).then(()=>{
   if(!placeholder.isConnected)return;
   const picture=flatModel(idx);
   ctx.clearRect(0,0,placeholder.width,placeholder.height);
   ctx.drawImage(picture,0,0,placeholder.width,placeholder.height);
  }).catch(()=>{/* Keep the locally drawn packaging if the image is unavailable. */});
  return placeholder
 }
 if(idx===2)return thumb(crop('bxc',[245,134,1903,1264]),990);
 const cv=createCanvas(1624,1150),c=cv.getContext('2d');
 const box=crop('bxo',[257,139,1881,1218]);
 c.drawImage(box,0,70);
 c.save();c.shadowColor='#00222280';c.shadowBlur=34;c.shadowOffsetY=25;
 c.drawImage(paintBowl(createCanvas(780,924),state,{finish:true}),140,30,711,843);
 const n=state.sides.length;
 state.sides.forEach((it,j)=>{
  const im=sideImage(it),h=n===1?485:n===2?317:228,w=Math.min(420,im.width*h/im.height);
  c.drawImage(im,1168-w/2+36*j,492-n*h/2+j*h,w,h);
 });
 c.restore();
 c.beginPath();c.moveTo(48,900);c.lineTo(1624,748);c.lineTo(1624,1150);c.lineTo(48,1150);c.clip();
 c.drawImage(box,0,70);return cv;
}
const viewer=$('#viewer'),orbit=$('#orbit');
let T,renderer,world,cam,assembly,load3D,view=0,yaw=0,pitch=.9,zoom=1,spin=false,spinLeft=0,renderFrame,lastTime=0,version=0,modelSize=1;
const touches=new Map();
function texture(c){
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
}
function material(col){
 return new T.MeshStandardMaterial({...(typeof col==='string'?{color:col}:{map:texture(col)}),roughness:.82,side:T.DoubleSide});
}
function model(parent,geometry,col,x=0,y=0,z=0){
 const obj=new T.Mesh(geometry,Array.isArray(col)?col.map(material):material(col));
 obj.position.set(x,y,z);parent.add(obj);return obj;
}
function block(parent,w,h,d,col,x,y,z){return model(parent,new T.BoxGeometry(w,h,d),col,x,y,z)}
function waves(c,x,y,w,amp,color,line=8){
 c.beginPath();
 for(let i=0;i<=w;i+=2)c.lineTo(x+i,y+Math.sin(i/w*tau*5)*amp);
 c.strokeStyle=color;c.lineWidth=line;c.lineCap='round';c.stroke();
}
const teal='#007579',cream='#fff4db',red='#ff6b65';
function mark(c,x,y,size,color,second=color){
 c.save();c.translate(x,y);c.scale(size,size);c.fillStyle=color;
 c.font='118px Lilita';c.textAlign='center';c.strokeStyle=color;c.lineWidth=4;c.lineJoin='round';
 c.strokeText('POKE',0,-4,334);c.fillText('POKE',0,-4,334);
 c.fillStyle=second;c.strokeStyle=second;c.strokeText('PAL',-51,95,230);c.fillText('PAL',-51,95,230);
 c.fillStyle=color;c.fill(new Path2D('M72 57 Q113 8 150 44 L173 31 Q181 55 173 79 L150 66 Q110 104 72 57'));
 c.fillStyle=second===color?red:cream;c.beginPath();c.arc(100,54,6,0,tau);c.fill();
 c.restore();
}
function wrapArt(){
 const cv=createCanvas(2048,448),c=cv.getContext('2d');
 c.fillStyle=red;c.fillRect(0,0,2048,448);
 c.fillStyle=cream;c.fillRect(0,295,2048,153);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)waves(c,i*512,314+j*36,512,7,teal,13);
 for(let j=0;j<2;j++){
  mark(c,j*1024,155,1.22,'#005d60');if(!j)mark(c,2048,155,1.22,'#005d60');
  for(let k=0;k<3;k++)waves(c,j*1024+280,100+k*45,464,10,k===1?cream:'#db3c3a',13);
 }
 return cv;
}
function boxArt(lid=false,tall=false){
 const cv=createCanvas(1200,lid?790:218),c=cv.getContext('2d');
 c.fillStyle=teal;c.fillRect(0,0,cv.width,cv.height);
 for(let j=0;j<(lid?2:1);j++){
  const y=lid?80+j*614:50;
  for(let i=0;i<4;i++)waves(c,lid?25:38+i%2*14,y+i*35,lid?1150:346,8,i%2?red:cream,11);
  if(!lid)for(let i=0;i<4;i++)waves(c,808+i%2*14,y+i*35,346,8,i%2?cream:red,11)
 }
 if(lid){
  c.save();c.translate(600,414);c.rotate(-.065);
  c.beginPath();c.roundRect(-412,-233,824,476,78);c.fillStyle=cream;c.fill();
  mark(c,0,-15,1.85,teal,red);
  c.fillStyle=teal;c.font='600 34px Fredoka';c.textAlign='center';c.fillText('BUILD YOUR BOWL',0,208);c.restore()
 }else {
  c.save();c.translate(600,107);if(tall)c.scale(1.23,.68);
  mark(c,0,0,.94,cream);c.restore()
 }
 return cv;
}
function liner(){
 const cv=createCanvas(448,896),c=cv.getContext('2d');c.fillStyle='#fff6ef';c.fillRect(0,0,448,896);
 for(let y=40;y<896;y+=86)for(let x=40;x<448;x+=99){
  c.save();c.translate(x+Math.sin(y)*12,y);c.rotate(-.3);c.fillStyle='#ff918a';
  c.fill(new Path2D('M-22 0Q-4-21 13-4L23-9V9L13 4Q-4 21-22 0'));c.restore()
 }
 return cv;
}
function lathe(parent,points,col){
 const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),96,-Math.PI);
 if(typeof col!=='string'){
  const h=points.at(-1)[1];
  for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setY(i,g.attributes.position.getY(i)/h)
 }
 return model(parent,g,col);
}
function topMesh(parent,b,y){
 const g=new T.PlaneGeometry(2,2,105,105),p=g.attributes.position,index=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),v=-p.getY(i),rad=Math.hypot(x,v);
  let h=.012;
  for(const it of b.items){
   const f=Math.hypot(x-it.x,v-it.y)/it.size;
   if(f<1)h=Math.max(h,.015+.17*(1-f*f));
  }
  p.setXYZ(i,x*.936,y+(h+.006*Math.sin(41*x)*Math.cos(37*v))*clamp((1-rad)*14,0,1),v*.936);
 }
 for(let j=0;j<g.index.count;j+=3){
  const a=g.index.getX(j),d=g.index.getX(j+1),e=g.index.getX(j+2);
  if(Math.hypot(p.getX(a),p.getZ(a))<.93)index.push(a,d,e)
 }
 g.setIndex(index);g.computeVertexNormals();
 const m=model(parent,g,foodTop(b));m.material.roughness=.95;
}
function makeBowl(b){
 const o=new T.Group(),white='#fff5e4';
 lathe(o,[[.80,0],[.81,.04],[.98,1.01],[.98,1.04]],wrapArt());
 lathe(o,[[.98,1.04],[.95,1.065],[.928,1.036],[.765,.045],[0,.045]],white);
 model(o,new T.TorusGeometry(.964,.036,12,96),white,0,1.05).rotation.x=Math.PI/2;
 model(o,new T.CylinderGeometry(.8,.79,.035,80),white,0,.012);
 if(b.rice)topMesh(o,b,1.012);
 return o;
}
function addSides(group){
 const n=state.sides.length;
 state.sides.forEach((it,j)=>{
  const s=new T.Group();group.add(s);
  const z=(j-(n-1)/2)*(n===2?1.04:.715);
  s.position.set(1.087,0,z);
  const r=[0,.54,.47,.33][n];
  if(it.mix){
   const small=makeBowl({rice:true,items:[{...it,x:0,y:0,size:1,a:0}],sauces:[],sides:[]});
   small.scale.setScalar(r);s.add(small);return;
  }
  if(it.i===1){
   const front=boxArt(false),h=.51,d=n===3?.62:.84;
   block(s,1.06,h,d,[teal,teal,'#d6a574',teal,front,teal],0,h/2,0);
   const im=crop('sd',[664,493,1424,775]);
   const mesh=model(s,new T.PlaneGeometry(1.045,d*.94),im,0,h+.008);
   mesh.rotation.x=-Math.PI/2;mesh.material.transparent=true;
  }else{
   const h=r*1.78;
   lathe(s,[[r*.78,0],[r,h]],wrapArt());
   const im=crop('sd',it.i===0?[57,400,596,662]:[1470,303,2018,704]);
   const top=model(s,new T.CylinderGeometry(.97*r,r,.04,64),[cream,im,cream],0,h);
   top.material[1].transparent=true;
   model(s,new T.TorusGeometry(r,.016,10,70),cream,0,h).rotation.x=Math.PI/2;
  }
 });
}
function makeBox(closed){
 const group=new T.Group(),front=boxArt(false,closed),width=3.56,depth=2.34,h=closed?1.23:.55;
 block(group,width,.065,depth,teal,0,-.032,0);
 for(const k of [-1,1]){
  block(group,width,h,.055,[teal,teal,teal,teal,k===1?front:teal,k===-1?front:teal],0,h/2,k*depth/2);
  block(group,.055,h,depth,teal,k*1.752,h/2,0);
 }
 if(closed){
  block(group,width+.022,.08,depth+.09,[teal,teal,boxArt(true),teal,teal,teal],0,h+.04,0);
 }else{
  block(group,.04,h,depth-.05,teal,.44,h/2,0);
  block(group,1.224,.007,2.16,[teal,teal,liner(),teal,teal,teal],1.09,.004,0);
  const b=makeBowl(state);b.position.x=-.63;group.add(b);addSides(group);
  const under=createCanvas(256),ctx=under.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,126);
  g.addColorStop(0,'#002223ef');g.addColorStop(.75,'#002223ad');g.addColorStop(1,'#00222300');
  ctx.fillStyle=g;ctx.fillRect(0,0,256,256);
  const spot=model(group,new T.PlaneGeometry(2.06,2.1),under,-.63,.009,0);
  spot.material.transparent=true;spot.rotation.x=-Math.PI/2;
 }
 return group;
}
function clearWorld(){
 if(!world)return;
 world.traverse(node=>{
  if(!node.geometry)return;
  node.geometry.dispose();
  for(const m of [node.material].flat()){m.map?.dispose();m.dispose()}
 });
 world.clear();assembly=null;
}
function setUp(){
 clearWorld();world=new T.Scene();
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,40);
 const key=new T.DirectionalLight('#fff7ed',1.78);key.position.set(-3,7,5);
 const fill=new T.DirectionalLight('#fffef7',.66);fill.position.set(4,4,-4);
 world.add(key,fill,new T.HemisphereLight('#ffffff','#ffeada',1.78));
 assembly=view===0?makeBowl(state):makeBox(view===2);
 modelSize=view===0?1.24:2.35;
 world.add(assembly);
 const sh=createCanvas(256),ctx=sh.getContext('2d'),gradient=ctx.createRadialGradient(128,128,3,128,128,126);
 gradient.addColorStop(0,'rgba(78,39,13,.47)');gradient.addColorStop(.61,'rgba(78,39,13,.20)');gradient.addColorStop(1,'rgba(78,39,13,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
 const plane=new T.Mesh(new T.PlaneGeometry(2.42*modelSize,1.75*modelSize),new T.MeshBasicMaterial({map:texture(sh),transparent:true,depthWrite:false}));
 plane.rotation.x=-Math.PI/2;plane.position.set(.07,-.078,.07);world.add(plane);
}
function resizeView(){
 if(!viewer.open||!assembly)return;
 const w=orbit.clientWidth,h=orbit.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);
 const f=modelSize/Math.min(w,h);
 cam.left=-w*f;cam.right=w*f;cam.top=h*f;cam.bottom=-h*f;drawView();
}
function drawView(){
 const z=Math.round(zoom*100)+'%';
 if($('#zoom').textContent!==z)$('#zoom').textContent=z;
 if($('#rotate').classList.contains('on')!==spin){
  $('#rotate').classList.toggle('on',spin);html($('#rotate'),icon(spin?'pause':'spin'));
  $('#rotate').setAttribute('aria-label',tr(spin?'To‘xtatish|Pause':'Aylantirish|Spin'));
 }
 if(!assembly){
  const flat=orbit.querySelector('.still');
  if(flat)flat.style.transform='scale('+zoom+') rotate('+yaw+'rad)';
  return;
 }
 const y=view===2?.73:.58;
 cam.position.set(Math.sin(yaw)*Math.cos(pitch)*9,y+Math.sin(pitch)*9,Math.cos(yaw)*Math.cos(pitch)*9);
 cam.lookAt(0,y,0);cam.zoom=zoom;cam.updateProjectionMatrix();
 renderer.render(world,cam);
}
function stopSpin(){spin=false;cancelAnimationFrame(renderFrame)}
function playSpin(){
 stopSpin();spin=true;spinLeft=tau;lastTime=performance.now();
 const tick=now=>{
  if(!viewer.open||!spin)return;
  const step=Math.min(.09,(now-lastTime)/1000,spinLeft);
  yaw+=step;spinLeft-=step;lastTime=now;
  if(spinLeft<.00001)spin=false;
  drawView();if(spin)renderFrame=requestAnimationFrame(tick)
 };
 renderFrame=requestAnimationFrame(tick);
}
async function openViewer(idx){
 const id=++version;stopSpin();view=idx;yaw=idx?-.36:0;pitch=idx===2?.74:idx===1?1.03:.93;zoom=1;touches.clear();
 if(!viewer.open)viewer.showModal();
 const names=['Idish|Bowl','To‘plam|Meal','Quti|Box'];
 $('#viewTitle').textContent=tr(names[idx])+' · 360°';
 html($('#viewChoices'),names.map((s,j)=>'<button class="'+(j===idx?'on':'')+'" data-view="'+j+'">'+tr(s)+'</button>').join(''));
 html(orbit,'<div id="loading">'+tr('Yuklanmoqda…|Loading…')+'</div>');
 try{
  const embedded=$('#three').textContent.trim();
  if(!load3D)load3D=import(embedded?'data:text/javascript;base64,'+embedded:'./assets/three.module.min.js');
  T=await load3D;
  if(id!==version||!viewer.open)return;
  if(!renderer){
   renderer=new T.WebGLRenderer({antialias:true,alpha:true});
   renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));
   renderer.domElement.addEventListener('webglcontextlost',()=>{if(viewer.open)showFlat()});
  }
  setUp();orbit.replaceChildren(renderer.domElement);resizeView();
  if(!reduced.matches)playSpin();
 }catch{if(id===version&&viewer.open)showFlat()}
}
function showFlat(){
 stopSpin();clearWorld();const cv=flatModel(view);cv.className='still';orbit.replaceChildren(cv);
 $('#viewTitle').textContent=$('#viewChoices .on').textContent+' · 2D';drawView();
}
function doZoom(delta){zoom=clamp(zoom*delta,.65,2.65);drawView()}
$('#plus').onclick=()=>doZoom(1.2);
$('#minus').onclick=()=>doZoom(1/1.2);
$('#rotate').onclick=()=>{if(spin){stopSpin();drawView()}else playSpin()};
$('#closeView').onclick=()=>viewer.close();
const viewScreen=$('#viewScreen');
$('#full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await viewScreen.requestFullscreen();
 }catch{viewer.classList.toggle('immersive')}
};
orbit.addEventListener('wheel',e=>{e.preventDefault();doZoom(Math.exp(-e.deltaY*.0015))},{passive:false});
const pinch=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)||1};
orbit.onpointerdown=e=>{
 orbit.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});stopSpin();drawView();
};
orbit.onpointermove=e=>{
 const p=touches.get(e.pointerId);if(!p)return;
 const old=touches.size===2?pinch():0;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(old)doZoom(pinch()/old);
 else{
  yaw-=(e.clientX-p.x)*.012;pitch=clamp(pitch+(e.clientY-p.y)*.009,.13,1.56);drawView()
 }
};
orbit.onlostpointercapture=orbit.onpointerup=orbit.onpointercancel=e=>touches.delete(e.pointerId);
new ResizeObserver(resizeView).observe(orbit);
viewer.onclose=()=>{
 version++;stopSpin();clearWorld();touches.clear();orbit.replaceChildren();viewer.classList.remove('immersive');
 if(document.fullscreenElement===viewScreen)document.exitFullscreen().catch(()=>{});
};
