const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const Model=require('../src/model.js');
const sample=Model.sample();
const deck=s=>({version:1,name:'عرض',slides:[{title:'نص',...s}]});
test('round trip preserves Arabic diacritics, order, and notes',()=>{
  assert.deepEqual(JSON.parse(Model.portable(sample)),sample);
  assert.equal(sample.slides[0].title,'زُحَل');
  assert.ok(sample.slides[0].notes.length);
});
test('untrusted text stays in the JSON string',()=>{
  const text='</script><script>alert(1)</script>&<>\nالعربية';
  const data=Model.portable(deck({body:text}));
  assert.ok(!/[<>&]/.test(data));
  assert.equal(JSON.parse(data).slides[0].body,text);
});
test('unsupported decks are rejected before import',()=>{
  for(const value of [null,{},42,{...sample,version:2},{...sample,slides:[]},{...sample,slides:Array(101).fill({title:''})}])
    assert.throws(()=>Model.validate(value));
});
test('slide bounds and enums are enforced',()=>{
  for(const item of [{speed:NaN},{title:42},{title:'x'.repeat(91)},{scene:13},{scene:'1'},{color:'url(x)'},{align:'top'},{font:'arial'},{zoom:Infinity},{transition:'run()'}])
    assert.throws(()=>Model.validate(deck(item)));
});
test('unknown fields are discarded',()=>{
  assert.equal(Model.validate(deck({html:'unsafe'})).slides[0].html,undefined);
});
test('reordering does not damage slide identity',()=>{
  const slides=Model.sample().slides, first=slides[0];
  Model.reorder(slides,0,4);assert.equal(slides[4],first);
  Model.reorder(slides,4,0);assert.deepEqual(slides,sample.slides);
  assert.throws(()=>Model.reorder(slides,-1,4));
});
test('build is self-contained and scripts parse',()=>{
  const html=fs.readFileSync('dist/index.html','utf8');
  const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,3);
  scripts.forEach(m=>new vm.Script(m[1]));
  assert.doesNotMatch(html,/<(?:script|link|img)[^>]+(?:href|src)="https?:/);
  assert.equal(html.match(/data:image\/webp/g).length,8);
});
test('standalone HTML escapes content and omits notes',()=>{
  const html=fs.readFileSync('dist/index.html','utf8');
  const parts=Object.fromEntries([...html.matchAll(/<(?:style|script) id="(\w+)">([\s\S]*?)<\/(?:style|script)>/g)].map(m=>[m[1],{textContent:m[2]}]));
  const source=fs.readFileSync('src/app.js','utf8');
  const sandbox={Model,deck:deck({notes:'DO NOT SHARE',title:'</script> مرحبا'}),$:k=>parts[k],FRAME:'',download:out=>sandbox.file=out};
  vm.runInNewContext(source.slice(source.indexOf('function player()'),source.indexOf('const menu='))+';player()',sandbox);
  assert.doesNotMatch(sandbox.file,/DO NOT SHARE/);
  assert.match(sandbox.file,/مرحبا/);
  const script=sandbox.file.match(/<script>([\s\S]*)<\/script>/)[1];
  new vm.Script(script);
  assert.doesNotMatch(script,/<\/script>/);
});
const motion=fs.readFileSync('src/motion.js','utf8');
test('engineering deck is valid and legacy decks still load',()=>{
  for(const file of ['gear-ratio','solar-system']){
    const data=Model.validate(require('../examples/'+file+'.json'));
    assert.deepEqual(data,JSON.parse(Model.portable(data)));
  }
});
test('small wheel rotates twice and in the opposite direction',()=>{
  const angles=vm.runInNewContext(motion+';gearAngles');
  for(const t of [0.01,1,2,12,17]){
    const [big,small]=angles(t);
    assert.equal(big*32+small*16,0);
  }
  assert.equal(angles(12)[0],360);
});
test('Arabic measurement runs keep digits together with Latin units',()=>{
  const parts=[];
  const write=vm.runInNewContext(motion+';writeText',{document:{createElement:()=>({})}});
  const original='سرعة 120 rpm، ونسبة 2:1';
  write({replaceChildren(){},append:s=>parts.push(s)},original);
  assert.deepEqual(parts.filter(s=>typeof s==='object').map(s=>s.textContent),['120 rpm','2:1']);
  assert.equal(parts.map(s=>s.textContent??s).join(''),original);
});
test('both gears are embedded with matching tooth counts',()=>{
  const svg=require('../tools/gears.js')();
  for(const count of [32,16])assert.ok(svg.includes('data-wheel="'+count+'"'));
  const profiles=[...svg.matchAll(/data-wheel="(\d+)"><path d="([^"]+)"/g)];
  assert.equal(profiles.length,2);
  for(const [,n,path] of profiles)assert.equal(path.split(' L').length,7*Number(n));
  assert.ok(fs.readFileSync('dist/index.html','utf8').includes(svg));
});
