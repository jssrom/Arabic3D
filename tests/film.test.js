const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const Model=require('../src/model'),Story=require('../src/story'),{timeline}=require('../src/film'),{shotPose}=require('../src/world');
const crew=vm.runInNewContext(fs.readFileSync('src/crew.js','utf8')+';Crew',{Model,Story});
const demo=()=>Model.validate(Story.demo());
test('timing and phase remain continuous across same scene',()=>{
 const p=timeline(demo().slides);
 assert.equal(p.time,42);assert.equal(p.at(7).phase,7);assert.equal(p.at(14).phase,0);assert.equal(p.at(42).i,5);
});
test('time and assembly are bounded',()=>{
 const d=demo().slides;
 assert.equal(shotPose(d[3],0).explode,0);assert.equal(shotPose(d[3],7).explode,85);
 assert.equal(shotPose(d[5],7).era,100);
 assert.equal(shotPose({...d[5],motion:'reverse'},7).era,0);
});
test('Arabic cues and number consistency',()=>{
 const s=crew.interpret({title:'تفكيك المحمل في عاصفة',body:'',scene:10},0);
 assert.equal(s.mood,'tension');assert.equal(s.motion,'open');
 const d=demo();d.slides[4].percent=40;assert.match(crew.critique(d,true).join(' '),/النسبة تختلف/);
});
test('five model roles using a mock: no notes and no edits to facts',async()=>{
 const deck=demo(),roles=[];deck.slides[0].notes='secret';
 const api={availability:async()=>'available',create:async()=>({destroy(){},prompt:async p=>{
  assert.ok(!p.includes('secret'));
  return roles.length<5?'review':JSON.stringify(deck.slides.map(()=>({title:'changed',camera:'push'})));
 }})};
 const r=await crew.run(deck,k=>roles.push(k),new AbortController().signal,api);
 assert.equal(roles.length,5);assert.equal(r.deck.slides[0].title,deck.slides[0].title);
 assert.equal(r.deck.slides[0].notes,'secret');assert.equal(r.deck.slides[1].camera,'push');
 assert.throws(()=>crew.merge(deck,deck.slides.map(()=>({seconds:-1}))));
});
test('unavailable local model cannot alter the deck',async()=>{
 const deck=demo();await assert.rejects(crew.run(deck,()=>{},new AbortController().signal,null));
 assert.deepEqual(deck,demo());
});
