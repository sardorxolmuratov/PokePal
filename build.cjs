// Builds a single local file, including the original Poke Pal artwork and web fonts.
const {readFileSync,writeFileSync}=require('node:fs');
const source=file=>readFileSync(__dirname+'/'+file,'utf8');
const encode=file=>readFileSync(__dirname+'/assets/'+file).toString('base64');
const styles=source('src/style.css').replace(/FILE\(([\w.]+)\)/g,(_,name)=>encode(name));
const images=Object.fromEntries(['bw','pl','bt','sd','bxo','bxc'].map(key=>[key,'data:image/webp;base64,'+encode(key+'.webp')]));
const script=['data','paint','app','viewer'].map(name=>source('src/'+name+'.js')).join('\n');
new Function(script);
const markup=source('src/page.html.in');
const scene=source('src/intro-3d.js');
new Function(scene);
const intro=source('src/intro.html').replace('/*SCENE*/',()=>scene)
 .replace('POSTER',()=>'data:image/webp;base64,'+encode('welcome.webp'));
const template=markup.replace('<!--INTRO-->',()=>intro)
 .replace('/*CSS*/',()=>styles)
 .replace('/*JS*/',()=>script)
 .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+source('assets/three-LICENSE.txt')+'-->');
const page=template
 .replace('/*IMAGES*/',()=>JSON.stringify(images))
 .replace('/*THREE*/',()=>encode('three.module.min.js'));
const urls=Object.fromEntries(Object.keys(images).map(k=>[k,'assets/fast/'+k+'.webp']));
const preload=['bw','pl','bt','sd'].map(k=>'<link rel="preload" as="image" href="'+urls[k]+'">').join('\n');
const online=template.replace('/*IMAGES*/',()=>JSON.stringify(urls)).replace('/*THREE*/','')
 .replace('<head>',`<head><script>if(location.protocol==='file:')location.replace('./poke-builder.html')</script>`)
 .replace('<style>',preload+'\n<style>');
writeFileSync(__dirname+'/index.html',online);
// Both HTML files can be opened directly or shared on their own.
for (const path of ['poke-builder.html', 'src/page.html']) {
  writeFileSync(__dirname+'/'+path,page);
}
console.log('poke-builder.html  '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MB');

