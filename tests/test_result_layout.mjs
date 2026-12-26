import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

function exporter(){
 const texts=[],cards=[];
 let card,scale;
 const ctx={
  measureText(text){return {width:Array.from(text).length*(parseFloat(this.font?.match(/([\d.]+)px/)?.[1])||16)};},
  scale(x,y){scale={x,y};},
  translate(x,y){card={x,y,angle:0};},
  rotate(angle){card.angle+=angle;},
  drawImage(image,sx,sy,sw,sh,dx,dy,w,h){cards.push({...card,w,h});},
  fillText(text,x,y){texts.push({text,font:this.font,x,y});},
  createLinearGradient(){return {addColorStop(){}};},
 };
 const canvas={getContext:()=>new Proxy(ctx,{get:(o,k)=>o[k]??(()=>{})}),toBlob:callback=>callback({})};
 const article={querySelector:()=>({}),lastElementChild:{querySelector:()=>({})}};
 const source=['spreads','result-image'].map(f=>readFileSync(new URL('../docs/'+f+'.js',import.meta.url),'utf8')).join('\n');
 const make=runInNewContext(source+'\nmakeResultImage',{
  room:{querySelector:()=>article},document:{createElement:()=>canvas,body:{}},
  getComputedStyle:()=>({fontSize:'16px',fontFamily:'serif',fontWeight:'400'}),
  cardArtwork:()=>({naturalWidth:320,naturalHeight:545,decode:async()=>{}}),Intl
 });
 return async(mode,count,sections,wide,width=393)=>{
  texts.length=0;cards.length=0;
  await make(Array.from({length:count},(_,id)=>({id,reversed:id%2===1})),sections,wide,mode,width);
  return {height:canvas.height/scale.y,lines:[...texts],cards:[...cards]};
 };
}

test('up to three cards share the full reading, including after a timeline draw changes size',async()=>{
 const render=exporter(),sections=[['今日のひとこと',['冒頭']],['次の一歩',['本文']]];
 for(const [mode,n] of [['daily',1],['timeline',3],['timeline',4],['timeline',5],['relation',3],['fork',5],['hexagram',7],['celtic',10]]){
  const preview=await render(mode,n,sections,true);
  assert.deepEqual(preview.lines.map(line=>line.text),['総合鑑定','天王星の占い室',...(n<=3?sections.flat(2):sections[0].flat())]);
  assert.equal(preview.height,600);
 }
});

test('full readings grow with the text while body type stays the same',async()=>{
 const render=exporter();
 const single=await render('daily',1,[['見出し',['冒頭','本文']]],false);
 const cross=await render('celtic',10,[['見出し',['冒頭',...Array(10).fill('札からの言葉。'.repeat(8)),'本文']]],false);
 assert.ok(cross.height>single.height);
 for(const sample of [single,cross]){
  assert.ok(sample.lines.every(line=>line.y>=0&&line.y+16<=sample.height));
  assert.equal(sample.lines.at(-1).text,'本文');
 }
 assert.equal(single.lines.at(-1).font,cross.lines.at(-1).font);
});

test('the crossing card, staff and hexagram keep their reveal positions at every size',async()=>{
 const render=exporter(),sections=[['Title',['Reading']]];
 for(const [width,wide] of [[320,false],[720,false],[1440,false],[1200,true]]){
  for(const [mode,count] of [['hexagram',7],['celtic',10]]){
   const {cards,height}=await render(mode,count,sections,wide,width);
   for(const [i,card] of cards.entries()){
    const crossing=mode==='celtic'&&i===1;
    const w=crossing?card.h:card.w,h=crossing?card.w:card.h;
    assert.ok(card.x-w/2>=0&&card.x+w/2<=width&&card.y-h/2>=0&&card.y+h/2<height);
    assert.equal(card.angle,(crossing?Math.PI/2:0)+(i%2)*Math.PI);
   }
   if(mode==='celtic'){
    assert.equal(cards[0].x,cards[1].x);assert.equal(cards[0].y,cards[1].y);
    assert.ok(cards[4].x<cards[0].x&&cards[0].x<cards[5].x&&cards[5].x<cards[6].x);
    for(let i=7;i<10;i++){assert.equal(cards[i-1].x,cards[i].x);assert.ok(cards[i-1].y>cards[i].y);}
   }else{
    assert.equal(cards[0].x,cards[6].x);assert.equal(cards[3].x,cards[6].x);
    assert.ok(cards[0].y<cards[6].y&&cards[6].y<cards[3].y);
    assert.ok(cards[2].x<cards[6].x&&cards[6].x<cards[1].x);
    assert.equal(cards[4].y,cards[5].y);assert.equal(cards[1].y,cards[2].y);
   }
  }
 }
});

test('desktop sections below the spread reclaim the card column and keep paragraph order',async()=>{
 const render=exporter();
 const sections=[['A',['Opening']],['B',Array.from({length:22},(_,i)=>'Line '+i)],['C',['Ending']]];
 const {cards,lines}=await render('celtic',10,sections,false,1366);
 const bottom=Math.max(...cards.map(c=>c.y+c.h/2));
 const find=text=>lines.find(line=>line.text===text);
 assert.ok(find('A').y<bottom&&find('B').y>bottom);
 assert.ok(find('B').x<find('Opening').x);
 assert.equal(find('B').x,find('Line 0').x);
 assert.ok(find('Line 21').x>find('Line 0').x);
 assert.equal(find('Line 11').y,find('Line 0').y);
 assert.ok(find('C').y>find('Line 21').y);
 assert.equal(find('Ending').x,find('B').x);
});
