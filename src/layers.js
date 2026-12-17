// Positions use percentages of a 16:9 page. All media is embedded.
function paintArt(c,s,images){
 c.save();c.scale(c.canvas.width/1280,c.canvas.height/720);
 if(s.tint){c.fillStyle=s.tint+'66';c.fillRect(0,0,1280,720)}
 for(const a of s.layers||[]){
  const w=a.w*12.8,h=a.h*7.2;
  c.save();c.translate(a.x*12.8,a.y*7.2);c.rotate(a.angle*Math.PI/180);
  c.globalAlpha=a.opacity;c.fillStyle=a.color;
  if(a.type==='image'){
   const pic=images.get(a.data);
   if(pic)c.drawImage(pic,-w/2,-h/2,w,h);
  }else if(a.type==='text'){
   c.font='bold '+Math.min(h*.76,180)+'px Sans, sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.direction=/[ء-ي]/.test(a.text)?'rtl':'ltr';
   c.fillText(a.text,0,0,w);
  }else if(a.type==='circle'){
   c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);c.fill();
  }else if(a.type==='mesh'){
   const p=a.points.map(([x,y,z])=>[x*.82-z*.57,y*.9+.43*(x*.57+z*.82),z*.82+x*.57]);
   const faces=a.faces.map(f=>f.map(i=>p[i])),depth=f=>f.reduce((v,b)=>v+b[2],0);
   for(const [u,v,b] of faces.sort((a,b)=>depth(a)-depth(b))){
    c.beginPath();for(const [x,y,z] of [u,v,b])c.lineTo(x*w/(3.6-z*.3),-y*h/(3.6-z*.3));
    c.closePath();c.fill();c.fillStyle='rgba(0,0,0,'+Math.min(.7,Math.abs(u[2]-b[2])*.5)+')';c.fill();c.fillStyle=a.color;
    c.strokeStyle='#ffffff44';c.stroke();
   }
  }else c.fillRect(-w/2,-h/2,w,h);
  c.restore();
 }
 c.restore();
}
async function loadArt(slides,loader){
 const m=new Map();
 for(const s of slides)for(const a of s.layers||[])if(a.type==='image'&&!m.has(a.data)){
  if(loader)m.set(a.data,await loader(a.data));
  else{const pic=new Image();pic.src=a.data;await pic.decode();m.set(a.data,pic)}
 }
 return m;
}
function showArt(root,s){
 root.querySelector('.artwork')?.remove();
 if(!s.layers?.length&&!s.tint)return;
 const c=document.createElement('canvas');c.className='artwork';
 c.width=root.id==='stage'?1920:256;c.height=c.width*9/16;
 root.append(c);
 const draw=m=>paintArt(c.getContext('2d'),s,m);
 draw(new Map());
 if(s.layers?.some(a=>a.type==='image'))loadArt([s]).then(m=>{if(c.parentNode){c.width=c.width;draw(m)}}).catch(()=>{});
}
if(typeof module!=='undefined')module.exports={paintArt,loadArt};
