import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const source=['spreads','readings','love','work','extended-readings'].map(file=>
  readFileSync(new URL('../docs/'+file+'.js',import.meta.url),'utf8')).join('\n');
const api=runInNewContext(source+'\n({themes,spreads,makeResultKey,parseResultKey,readCard,extendedPosition,extendedSummary,cardLabel})',{TextEncoder,TextDecoder});
test('all new positions and summary paragraphs have readings for every card in either orientation',()=>{
  for(const [theme,{name,modes}] of Object.entries(api.themes)){
    for(const mode of modes){
      const {roles,size}=api.spreads[mode];
      if(!roles)continue;
      for(let id=0;id<22;id++)for(const reversed of [true,false]){
        const picks=Array.from({length:size},(_,i)=>({id:(i+id)%22,reversed}));
        const labels=mode==='fork'?['地元に残る','県外へ <A&B>']:['',''];
        const reading=api.parseResultKey(api.makeResultKey(theme,picks,labels));
        assert.equal(reading.mode,mode);assert.deepEqual([...reading.labels],labels);
        const cards=picks.map(p=>api.readCard(p,name));
        cards.forEach((_,i)=>assert.ok(api.extendedPosition(cards,i,mode,theme,labels).length>7));
        const text=api.extendedSummary(cards,mode,theme,labels).flat(2).join('\n');
        for(const card of cards)assert.ok(text.includes(api.cardLabel(card)));
        for(const label of labels)assert.ok(text.includes(label));
        assert.doesNotMatch(text,/undefined|null|\[object/);
      }
    }
  }
});
test('restoration distinguishes the five-card choice from the extended timeline',()=>{
  const tokens='.1u.2r.3r.4u.5r';
  assert.equal(api.parseResultKey('path'+tokens).mode,'fork');
  assert.equal(api.parseResultKey('work'+tokens).mode,'timeline');
  for(const bad of ['path'+tokens+'~c0~','work'+tokens+'~41~42','social.1u.2u.1r','daily.25r','path.1r','daily.1r~41~42','path'+tokens+'~0a~'])assert.equal(api.parseResultKey(bad),null);
});
