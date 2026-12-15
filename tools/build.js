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
const tokens={
  BASE:'/*\n'+read('assets/Noto-LICENSE.txt')+'\n'+read('assets/Inter-LICENSE.txt')+'\n'+read('LICENSE')+'\n*/\n'+css+'\n'+read('src/stage.css'),
  EDITOR:read('src/editor.css'),DATA:Object.entries(resources).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n'),
  RUNTIME:read('src/motion.js')+'\n'+read('src/engine.js')+'\n'+read('src/player.js'),
  APP:'const ENGINEERING='+read('examples/gear-ratio.json')+';\n'+['model','labels','app'].map(k=>read('src/'+k+'.js')).join('\n')
};
const output=read('src/editor.html').replace('<!--FRAME-->',()=>resources.FRAME).replace(/\/\*([A-Z]+)\*\//g,(_,k)=>tokens[k]);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',output);
