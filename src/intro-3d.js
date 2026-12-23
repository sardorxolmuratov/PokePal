// A small, self-contained WebGL scene. No model downloads or runtime libraries.
function makeKitchen(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
 if(!gl)return;
 const {sin,cos,sqrt,PI,abs,max,min,pow}=Math,tau=PI*2;
 let seed=21381;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const vs=`
 attribute vec3 p,n,q;
 attribute vec4 info;
 uniform mat4 world,part;
 uniform float unit;
 varying vec3 N,V,Q;
 varying vec4 attr;
 void main(){
   mat4 model=world*part;
   vec3 v=(model*vec4(p,1.)).xyz;
   float w=1.-v.z*.118;
   gl_Position=vec4(v.x*unit,v.y*unit-.195*w,-v.z*.16,w);
   N=mat3(model)*n; V=vec3(-v.x,-v.y,8.48-v.z); Q=q;
   attr=info;
 }`;
 const fs=`
 precision highp float;
 varying vec3 N,V,Q;
 varying vec4 attr;
 uniform sampler2D label,grain;
 float sq(float x){return x*x;}
 float soft(float b,float x){return smoothstep(b-.015,b+.015,x);}
 void main(){
   vec3 n=normalize(N),eye=normalize(V),p=Q;
   if(dot(n,eye)<0.)n=-n;
   float k=attr.z,ao=attr.w;
   vec2 uv=p.xy+p.z*vec2(.43,.71);
   vec3 noise=texture2D(grain,uv*.86).xyz-.5;
   vec3 detail=texture2D(grain,uv*.17).rgb-.5;
   vec3 color=vec3(1.,.965,.865);
   float gloss=.22,rough=.15,graininess=.04;
   if(k<.5){
     color=texture2D(label,attr.xy).rgb;
     gloss=.1;rough=.06;graininess=.026;
     ao*=.87+.13*smoothstep(.0,.4,1.-attr.y);
     ao*=1.-.24*exp(-33.*attr.y);
     ao*=1.-.13*exp(-6.*sq(attr.x*6.28-3.94));
     color+=vec3(.16,.18,.21)*exp(-22.*sq(attr.x*6.28-2.46));
   }else if(k<1.5){
     gloss=.25;rough=.03;
   }else if(k<2.5){
     // Lighter fat bands curve through the salmon, including the cut faces.
     float f=p.y+.51*p.x+.21*p.z+.165*sin(p.x*2.4+p.z*1.2)+detail.r*.035;
     float vein=abs(fract(f*1.43)-.5);
     float band=1.-smoothstep(.038,.096,vein);
     float fiber=.5+.5*sin(180.*f+noise.x*2.);
     color=mix(vec3(.98,.203,.045),vec3(1.,.56,.235),.47+.45*detail.g+.2*fiber+.1*p.y);
     color=mix(color,vec3(1.,.84,.64),band*(.82+.32*detail.b));
     gloss=.71;rough=.15;graininess=.066;
   }else if(k<3.5){
     color=mix(vec3(1.,.52,.013),vec3(1.,.88,.11),.51+detail.g*.4+p.y*.18);
     gloss=.78;rough=.23;
   }else if(k<4.5){
     color=mix(vec3(.18,.51,.028),vec3(.77,.92,.155),smoothstep(-.9,1.,p.y*.92+p.z*.38));
     color*=1.-.27*exp(-14.*sq(p.x)-48.*sq(p.y+.78));
     gloss=.78;rough=.09;
   }else if(k<5.5){
     float r=length(p.xz),a=atan(p.x,p.z);
     float swirl=r+.009*sin(a*16.)+.012*detail.x;
     float seeds=length(vec2(5.2*(abs(fract(a*1.91)-.5)-.09),4.3*(r-.36-.085*cos(3.*a))));
     color=mix(vec3(.67,.83,.31),vec3(.9,.98,.69),.5+.32*cos(swirl*11.)+.3*detail.r);
     color=mix(color,vec3(1.,.96,.7),1.-smoothstep(.37,.75,seeds));
     color=mix(color,vec3(.35,.65,.04),smoothstep(.78,.92,swirl));
     color=mix(color,vec3(.046,.31,.085)+.06*sin(a*26.)+.085*detail.y,soft(.92,swirl));
     gloss=.57;rough=.26;graininess=.075;
   }else if(k<6.5){
     color=mix(vec3(.04,.43,.035),vec3(.72,1.,.28),smoothstep(.68,1.,p.y)+.11*sin(p.x*12.));
     gloss=.66;rough=.11;
   }else if(k<7.5){
     color=vec3(1.,.965,.873);gloss=.32;ao=max(.87,ao);
   }else if(k<8.5){
     color=vec3(.09,.065,.055);gloss=.32;
   }else if(k<9.5){
     float y=attr.y;
     color=vec3(.98,.74,.45)+.06*sin(attr.x*64.+detail.x+p.y*.3);
     if(y>.56)color=vec3(.79,.105,.066);
     if(y>.92||abs(y-.62)<.012||abs(y-.69)<.008||abs(y-.85)<.01)color=vec3(1.,.81,.4);
     gloss=.36;rough=.045;
   }else if(k<10.5){
     float r=length(p.xy);
     color=mix(vec3(.99,.94,.38),vec3(.51,.79,.1),smoothstep(.47,.94,r));
     color=mix(color,vec3(.11,.43,.065),smoothstep(.93,1.,r));
     gloss=.38;rough=.14;graininess=.055;
   }else{
     float axis=p.y-.43*abs(p.x);
     color=mix(vec3(.026,.34,.031),vec3(.59,.85,.08),.26+.27*p.y+.24*sin(axis*38.)+.56*exp(-120.*abs(p.x)));
     gloss=.52;rough=.15;
   }
   n=normalize(n+rough*(noise*.52+detail*.65));
   vec3 key=normalize(vec3(-.55,.77,.54));
   vec3 back=normalize(vec3(.56,.69,-.71));
   float l=dot(n,key);
   float wrap=smoothstep(-.72,1.,l);
   float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
   float sun=max(0.,dot(n,back));
   vec3 light=mix(vec3(.52,.39,.38),vec3(1.09,1.045,1.01),wrap);
   light+=vec3(.10,.18,.175)*max(0.,n.x)+vec3(.18,.115,.07)*max(-n.y,0.);
   vec3 spec=vec3(1.,.955,.82)*pow(max(dot(normalize(key+eye),n),0.),49.);
   spec+=vec3(.59,.94,1.)*pow(max(dot(normalize(eye+back),n),0.),34.);
   spec+=vec3(.38)*pow(max(dot(normalize(eye+vec3(-.82,.35,-.27)),n),0.),68.);
   vec3 rgb=color*(light+vec3(.47,.43,.37)*sun*sun);
   rgb+=vec3(1.,.86,.62)*rim*(.15+sun*.48)+gloss*spec*.78;
   if(k>6.5&&k<7.5)rgb=mix(rgb,vec3(1.,.95,.805),.56);
   rgb+=(noise.r+detail.b*.45)*graininess;
   gl_FragColor=vec4(rgb*ao,1.);
 }`;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const uniform=name=>gl.getUniformLocation(program,name);
 const world=uniform('world'),part=uniform('part'),unit=uniform('unit');
 const tex=(name,id,size,pixels)=>{
  gl.activeTexture(gl.TEXTURE0+id);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.uniform1i(uniform(name),id);
  if(size)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 };
 const grit=new Uint8Array(128*128*4);
 for(let j=0;j<grit.length;j++)grit[j]=rand()*256;
 tex('grain',1,128,grit);
 // The print is wrapped once around the tapered paper cup.
 const paper=document.createElement('canvas');paper.width=2048;paper.height=512;
 function ink(){
  const c=paper.getContext('2d'),teal='#004f50',cream='#fff5d7';
  c.fillStyle='#ff594a';c.fillRect(0,0,2048,512);
  c.lineCap='round';c.lineJoin='round';
  function wave(y,width,col){
   c.beginPath();
   for(let x=0;x<=2048;x+=2)c.lineTo(x,y+9*sin(tau*x*18/2048)+4*cos(tau*x*10/2048));
   c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  wave(463,166,cream);
  for(let j=0;j<3;j++)wave(412+38*j,18,'#007875');
  c.save();c.translate(1024,202);c.rotate(-.064);
  c.textAlign='center';c.font='187px Lilita, sans-serif';
  for(const [col,dy] of [[teal,10],[cream,0]]){
   c.fillStyle=c.strokeStyle=col;c.lineWidth=10;
   for(const [text,x,y,w] of [['POKE',0,-14,454],['PAL',-63,132,311]]){
    c.strokeText(text,x,y+dy,w);c.fillText(text,x,y+dy,w)
   }
  }
  c.fillStyle=teal;c.fill(new Path2D('M109 80 Q158 11 203 65 L230 49 Q240 88 226 114 L201 91 Q155 145 109 80'));
  c.fillStyle=cream;c.beginPath();c.arc(142,75,8,0,tau);c.fill();
  for(let side of [-1,1]){
   c.save();c.scale(side,1);c.translate(277,-13);
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(0,(i-1)*30);c.lineTo(34+12*(i%2), (i-1)*60);
    c.strokeStyle=cream;c.lineWidth=15;c.stroke()
   }
   c.restore();
  }
  c.restore();tex('label',0,0,paper)
 }
 const unitVector=a=>{const r=sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return a.map(v=>v/r)};
 const clamp=(v,a,b)=>max(a,min(b,v));
 const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function pose(x=0,y=0,z=0,a=0,b=0,c=0,s=1){
  const A=cos(a),B=cos(b),C=cos(c),D=sin(a),E=sin(b),F=sin(c);
  return [s*C*B,s*F*B,-s*E,0,s*(C*E*D-F*A),s*(F*E*D+C*A),s*B*D,0,
   s*(C*E*A+F*D),s*(F*E*A-C*D),s*B*A,0,x,y,z,1]
 }
 function move(m,[x,y,z],w){
  return [m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w]
 }
 const base=pose(),verts=[],indices=[];
 let startIndex=0;
 const section=()=>{const s={start:startIndex*2,count:indices.length-startIndex};startIndex=indices.length;return s};
 // Each surface supplies actual local coordinates for the material and vertex normals.
 function patch(kind,cols,rows,surface,m=base,coords=null){
  const offset=verts.length/13,step=cols+1,pts=[];
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)pts.push(surface(x/cols,y/rows));
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
   const j=x+y*step,p=pts[j],u=x/cols,v=y/rows;
   const dx=minus(pts[j+Number(x<cols)],pts[j-Number(x>0)]);
   const dy=minus(pts[j+step*Number(y<rows)],pts[j-step*Number(y>0)]);
   const norm=unitVector(move(m,cross(dx,dy),0)),pos=move(m,p,1);
   const ao=m===base||kind<2||kind===9?1:clamp(.71+pos[1]*.7+norm[1]*.105-.05*abs(pos[2]),.48,1);
   verts.push(...pos,...norm,...(coords?coords(p,u,v):p),u,v,kind,ao);
   if(x&&y){const k=j+offset;indices.push(k-step-1,k-step,k,k-step-1,k,k-1)}
  }
 }
 function lathe(kind,profile,cols=72,m=base,coord=null){
  patch(kind,cols,profile.length-1,(u,v)=>{
   const [r,h]=profile[Math.round(v*(profile.length-1))],a=tau*(u-.5);
   return [r*sin(a),h,r*cos(a)]
  },m,coord)
 }
 function oval(kind,x,y,z,m,warp=0,cols=12){
  patch(kind,cols,cols/2,(u,v)=>{
   const a=tau*u,b=PI*(v-.5)*.999,dx=cos(a)*cos(b),dy=sin(b);
   return [dx*x,(dy+warp*dx*dx)*y,z*sin(a)*cos(b)*(1-.18*warp*cos(2*a))]
  },m,p=>[p[0]/x,p[1]/y,p[2]/z])
 }
 function food(k,m,fine=false){
  if(k===2||k===3){
   const bevel=k===2?.24:.3,N=fine?10:5;
   for(let axis=0;axis<3;axis++)for(const sign of [-1,1])patch(k,N,N,(u,v)=>{
    let a=[sign,u*2-1,v*2-1];a=a.slice(axis).concat(a.slice(0,axis));
    const core=a.map(x=>clamp(x,bevel-1,1-bevel)),d=unitVector(minus(a,core));
    const [x,y,z]=core.map((x,i)=>x+d[i]*bevel);
    return [x*(1+y*.046)+z*.037,y*(k===2?.94:.85)+.042*sin(z*4+x),z*(1+.044*y)+x*.038]
   },m)
  }else if(k===4)oval(k,1,.64,.59,m,.33,fine?28:12);
  else if(k===5)lathe(k,[[.001,-.185],[.96,-.185],[1,-.14],[1,.14],[.96,.185],[.001,.185]],fine?48:24,m);
  else if(k===6)lathe(k,[[.79,-.22],[.98,-.22],[1,.21],[.8,.21],[.79,-.22]],fine?30:12,m,p=>[p[0],p[1]*4.76,p[2]]);
  else if(k===10){
   const path=[[.46,-.09],[.51,-.14],[.95,-.14],[1,-.08],[1,.08],[.95,.14],[.51,.14],[.46,.09],[.46,-.09]];
   patch(k,24,8,(u,v)=>{
    const a=.36+u*(PI-.72),[r,z]=path[Math.round(v*8)];
    return [cos(a)*r,sin(a)*r,z]
   },m)
  }else if(k===11)patch(k,8,12,(u,v)=>{
   const x=(u*2-1)*pow(sin(v*PI),.72),y=v*2-1;
   return [x*.57,y,.17*abs(x)-.38*y*y+.15*x*y]
  },m);
  else oval(k,1,.48,.38,m,0,8)
 }
 lathe(0,[[1,-.025],[.822,-1.015]],100);
 lathe(1,[[.82,-.995],[.821,-1.017],[.815,-1.031],[.8,-1.036],[.79,-1.03],[.75,-1.022],[0,-1.022]]);
 lathe(1,[[1,-.035],[1.018,-.023],[1.023,0],[1.016,.02],[1,.03],[.982,.028],[.97,.013],[.956,-.14],[.001,-.14]],112);
 for(let i=0;i<2;i++){
  const m=pose(.12,-.22,-.29,-.29,0,-.46-i*.108);
  lathe(9,[[.016,0],[.025,1.06],[.030,1.53],[.033,1.78],[.034,1.99],[.034,2.04]],16,m);
  lathe(1,[[.032,2.04],[0,2.04]],16,m)
 }
 oval(7,.944,.225,.944,base,0,28);
 // Cluster the toppings by ingredient, leaving room for the rice underneath.
 for(let j=0;j<135;j++){
  const a=j*2.39996,r=.835*sqrt(j/135),x=r*sin(a),z=r*cos(a);
  const k=x<-.27?(z>-.28?2:4):x>.22?(z>0?3:4):z<-.35?5:4;
  const s=(k===4?.116:k===5?.13:.091)*(.86+rand()*.33);
  const y=.31*(1-r*r)-.043+rand()*.06;
  food(k,pose(x,y,z,rand()*1.2,rand()*3,rand()*.98,s))
 }
 for(let j=0;j<5;j++)food(10,pose(.22+.055*j,.267-j*.039,-.09+.094*j,.4,-.43,.27-j*.11,.36));
 for(let j=0;j<7;j++)food(11,pose(-.55+.186*j,.07,-.4,-.62+rand(),rand()*2-.8,.95-j*.34,.31+rand()*.117));
 for(let j=0;j<13;j++)food(6,pose((rand()-.5)*.92,.32+rand()*.078,rand()*.35,.25+rand(),0,rand(),.065));
 for(let j=0;j<42;j++){
  const x=(rand()-.5)*1.3,z=rand()*.74;
  food(j%4?7:8,pose(x,.378-.31*(x*x+z*z),z,rand(),rand()*4,rand(),.029))
 }
 for(let j=0;j<140;j++){
  const r=.79+.148*rand(),angle=(rand()-.5)*3.18;
  const h=.227*sqrt(max(0,1-r*r/.9))-.01;
  oval(j%18?7:8,.045,.022,.026,pose(r*sin(angle),h,r*cos(angle),rand(),rand()*3,rand()-.5),0,6)
 }
 const fixed=section(),flying={};
 for(let k of [2,3,4,5,6,7,8,10,11]){food(k,base,true);flying[k]=section()}
 if(verts.length/13>65535)throw Error('Loader mesh exceeds 16-bit index range');
 const bind=(type,data)=>{
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)
 };
 bind(gl.ARRAY_BUFFER,new Float32Array(verts));bind(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 for(const [name,size,off] of [['p',3,0],['n',3,3],['q',3,6],['info',4,9]]){
  const loc=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,52,off*4)
 }
 verts.length=indices.length=0;
 const render=(obj,m)=>{
  gl.uniformMatrix4fv(part,false,m);gl.drawElements(gl.TRIANGLES,obj.count,gl.UNSIGNED_SHORT,obj.start)
 };
 // Stagger the high arcs. Pieces accelerate into the bowl, settle and sink into
 // the salad. A faint rebound travels through the cup after each main impact.
 const flight=[
  [2,-.79,.16,-.29,.72],[5,-.14,.235,-.01,.5],[4,.54,.124,.21,.32],
  [3,.20,.132,.1,.86],[10,-.6,.232,.1,.19],[2,.52,.16,.29,.57],
  [4,-1.12,.122,-.12,.45],[6,.02,.087,.35,.64],[3,-.21,.105,.2,.4],
  [11,-.4,.19,-.28,.89],[5,.41,.205,.05,.04],[4,-.5,.114,.4,.98],
  [2,-.27,.15,-.14,.28],[6,-.99,.08,.02,.11],[4,.22,.11,.22,.76],
  [6,.72,.088,.32,.93],[3,-.92,.109,.25,.59]
 ];
 for(let i=0;i<43;i++)flight.push([i%6?7:8,(rand()-.5)*2.54,.014+rand()*.022,rand()*.9-.44,rand()]);
 const particles=flight.map(([k,x,s,z,delay],i)=>({k,x,s,z,delay,turn:rand()*tau,dx:(rand()-.5)*.68,duration:2.55+rand()*.84,i}));
 let alive=true,mouse=0,lean=0,scale=1,ready=false;
 const size=()=>{
  const w=canvas.clientWidth;
  const px=min(1152,Math.ceil(w*min(devicePixelRatio||1,1.75)));
  canvas.width=canvas.height=px;gl.viewport(0,0,px,px);
  scale=.46;
 };
 size();ink();
 const point=e=>{mouse=clamp(e.clientX/innerWidth*2-1,-1,1)};
 addEventListener('resize',size);addEventListener('pointermove',point,{passive:true});
 function draw(t){
  if(!alive)return;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(unit,scale);
  lean+=(mouse-lean)*.054;
  const m=pose(0,.034*sin(t*2.1),0,.32+.046*sin(t*1.32),.015+.145*sin(t*1.6)+lean*.18,.084+.045*sin(t*1.41));
  gl.uniformMatrix4fv(world,false,m);
  render(fixed,base);
  for(const {k,x,z,s,delay,turn,dx,duration,i} of particles){
   const phase=(t/duration+delay)%1;
   const v=min(1,phase/.89),drop=v*v;
   const y=1.97-1.75*drop;
   const touch=clamp((phase-.89)/.11,0,1);
   const h=y+sin(touch*PI)*.045-.34*touch*touch;
   const side=x*(1-.68*v**3)+dx*sin(PI*v)+.055*sin(t*1.2+turn);
   const r=s*min(1,phase*6.5)*(1-touch*touch*.64);
   if(r<.001)continue;
   const a=turn+v*(i%2?2.57:-2.14);
   render(flying[k],pose(side,h,z+.12*sin(a),k===5?.91+.3*sin(a):.91*a,a*.58,a,r))
  }
  if(!ready){ready=true;canvas.classList.add('painted')}
 }
 return {draw,refresh(){if(alive)ink()},destroy(){
  alive=false;removeEventListener('resize',size);removeEventListener('pointermove',point);
  gl.getExtension('WEBGL_lose_context')?.loseContext()
 }}
}

