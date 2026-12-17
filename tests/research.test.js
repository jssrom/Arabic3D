const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Model=require('../src/model'),Story=require('../src/story');
const script=['model','canvas','crew','commands','research'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
function api(fetch){
 return vm.runInNewContext(script+';({research,mesh,Commands})',{Story,fetch,AbortSignal,URLSearchParams});
}
test('single Arabic topic, no local pack, no request during offline commands',()=>{
 const {Commands}=api(()=>assert.fail());
 const r=Commands.run('أنشئ عرضًا عن السيارات من ٦ شرائح',Model.sample(),0);
 assert.equal(r.kind,'outline');assert.equal(r.deck.name,'السيارات');
});
test('article sections, source credit, and image outage',async()=>{
 const calls=[];
 const {research}=api(async url=>{
  calls.push(url);
  if(url.includes('commons.'))throw Error('unavailable');
  return {ok:true,json:async()=>({query:{pages:[{pageid:12,title:'Topic',extract:'One '.repeat(16)+'\n== Details ==\n'+'Two '.repeat(20)}]}})};
 });
 const r=await research({name:'Topic',slides:[{},{}]},()=>{});
 assert.equal(r.count,2);assert.equal(r.pics,0);assert.equal(r.deck.slides[1].title,'Details');
 assert.match(r.deck.slides.at(-1).layers[1].text,/curid=12/);assert.equal(calls.length,3);
});
test('reject remote layers and malformed geometry, preserve valid mesh',()=>{
 const {mesh}=api();
 const m=mesh('v 0 0 0\nv 1 0 0\nv 1 1 0\nf -3 -2 -1');
 const save=a=>Model.portable({version:1,name:'A',slides:[{title:'',layers:[a]}]});
 assert.equal(JSON.parse(save(m)).slides[0].layers[0].faces.length,1);
 assert.throws(()=>save({type:'image',data:'https://example.org'}));
 assert.throws(()=>save({...m,faces:[[0,1,8]]}));
 assert.throws(()=>save({type:'circle',x:Infinity}));
});
