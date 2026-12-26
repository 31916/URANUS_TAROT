import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=['spreads','english'].map(file=>readFileSync(new URL('../docs/'+file+'.js',import.meta.url),'utf8')).join('\n');
const api=runInNewContext(source+'\n({themes,spreads,englishSummary,englishPosition,readCard,cardLabel,roleTitle})',{document:{documentElement:{lang:'en'}}});
test('English readings cover every theme, position and orientation, including optional draws',()=>{
 for(const [theme,{modes}] of Object.entries(api.themes))for(const mode of modes){
  const sizes=mode==='timeline'?[3,4,5]:[api.spreads[mode].size];
  for(const size of sizes)for(let id=0;id<22;id++)for(const reversed of [true,false]){
   const cards=Array.from({length:size},(_,i)=>api.readCard({id:(id+i)%22,reversed}));
   const labels=['Stay here','Move away'];
   const reading=api.englishSummary(cards,mode,theme,labels).flat(2).join('\n');
   assert.doesNotMatch(reading,/undefined|null|[ぁ-んァ-ヶ一-龠]/u);
   for(const [i,card] of cards.entries()){
    assert.ok(reading.includes(api.cardLabel(card)));
    assert.ok(api.englishPosition(cards,i,mode,theme,labels).length>15);
    assert.ok(api.roleTitle(mode,i,labels));
   }
   if(mode==='fork')for(const label of labels)assert.ok(reading.includes(label));
  }
 }
});

test('long readings interpret each face in its actual theme and position',()=>{
 const picks=[16,18,6,9,10,8,14,4,3,21].map((id,i)=>({id,reversed:i%2===1}));
 const prose=(picks,mode,theme)=>{
  const cards=picks.map(api.readCard);
  let text=api.englishSummary(cards,mode,theme,[]).flat(2).join('\n');
  for(const card of cards)text=text.replaceAll(api.cardLabel(card),'[card]');
  return text;
 };
 for(const [mode,theme,n] of [['celtic','work',10],['hexagram','love',7]]){
  const draw=picks.slice(0,n);
  const original=prose(draw,mode,theme);
  for(let i=0;i<n;i++){
   assert.notEqual(prose(draw.map((card,j)=>i===j?{...card,reversed:!card.reversed}:card),mode,theme),original);
   const j=(i+1)%n,swapped=draw.slice();
   [swapped[i],swapped[j]]=[swapped[j],swapped[i]];
   assert.notEqual(prose(swapped,mode,theme),original);
   const revealed=draw.slice(0,i+1).map(api.readCard);
   assert.equal(api.englishPosition(revealed,i,mode,theme,[]),api.englishPosition(draw.map(api.readCard),i,mode,theme,[]));
  }
 }
 assert.equal(new Set(['work','love','social','path'].map(theme=>prose(picks,'celtic',theme))).size,4);
});
