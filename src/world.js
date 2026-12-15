// Perspective projection in a logical 1600 x 900 frame.
function shotPose(s,local,prev){
 const u=Math.min(1,local/Math.max(.1,s.seconds*.85*s.speed)),ease=u*u*(3-2*u);
 const a={...s};
 if(prev)for(const key of ['zoom','explode','era'])a[key]=prev[key]+(s[key]-prev[key])*Math.min(1,local/1.3);
 if(s.motion==='open'||s.motion==='close')a.explode=s.explode*(s.motion==='open'?ease:1-ease);
 if(s.motion==='advance'||s.motion==='reverse')a.era=100*(s.motion==='advance'?ease:1-ease);
 return a;
}
function world(c,s,t,local=t,prev=null){
 s=shotPose(s,local,prev);
 const {sin,cos,PI}=Math, seed=n=>Math.abs(sin(n*42.15)*13251)%1;
 const [top,horizon,accent]=({night:['#050824','#394179','#64ebff'],storm:['#090e19','#475765','#bed7e8'],dawn:['#291e54','#fd9666','#ffda93'],day:['#035080','#9adfe2','#efffff']})[s.light];
 c.save();c.scale(c.canvas.width/1600,c.canvas.height/900);
 const g=c.createLinearGradient(0,0,0,870);g.addColorStop(0,top);g.addColorStop(.56,horizon);g.addColorStop(1,'#04081b');c.fillStyle=g;c.fillRect(0,0,1600,900);
 const a=.53+(s.camera==='orbit'?.42*sin(t*.38):0), scale=s.zoom*(s.camera==='push'?1+.2*sin(t*.47):1);
 const cx=(s.align==='left'?1150:450)+(s.camera==='track'?110*sin(t*.5):0), cy=510+(s.camera==='crane'?97*sin(t*.42):0);
 function point(x,y,z){
  const d=z*cos(a)+x*sin(a), f=scale*1400/(1400+d);
  return [cx+f*(x*cos(a)-z*sin(a)),cy-f*(y+.37*d)];
 }
 function poly(p,color,edge){
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.stroke()}
 }
 function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
 if(s.scene===9||s.scene===11){
  disc(cx,348-s.era*1.8,74,accent);
  for(let j=0;j<65;j++)disc(seed(j)*1600,seed(j+80)*320,seed(j+10)*2,'#ffffff88');
 }
 if(s.scene===11){
  const wave=(i,j)=>point(i*22,24*sin(i*.37+t+j*.23)+19*cos(j*.47-t*.73),j*24);
  for(let j=27;j>=-24;j--)for(let i=34;i>=-34;i--)
   poly([wave(i,j),wave(i+1,j),wave(i+1,j-1),wave(i,j-1)],'hsl(194 80% '+(16+9*sin(t+i*.37+j*.23)+s.era*.1)+'%)',accent+'42');
 }else if(s.scene===10){
  c.translate(cx,cy-60);c.scale(scale,scale);c.rotate(-a*.6);
  for(let k=3;k>=-3;k--){
   const x=k*(21+s.explode*1.03);
   if(!k){for(let j=0;j<12;j++){const f=j*PI/6+t*.4;disc(x+76*cos(f),178*sin(f),24,accent);disc(x+76*cos(f)-4,178*sin(f)-5,15,'#6594b7')}continue}
   for(let n=14;n>=0;n-=2){
    c.beginPath();c.ellipse(x+n,0,99,223,0,0,2*PI);c.ellipse(x+n,0,65,158,0,0,2*PI);
    c.fillStyle=n?'#102637':Math.abs(k)===2?'#f29c55':accent;c.fill('evenodd');
   }
  }
  c.setTransform(c.canvas.width/1600,0,0,c.canvas.height/900,0,0);
 }else{
  const data=s.scene===12;
  for(let j=9;j>=0;j--)for(let i=9;i>=0;i--){
   const x=(i-5)*48,z=(j-5)*48, n=i+j*10;
   const lit=data?n<Math.round(s.percent):seed(n)>.4;
   const h=data?(lit?98:15):30+seed(n+7)*(150+s.era*2.3);
   const face=y=>[point(x,y,z),point(x+40,y,z),point(x+40,y,z+40),point(x,y,z+40)];
   const b=face(-100),u=face(h-100);
   poly([b[0],b[1],u[1],u[0]],lit?'#225175':'#142441',accent+'55');
   poly([b[0],b[3],u[3],u[0]],'#0a112a',accent+'44');poly(u,lit?accent:'#466081');
   if(!data&&lit)for(let y=-84;y<h-112;y+=17)poly([point(x+6,y,z),point(x+31,y,z),point(x+31,y+4,z),point(x+6,y+4,z)],accent+'98');
  }
  if(data){c.font='bold 76px Inter';c.textAlign='center';c.fillStyle=accent;c.fillText(s.percent+'%',cx,157)}
 }
 if(s.weather==='mist'){c.fillStyle='#eeeeff33';c.fillRect(0,0,1600,900)}
 if(['snow','rain'].includes(s.weather))for(let i=0;i<180;i++){
  const snow=s.weather==='snow',x=1600*seed(i)+17*sin(i+t),y=(seed(i+15)*940+t*(snow?46:470))%940;
  c.fillStyle='#ffffff85';c.fillRect(x,y,2,snow?3:18);
 }
 const shade=c.createLinearGradient(s.align==='left'?1300:300,0,s.align==='left'?350:1250,0);
 shade.addColorStop(0,'#06081a00');shade.addColorStop(1,'#040719ec');c.fillStyle=shade;c.fillRect(0,0,1600,900);c.restore();
}
if(typeof module!=='undefined')module.exports=Object.assign(world,{shotPose});
