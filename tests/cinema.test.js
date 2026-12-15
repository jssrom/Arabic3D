const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const Model=require('../src/model'),Story=require('../src/story');
test('Arabic script and PDF references',()=>{
 const d=Model.validate(Story.draft([{text:'بحر تحت المطر',page:6},{text:'٧٢٪'}]));
 assert.equal(d.slides[0].label,'PDF · 6');assert.equal(d.slides[0].weather,'rain');
 assert.equal(d.slides[1].percent,72);
});
test('choices survive reorder and reset when deleted',()=>{
 const a=Model.validate(Story.demo()).slides;
 Model.reorder(a,3,5);assert.equal(a[1].jump,6);
 Model.change(a,()=>a.pop());assert.equal(a[1].jump,0);
});
test('bounds and enums',()=>{
 for(const props of [{camera:'fast'},{light:'bright'},{jump:7},{jump:.2},{percent:101},{seconds:0},{explode:-4}]){
  const d=Story.demo();Object.assign(d.slides[0],props);assert.throws(()=>Model.validate(d));
 }
});
test('AI brief excludes notes and read-only demo excludes editor',()=>{
 const d=Model.validate(Story.demo());d.slides[1].notes='secret cue';
 assert.ok(!Story.brief(d).includes('secret cue'));
 assert.doesNotMatch(fs.readFileSync('dist/city.html','utf8'),/PDFLIB|localStorage/);
});
