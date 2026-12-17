function timeline(slides){
 let time=0,phase=0;
 const shots=slides.map((s,i)=>{
  const prev=slides[i-1],keep=s.transition==='smart'&&prev?.scene===s.scene;
  if(!keep)phase=0;
  const q={s,start:time,phase,i,prev:keep?prev:null};
  time+=s.seconds;phase+=s.seconds*s.speed;return q;
 });
 return {time,shots,at:t=>shots.find(q=>t<q.start+q.s.seconds)||shots.at(-1)};
}
function renderShot(c,plan,time,images,drawWorld){
 const {s,start,phase,i,prev}=plan.at(time),local=time-start,t=phase+local*s.speed;
 const w=c.canvas.width,h=c.canvas.height;
 c.save();c.fillStyle='#040819';c.fillRect(0,0,w,h);
 const ease=1-(1-Math.min(1,local/.95))**3;
 if(s.transition==='intro'||s.transition==='wipe'){
  c.beginPath();
  if(s.transition==='intro')c.rect(0,h*(1-ease)/2,w,h*ease);
  else c.rect(0,0,w*ease,h);
  c.clip();
 }
 if(s.scene>=9)drawWorld(c,s,t,local*s.speed,prev);
 else{
  c.save();if(s.align==='left'){c.translate(w,0);c.scale(-1,1)}
  const z=Math.max(1,s.zoom)+(s.scene<6?.04*(1-Math.cos(t*.45)):0);
  c.translate(w*.28,h*.5);c.scale(z,z);c.translate(-w*.28,-h*.5);
  c.drawImage(images[s.scene],0,0,w,h);c.restore();
 }
 if(s.tint||s.layers?.length)(typeof paintArt==='function'?paintArt:require('./layers').paintArt)(c,s,images.art||new Map());
 c.scale(w/1280,h/720);
 const center=s.align==='center',x=center?640:s.align==='right'?1190:90,width=center?1060:514;
 if(center){c.fillStyle='#0007';c.fillRect(0,0,1280,720)}
 c.textAlign=s.align;c.textBaseline='middle';
 let blocks,total;
 for(let scale=1;scale>.09;scale-=.035){
  blocks=[];total=0;
  for(const [str,size,color,bold] of [[s.label,23,'#b7d9ff',false],[s.title,66*s.size,s.color,true],[s.body,32,'#e2eafa',false]]){
   if(!str)continue;
   const px=size*scale,font=(bold?'bold ':'')+px+'px Inter, '+(bold&&s.font==='Kufi'?'Kufi, "Noto Kufi Arabic"':'Sans, "Noto Naskh Arabic"')+', sans-serif';
   c.font=font;
   const rows=[];
   for(const p of str.split('\n')){
    let line='';
    for(const word of p.split(/\s+/)){
     const a=line?line+' '+word:word;
     if(line&&c.measureText(a).width>width){rows.push(line);line=word}else line=a;
    }
    if(line)rows.push(line);
   }
   blocks.push({font,rows,color,step:px*1.63});total+=rows.length*px*1.63+16;
  }
  if(total<=570)break;
 }
 let y=(720-total)/2+(s.transition==='rise'?65*(1-ease):0);
 if(s.transition!=='cut')c.globalAlpha=ease;
 for(const b of blocks){
  c.font=b.font;c.fillStyle=b.color;
  for(const row of b.rows){c.direction=/[ء-ي]/.test(row)?'rtl':'ltr';c.fillText(row,x,y+b.step/2,width);y+=b.step}
  y+=16;
 }
 c.direction='ltr';c.textAlign='left';c.font='18px Inter, sans-serif';c.fillStyle='#bfdaee';
 c.fillText(String(i+1).padStart(2,'0')+'   /   '+String(plan.shots.length).padStart(2,'0'),46,673);
 c.fillStyle='#77dfed';c.fillRect(0,715,1280*time/plan.time,5);c.restore();
}
if(typeof module!=='undefined')module.exports={timeline,renderShot};
