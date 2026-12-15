const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const Model=require('../src/model'),Story=require('../src/story');
const C=vm.runInNewContext(['crew','commands'].map(x=>fs.readFileSync('src/'+x+'.js','utf8')).join('\n')+';Commands',{Model,Story});
const run=(q,d=Model.sample())=>C.run(q,d,0);
test('Arabic creation from a single command',()=>{
 const {deck,kind}=run('أنشئ عرضًا عن الطاقة الشمسية من ٦ شرائح');
 assert.equal(deck.name,'الطاقة الشمسية');assert.equal(deck.slides.length,6);assert.equal(kind,'ready');
 assert.match(deck.slides[1].body,/العاكس/);
});
test('topic remains intact and outline is marked',()=>{
 const {deck,kind}=run('صمم عرض عن السيارات في عمان من ٨ شرائح');
 assert.equal(deck.name,'السيارات في عمان');assert.equal(deck.slides.length,8);assert.equal(kind,'outline');
});
test('English commands and source notes',()=>{
 const {deck}=run('Create a presentation about my project\nGoal: Save time\nMethod: Fewer forms');
 assert.equal(deck.slides.length,3);assert.equal(deck.slides[1].body,'Save time');
 assert.equal(run('Change title of slide 2 to Hi',deck).deck.slides[1].title,'Hi');
 assert.equal(run('Set all slides to 8 seconds',deck).deck.slides[2].seconds,8);
});
test('edit without mutating the original',()=>{
 const d=run('أنشئ عرضًا عن الطاقة الشمسية من ٦ شرائح').deck;
 assert.equal(run('غيّر عنوان الشريحة الثانية إلى تخزين الطاقة',d).deck.slides[1].title,'تخزين الطاقة');
 assert.equal(run('غيّر خلفية الشريحة ٢ إلى بحر ليلي',d).deck.slides[1].scene,11);
 assert.ok(run('اختصر الشريحة الثانية',d).deck.slides[1].body.length<d.slides[1].body.length);
 assert.equal(run('أضف شريحة بعنوان أسئلة',d).deck.slides[6].title,'أسئلة');
 assert.equal(run('احذف الشريحة الأخيرة',d).deck.slides.length,5);
 assert.equal(d.slides.length,6);
});
test('unsupported commands and sizes rejected',()=>{
 for(const q of ['xyz','احذف الشريحة 99','اجعل مدة كل الشرائح ١ ثانية','أنشئ عرض عن موضوع من ١٠١ شريحة'])assert.throws(()=>run(q));
});
