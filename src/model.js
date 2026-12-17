'use strict';
// Quietly discard unrecognized keys. Reject malformed data before replacing a deck.
const Model=(()=>{
  const fields={label:45,title:90,body:260,notes:4000,speaker:42,choice:48};
  const defaults={label:'',title:'',body:'',notes:'',mood:'calm',motion:'hold',voice:'auto',seconds:9,percent:50,era:50,explode:50,jump:0,speaker:'',choice:'',weather:'clear',light:'night',camera:'orbit',scene:0,align:'right',speed:1,zoom:1,size:1,color:'#ffffff',transition:'fade',font:'Kufi'};
  function validate(data){
    if(!data || data.version!==1 || !Array.isArray(data.slides) || !data.slides.length ||
        data.slides.length>100 || typeof data.name!=='string'|| !data.name.trim() || data.name.length>64)throw Error('Deck');
    return {version:1,name:data.name,slides:data.slides.map(s=>{
      if(!s || typeof s!=='object' || typeof s.title!=='string')throw Error('Slide');
      const out={...defaults};
      for(const key in fields){
        if(s[key]===undefined)continue;
        if(typeof s[key]!=='string'||s[key].length>fields[key])throw Error(key);
        out[key]=s[key];
      }
      for(const [key,options] of Object.entries({mood:['calm','curious','tension','relief'],motion:['hold','open','close','advance','reverse'],voice:['auto','low','bright'],align:['left','center','right'],font:['Kufi','Sans'],transition:['fade','rise','cut','smart','intro','wipe'],color:['#ffffff','#dbc5ff','#ffda9e','#a3f4ec'],scene:[0,1,2,3,4,5,6,7,8,9,10,11,12],weather:['clear','rain','snow','mist'],light:['night','dawn','storm','day'],camera:['orbit','push','crane','track','still']})){
        if(s[key]!==undefined){
          if(!options.includes(s[key]))throw Error(key);
          out[key]=s[key];
        }
      }
      for(const [key,min,max] of [['percent',0,100],['era',0,100],['explode',0,100],['seconds',2,180],['jump',0,data.slides.length],['zoom',.65,1.35],['speed',0,2],['size',.55,1.35]]){
        if(s[key]!==undefined){
          if(!Number.isFinite(s[key]) || s[key]<min || s[key]>max)throw Error(key);
          out[key]=s[key];
        }
      }
      if(!Number.isInteger(out.jump))throw Error('jump');
      if(s.tint){if(!/^#[a-f0-9]{6}$/i.test(s.tint))throw Error('tint');out.tint=s.tint}
      if(s.layers){if(!Array.isArray(s.layers)||s.layers.length>32)throw Error('layers');out.layers=s.layers.map(validateLayer)}
      return out;
    })};
  }
  const sample=()=>validate({version:1,name:'Solar System',slides:[
    {scene:0,label:'Saturn',title:'زُحَل',body:'عملاق الحلقات الجليدية',notes:'ما الذي يمنح زحل حلقاته المميزة؟ تخيّلوا قطعًا من الجليد والصخور تدور حول كوكب واحد.'},
    {scene:1,label:'Mars',title:'المريخ',body:'الكوكب الأحمر',transition:'rise',notes:'تمنح أكاسيد الحديد في التربة المريخ لونه الأحمر.'},
    {scene:2,label:'Neptune',title:'نبتون',body:'رياح عاتية في أقاصي النظام الشمسي',notes:'تخيّل رحلةً إلى أبعد الكواكب الثمانية عن الشمس.'},
    {scene:3,label:'Moon',title:'القمر',body:'رفيق الأرض في الفضاء',transition:'rise',notes:'القمر تابع طبيعي للأرض. نرى سطحه بفضل ضوء الشمس المنعكس عنه.'},
    {scene:4,label:'Sun',title:'الشمس',body:'النجم الذي يضيء عالمنا',notes:'كل هذه العوالم تتلقى ضوءها من نجم واحد.'}
  ]});
  function change(slides,fn){
    const old=slides.slice();
    fn();
    for(const s of slides)if(s.jump)s.jump=slides.indexOf(old[s.jump-1])+1;
  }
  function reorder(slides,from,to){
    if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<slides.length))throw Error('Index');
    change(slides,()=>slides.splice(to,0,slides.splice(from,1)[0]));
  }
  function portable(data){
    return JSON.stringify(validate(data)).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
  }
  return {validate,sample,defaults,change,reorder,portable};
})();
if(typeof module!=='undefined')module.exports=Model;

function validateLayer(a){
 if(!a||!['image','text','rect','circle','mesh'].includes(a.type))throw Error('layer');
 const b={type:a.type,color:a.color||'#82ebde',text:String(a.text||'').slice(0,160)};
 if(!/^#[a-f0-9]{6}$/i.test(b.color))throw Error('color');
 for(const [k,min,max,d] of [['x',0,100,50],['y',0,100,50],['w',2,160,30],['h',2,160,30],['opacity',0,1,1],['angle',-180,180,0]]){
  const v=a[k]??d;if(!Number.isFinite(v)||v<min||v>max)throw Error(k);b[k]=v;
 }
 if(a.type==='image'){
  if(typeof a.data!=='string'||a.data.length>2500000||!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(a.data))throw Error('image');
  b.data=a.data;
 }
 if(a.type==='mesh'){
  for(const k of ['points','faces']){
   if(!Array.isArray(a[k])||!a[k].length||a[k].length>4000)throw Error(k);
   b[k]=a[k].map(v=>{
    if(!Array.isArray(v)||v.length!==3||!v.every(n=>k==='points'?Number.isFinite(n)&&Math.abs(n)<=1.01:Number.isInteger(n)&&n>=0&&n<b.points.length))throw Error(k);
    return v.slice();
   });
  }
 }
 return b;
}
