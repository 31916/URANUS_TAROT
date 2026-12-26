import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

function exporter(){
 const texts=[];
 const ctx={
  measureText(text){return {width: Array.from(text).length*54};},
  fillText(text,x,y){texts.push({text,font:this.font,y});},
  createLinearGradient(){return {addColorStop(){}};},
 };
 const canvas={getContext:()=>new Proxy(ctx,{get:(o,k)=>o[k]??(()=>{})}),toBlob:callback=>callback({})};
 const article={querySelector:()=>({}),lastElementChild:{querySelector:()=>({})}};
 const source=['spreads','result-image'].map(f=>readFileSync(new URL('../docs/'+f+'.js',import.meta.url),'utf8')).join('\n');
 const make=runInNewContext(source+'\ndrawResultCanvas',{
  room:{querySelector:()=>article},document:{createElement:()=>canvas,body:{}},
  getComputedStyle:()=>({fontSize:'16px',fontFamily:'serif',fontWeight:'400'}),
  cardArtwork:()=>({naturalWidth:320,naturalHeight:545,decode:async()=>{}}),Intl
 });
 return async(mode,count,sections,wide)=>{
  texts.length=0;
  await make(Array.from({length:count},(_,id)=>({id})),sections,wide,mode);
  return {height:canvas.height,lines:[...texts]};
 };
}

test('up to three cards share the full reading, including after a timeline draw changes size',async()=>{
 const render=exporter(),sections=[['今日のひとこと',['冒頭']],['次の一歩',['本文']]];
 for(const [mode,n] of [['daily',1],['timeline',3],['timeline',4],['timeline',5],['relation',3],['fork',5],['hexagram',7],['celtic',10]]){
  const preview=await render(mode,n,sections,true);
  assert.deepEqual(preview.lines.map(line=>line.text),n<=3?sections.flat(2):sections[0].flat());
  assert.equal(preview.height,600);
 }
});

test('full readings grow with the text while body type stays the same',async()=>{
 const render=exporter();
 const single=await render('daily',1,[['見出し',['冒頭','本文']]],false);
 const cross=await render('celtic',10,[['見出し',['冒頭',...Array(10).fill('札からの言葉。'.repeat(8)),'本文']]],false);
 assert.ok(cross.height>single.height);
 for(const sample of [single,cross]){
  assert.ok(sample.lines.every(line=>line.y>=0&&line.y+60<sample.height));
  assert.equal(sample.lines.at(-1).text,'本文');
 }
 assert.equal(single.lines.at(-1).font,cross.lines.at(-1).font);
});
