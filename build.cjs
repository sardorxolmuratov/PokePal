// Builds a single local file, including the original Poke Pal artwork and web fonts.
const {readFileSync,writeFileSync}=require('node:fs');
const source=file=>readFileSync(__dirname+'/'+file,'utf8');
const encode=file=>readFileSync(__dirname+'/assets/'+file).toString('base64');
const styles=source('src/style.css').replace(/FILE\(([\w.]+)\)/g,(_,name)=>encode(name));
const images=Object.fromEntries(['bw','pl','bt','sd','bxo','bxc'].map(key=>[key,'data:image/webp;base64,'+encode(key+'.webp')]));
const script=['data','paint','app','viewer'].map(name=>source('src/'+name+'.js')).join('\n');
new Function(script);
const page=source('src/page.html.in')
 .replace('/*CSS*/',()=>styles)
 .replace('/*JS*/',()=>script)
 .replace('/*IMAGES*/',()=>JSON.stringify(images))
 .replace('/*THREE*/',()=>encode('three.module.min.js'))
 .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+source('assets/three-LICENSE.txt')+'-->');
// Both HTML files can be opened directly or shared on their own.
for (const path of ['poke-builder.html', 'src/page.html']) {
  writeFileSync(__dirname+'/'+path,page);
}
console.log('poke-builder.html  '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MB');

