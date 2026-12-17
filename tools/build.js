// Build one portable editor and embed a separate standalone player runtime.
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8');
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('assets/'+name).toString('base64');
const fonts=[['Inter',400,'Inter_400Regular'],['Inter',700,'Inter_700Bold'],['Kufi',700,'NotoKufiArabic-Bold'],['Sans',400,'NotoSansArabic-Regular'],['Sans',700,'NotoSansArabic-Bold']];
const css=fonts.map(([family,weight,file])=>'@font-face{font-family:'+family+';font-weight:'+weight+';src:url('+data(file+'.woff','font/woff')+') format("woff");font-display:swap}').join('\n');
const resources={FRAME:read('src/frame.html'),VERT:read('src/scene.vert'),FRAG:read('src/scene.frag'),POSTERS:Array.from({length:8},(_,i)=>data(i+'.webp','image/webp'))};
const svg=require('./gears.js')();
resources.POSTERS.push('data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64'));
resources.FRAME=resources.FRAME.replace('<div class="shade">','<div class="mechanism" hidden>'+svg+'</div><div class="shade">');
for(const symbol of ['▥','◎','≈','▦']){
  const tile='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#132143"/><text x="28" y="64" fill="#80eaff" font-size="54">'+symbol+'</text></svg>';
  resources.POSTERS.push('data:image/svg+xml;base64,'+Buffer.from(tile).toString('base64'));
}
const pdf=['pdf.min.mjs','pdf.worker.min.mjs'].map(n=>fs.readFileSync('assets/'+n).toString('base64'));
const tokens={
  BASE:'/*\n'+read('assets/Noto-LICENSE.txt')+'\n'+read('assets/Inter-LICENSE.txt')+'\n'+read('LICENSE')+'\n*/\n'+css+'\n'+read('src/stage.css'),
  EDITOR:read('src/editor.css'),DATA:Object.entries(resources).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n'),
  RUNTIME:read('src/layers.js')+'\n'+read('src/world.js')+'\n'+read('src/cues.js')+'\n'+read('src/motion.js')+'\n'+read('src/engine.js')+'\n'+read('src/player.js'),
  APP:'/*'+read('assets/PDF-LICENSE.txt')+'*/\nconst PDFLIB='+JSON.stringify(pdf)+';const ENGINEERING='+read('examples/gear-ratio.json')+';\n'+['model','labels','story','film','record','crew','director','canvas','research','commands','app'].map(k=>read('src/'+k+'.js')).join('\n')
};
const output=read('src/editor.html').replace('<!--FRAME-->',()=>resources.FRAME).replace(/\/\*([A-Z]+)\*\//g,(_,k)=>tokens[k]);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',output);
// Exercise the same HTML export used by the editor.
const Model=require('../src/model'),Story=require('../src/story');
const parts=Object.fromEntries([...output.matchAll(/<(?:style|script) id="(\w+)">([\s\S]*?)<\/(?:style|script)>/g)].map(m=>[m[1],{textContent:m[2]}]));
const source=read('src/app.js');
require('node:vm').runInNewContext(source.slice(source.indexOf('function player()'),source.indexOf('const menu='))+';player()',{
 Model,deck:Model.validate(Story.demo()),$:k=>parts[k],FRAME:resources.FRAME,download:out=>fs.writeFileSync('dist/city.html',out)
});
