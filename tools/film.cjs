const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),fs=require('node:fs'),{once}=require('node:events');
const {timeline,renderShot}=require('../src/film'),Model=require('../src/model'),Story=require('../src/story'),world=require('../src/world');
async function main(){
 const [input,out='city.mp4']=process.argv.slice(2);
 const d=Model.validate(input&&input!=='--demo'?JSON.parse(fs.readFileSync(input,'utf8')):Story.demo());
 const plan=timeline(d.slides),fps=24,images=[];
 images.art=await require("../src/layers").loadArt(d.slides,loadImage);
 for(const id of new Set(d.slides.map(s=>s.scene)))if(id<9)images[id]=await loadImage(id===8?Buffer.from(require('./gears')()):__dirname+'/../assets/'+id+'.webp');
 const canvas=createCanvas(1280,720),c=canvas.getContext('2d');
 const ff=spawn('ffmpeg',['-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r',String(fps),'-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
 const done=once(ff,'close');let error;ff.stdin.on('error',e=>error=e);
 try{
  for(let n=0;n<Math.round(plan.time*fps);n++){
   if(error)throw error;
   renderShot(c,plan,n/fps,images,world);
   if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain');
  }
 }finally{ff.stdin.end()}
 if((await done)[0])throw Error('Video export failed');
}
main().catch(e=>{console.error(e);process.exitCode=1});
