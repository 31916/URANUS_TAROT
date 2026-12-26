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
