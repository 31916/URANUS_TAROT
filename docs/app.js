'use strict';
const room=document.querySelector('#room');
const homeContent=Array.from(room.children);
const navigation=document.querySelector('.reading-nav');
const sources=document.currentScript.dataset;
const bottomBar=document.querySelector('.bottom-bar');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const previousSteps=[];
const scripts=new Map();
const cardArt=new Map();
let pageMotion=new AbortController();
let theme, mode, topic, count, deck, picks, current, choiceLabels;

function loadScript(src){
 if(!scripts.has(src)){
  const request=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=src;
   script.onload=resolve;
   script.onerror=()=>{
    script.remove();scripts.delete(src);
    reject(new Error(local('鑑定文を読み込めませんでした。もう一度お試しください。','Could not load the reading. Please try again.')));
   };
   document.head.append(script);
  });
  scripts.set(src,request);
 }
 return scripts.get(src);
}
function loadReadings(selectedTheme=theme,selectedMode=mode){
 if(english)return Promise.resolve();
 const files=[sources.readings];
 if(selectedTheme==='love'||selectedTheme==='work')files.push(sources[selectedTheme]);
 if(spreads[selectedMode].roles)files.push(sources.extended);
 return Promise.all(files.map(loadScript));
}

// Keep each completed step with its controls, including the active slot and any
// unconfirmed extra card. Animated screens can rebuild from the saved draw.
function rememberStep(restore){
 const content=restore?null:Array.from(room.children);
 const actions=restore?null:bottomBar.querySelector('.reading-actions');
 previousSteps.push({content,actions,restore,theme,mode,choiceLabels,topic,count,deck,picks:picks.slice(),current});
 navigation.hidden=false;
}
function leavePage(){
 bottomBar.querySelector('.reading-actions')?.remove();
 pageMotion.abort();
 pageMotion=new AbortController();
}
function previousStep(){
 const step=previousSteps.pop();
 if(!step)return;
 setResultAddress(null);
 ({theme,mode,choiceLabels,topic,count,deck,picks,current}=step);
 navigation.hidden=previousSteps.length===0;
 if(step.restore){
  step.restore();
 }else{
  leavePage();
  room.replaceChildren(...step.content);
  if(step.actions)bottomBar.prepend(step.actions);
  room.querySelector('h1').focus();
  if(room.firstElementChild===homeContent[0])spotlightHome();
 }
}
async function finishMotion(animations){
 const signal=pageMotion.signal;
 const cancel=()=>animations.forEach(animation=>animation.cancel());
 signal.addEventListener('abort',cancel,{once:true});
 try{
  await Promise.all(animations.map(animation=>animation.finished));
  return !signal.aborted;
 }catch(error){
  if(!signal.aborted)throw error;
  return false;
 }finally{
  signal.removeEventListener('abort',cancel);
 }
}
function button(label,action,cls=''){
 const b=document.createElement('button'); b.textContent=label; b.className=cls; b.onclick=action; return b;
}
function deckButton(index,select){
 const card=button('',select,'back');
 card.setAttribute('aria-label',local((index+1)+'番の札','Card '+(index+1)));
 return card;
}
function readingActions(next,label=local('次の札を開く','Reveal next card'),actionClass='next-action'){
 const row=document.createElement('fieldset');
 row.className='reading-actions';
 row.setAttribute('aria-label',local('鑑定の操作','Reading controls'));
 row.append(button(label,next,actionClass));
 bottomBar.prepend(row);
 return row;
}
function selectionControls(render,commit){
 const transfers=cardTransfers(render);
 const actions=readingActions(finish);
 const controls={actions,transfers,busy:false};
 actions.disabled=true;
 room.querySelector('.hint').append(rotationGuide());
 async function finish(){
  if(actions.disabled)return;
  const scene=pageMotion.signal;
  controls.busy=true;render();
  try{
   await Promise.all([transfers.finished(),loadReadings()]);
  }catch(error){
   if(!scene.aborted)room.querySelector('.hint').firstChild.textContent=error.message;
   return;
  }finally{
   controls.busy=false;
   if(!scene.aborted)render();
  }
  if(scene.aborted)return;
  rememberStep();
  if(commit)commit();
  reveal();
 }
 return controls;
}
function rotationGuide(){
 const guide=document.createElement('span');
 guide.className='gesture-guide';
 guide.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8 8 0 0 1 13-4l3 2m0-5v5h-5M20 14a8 8 0 0 1-13 4l-3-2m0 5v-5h5"/></svg><span>'+local('1回タップで上下反転','Tap once to rotate')+'</span>';
 return guide;
}
function wrapUnit(text){
 const span=document.createElement('span');span.className='wrap-unit';span.textContent=text;return span;
}
// Prefer commas in short instructions. Long paragraphs need the full line measure.
function markPhrases(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.data.includes('、')&&node.parentElement.childNodes.length===1)nodes.push(node);
 }
 for(const node of nodes){
  if(/[。！？]./u.test(node.data))continue;
  const parts=node.data.match(/[^、]*、|[^、]+$/gu);
  if(parts.length>1&&parts[0].length<=4)parts.splice(0,2,parts[0]+parts[1]);
  if(parts.length>1&&parts.every(part=>part.length>=5&&part.length<=20)){
   node.replaceWith(...parts.map(wrapUnit));
  }
 }
}
function screen(title,hint=''){
 leavePage();
 room.innerHTML='<h1 tabindex="-1"></h1><p class="hint"></p><div class="stage"></div>';
 const heading=room.querySelector('h1');
 heading.textContent=title;
 const description=room.querySelector('.hint');
 description.textContent=hint;markPhrases(description);
 heading.focus();
 return room.querySelector('.stage');
}
function setupIntroduction(){
 const trigger=document.querySelector('.about-trigger');
 const dialog=document.getElementById('about-tarot');
 let timer;
 trigger.onclick=()=>{
  clearTimeout(timer);
  trigger.classList.remove('spotlit');
  dialog.showModal();
 };
 function spotlightFirstVisit(){
  if(document.hidden)return;
  document.removeEventListener('visibilitychange',spotlightFirstVisit);
  try{
   const key='uranus-tarot.reading-intro-seen';
   if(localStorage.getItem(key))return;
   localStorage.setItem(key,'1');
  }catch{
   // The introduction still works when browser storage is unavailable.
  }
  trigger.classList.add('spotlit');
  timer=setTimeout(()=>trigger.classList.remove('spotlit'),3000);
 }
 return ()=>{
  if(document.hidden)document.addEventListener('visibilitychange',spotlightFirstVisit,{signal:pageMotion.signal});
  else spotlightFirstVisit();
  pageMotion.signal.addEventListener('abort',()=>{clearTimeout(timer);trigger.classList.remove('spotlit');},{once:true});
 };
}
function start(){
 const returning=room.firstElementChild!==homeContent[0];
 setResultAddress(null);
 document.documentElement.classList.remove('opening-result');
 cardArt.clear();
 previousSteps.length=0;
 navigation.hidden=true;
 topic=null;theme=null;mode=null;choiceLabels=['','']; deck=[]; picks=[]; count=3; current=0;
 leavePage();
 if(returning)room.replaceChildren(...homeContent);
 room.querySelector('.tarot-guide').open=false;
 if(!location.hash)room.querySelector('h1').focus();
 if(returning)spotlightHome();
}
function beginSpread(selected){
 mode=selected;count=spreads[mode].size;
 if(mode!=='fork'){shuffle();return;}
 const stage=screen(local('比べたい二つの道','Which paths are you considering?'),local('名前は任意。空欄のままでも占える。','You can name both choices or leave them blank.'));
 const form=document.createElement('form');form.className='choice-names';
 const inputs=[local('選択肢A','Choice A'),local('選択肢B','Choice B')].map((label,i)=>{
  const field=document.createElement('label');field.textContent=label;
  const input=document.createElement('input');input.maxLength=30;input.value=choiceLabels[i];
  input.placeholder=i?local('例：県外に出る','For example, move away'):local('例：地元に残る','For example, stay here');
  field.append(input);form.append(field);return input;
 });
 const hint=document.createElement('small');hint.textContent=local('入力した名前は鑑定結果と共有画像・リンクにも含まれます。','These names will appear in your reading, shared image and link.');
 const submit=document.createElement('button');submit.textContent=local('札を混ぜる','Shuffle the deck');form.append(hint,submit);
 form.onsubmit=e=>{e.preventDefault();rememberStep();choiceLabels=inputs.map(input=>input.value.trim());shuffle();};
 stage.append(form);
}
function spread(){
 const s=screen(local(topic+'の占い方','Choose a spread for '+topic.toLowerCase()));
 s.classList.add('spread-options');
 for(const id of themes[theme].modes){
  const {name,title,detail,points}=spreads[id];
  const b=button('',()=>{rememberStep();beginSpread(id);});
  const lines={timeline:'M40 50H120',hexagram:'M80 14 119 71H41ZM80 90 41 33H119Z',fork:'M30 21 54 52 80 82 106 52 130 21',relation:'M32 62 80 30 128 62',celtic:'M28 52H99M62 17V88M140 13V88'};
  const cards=points.map(([x,y],i)=>'<g transform="translate('+x+' '+y+') rotate('+(id==='celtic'&&i===1?90:0)+')"><rect x="-8" y="-12" width="16" height="24" rx="2"/><path d="M0-5 3 0 0 5-3 0Z"/></g>').join('');
  const countLabel=['celtic','fork'].includes(id)?local('・'+spreads[id].size+'枚',' · '+spreads[id].size+' cards'):'';
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 160 105"><path class="layout-line" d="'+lines[id]+'"/>'+cards+'</svg><span class="spread-name">'+name+countLabel+'</span><strong></strong><span class="spread-detail"></span>';
  b.querySelector('strong').textContent=id==='timeline'&&theme==='love'?local('恋の流れを知りたい','Where is this relationship heading?'):title;
  b.lastChild.textContent=detail;markPhrases(b.lastChild);
  b.setAttribute('aria-label',name);b.lastChild.id='spread-detail-'+id;
  b.setAttribute('aria-describedby',b.lastChild.id);s.append(b);
 }
}
function shuffle(savedPoses,initialAngle=0){
 const s=screen(local('札を時計回りに混ぜる','Shuffle clockwise'),local('心に問いを浮かべながら、札を時計回りに混ぜてみて。','Think of your question as you move the cards clockwise.'));
 s.innerHTML='<div class="dial" tabindex="0" role="group" aria-label="'+local('カードのシャッフル','Shuffle the cards')+'" aria-description="'+local('右矢印キーでも混ぜられます','You can also shuffle with the right arrow key.')+'"><div class="orbit"></div></div>';
 const dial=s.firstChild, orbit=dial.firstChild;
 const cards=Array.from({length:22},()=>orbit.appendChild(document.createElement('i')));
 // Positions are fractions of the cloth; angles are degrees. Uneven overlaps
 // leave both exposed corners and small groups of sheets to push together.
 const layout=[
  [-.32,-.15,-24],[-.09,-.27,13],[.16,-.21,-16],[.32,.06,40],
  [-.24,.22,17],[.02,.19,-22],[.22,.23,9],[-.29,-.04,-12],
  [.015,-.14,38],[-.10,.08,-7],[.30,-.16,17],[-.02,.26,10],
  [-.23,-.22,-39],[.22,-.08,-26],[-.13,.26,22],[.08,.05,14],
  [-.02,-.06,-14],[.29,.18,22],[-.33,.13,-26],[-.13,-.12,24],
  [.11,.23,-19],[.10,-.12,-8]
 ];
 const poses=savedPoses??layout.map(([x,y,restAngle])=>({x,y,restAngle,tilt:0}));
 const reduced=motionPreference.matches;
 let finished=false,keyAngle=initialAngle;
 const previous=new Map();
 const dirty=new Set();
 const contact=new Set();
 let frame=0,releaseTimer=0;
 function draw(i){
  const pose=poses[i],angle=pose.restAngle+pose.tilt;
  cards[i].style.transform='translate(-50%,-50%) translate3d('+pose.x*100+'cqw,'+pose.y*100+'cqh,0) rotate('+angle+'deg)';
  cards[i].style.setProperty('--rake',(130-angle)+'deg');
 }
 function paint(){
  frame=0;
  for(const i of dirty)draw(i);
  dirty.clear();
  cards.forEach((card,i)=>card.classList.toggle('brushed',!reduced&&contact.has(i)));
 }
 function finishContact(){
  cancelAnimationFrame(frame);
  clearTimeout(releaseTimer);
  contact.clear();
  paint();
 }
 cards.forEach((_,i)=>draw(i));

 function keepOnCloth(p,aspect,halfWidth,halfHeight){
  const radians=(p.restAngle+p.tilt)*Math.PI/180;
  const cos=Math.abs(Math.cos(radians)),sin=Math.abs(Math.sin(radians));
  const boundX=.5-(halfWidth*cos+halfHeight*sin+.016)/aspect;
  const boundY=.5-(halfHeight*cos+halfWidth*sin+.016);
  p.x=Math.max(-boundX,Math.min(boundX,p.x));
  p.y=Math.max(-boundY,Math.min(boundY,p.y));
 }

 // Measure distances in cloth-height units, including on a wide desktop table.
 // The fingertip can catch an exposed corner without touching the card's centre.
 function slide(hand,dx,dy,aspect,halfWidth,halfHeight){
  const distance=Math.hypot(dx,dy);
  const curl=(hand.x*dy-hand.y*dx)/Math.max(.045,hand.x*hand.x+hand.y*hand.y);
  const moved=new Set();
  let covering=0;
  contact.clear();
  for(let i=poses.length-1;i>=0;i--){
   const p=poses[i],rx=hand.x-p.x*aspect,ry=hand.y-p.y;
   const radians=(p.restAngle+p.tilt)*Math.PI/180;
   const cos=Math.cos(radians),sin=Math.sin(radians);
   const edgeX=Math.max(0,Math.abs(rx*cos+ry*sin)-halfWidth);
   const edgeY=Math.max(0,Math.abs(ry*cos-rx*sin)-halfHeight);
   const outside=Math.hypot(edgeX,edgeY);
   const reach=Math.max(0,1-outside/.155);
   if(!reach)continue;
   const weight=reach*reach*(3-2*reach);
   const grip=.94*weight/(1+.30*covering);
   covering+=weight*weight;
   // Friction transfers most of the stroke to the top sheet. A glancing
   // stroke turns its edge, while a stroke through the centre keeps it level.
   p.x+=(dx+.66*curl*ry)*grip/aspect;
   p.y+=(dy-.66*curl*rx)*grip;
   if(!reduced){
    const torque=(rx*dy-ry*dx)*grip;
    const tilt=p.tilt+torque*740-p.tilt*Math.min(1,3.5*distance*grip);
    p.tilt=Math.max(-8.5,Math.min(8.5,tilt));
   }
   moved.add(i);
   if(grip>.32)contact.add(i);
  }
  // Only sheets reached by a stroke or nudged by a moving neighbour can move.
  if(!moved.size)return;
  const spacing=1.48*halfWidth;
  for(let i=0;i<poses.length;i++){
   for(let j=i+1;j<poses.length;j++){
    if(!moved.has(i)&&!moved.has(j))continue;
    const a=poses[i],b=poses[j],x=(b.x-a.x)*aspect,y=b.y-a.y,gap=Math.hypot(x,y);
    if(gap>=spacing||gap<.00001)continue;
    const push=Math.min((spacing-gap)*.5,distance*.31)/gap;
    a.x-=x*push/aspect;a.y-=y*push;b.x+=x*push/aspect;b.y+=y*push;
    moved.add(i);moved.add(j);
   }
  }
  for(const i of moved){
   keepOnCloth(poses[i],aspect,halfWidth,halfHeight);
   dirty.add(i);
  }
 }
 function stroke(start,end,area){
  const aspect=area.width/area.height;
  const dx=(end.x-start.x)*aspect,dy=end.y-start.y;
  const steps=Math.ceil(Math.hypot(dx,dy)/.022);
  for(let k=0;k<steps;k++){
   const t=(k+.5)/steps;
   slide({x:start.x*aspect+dx*t,y:start.y+dy*t},dx/steps,dy/steps,aspect,area.halfWidth,area.halfHeight);
  }
 }
 function surface(){
  const r=dial.getBoundingClientRect();
  return {left:r.left,top:r.top,width:r.width,height:r.height,
   halfWidth:cards[0].offsetWidth/(2*r.height),halfHeight:cards[0].offsetHeight/(2*r.height)};
 }
 const resize=new ResizeObserver(()=>{
  const area=surface();
  previous.clear();
  poses.forEach((p,i)=>{
   const {x,y}=p;
   keepOnCloth(p,area.width/area.height,area.halfWidth,area.halfHeight);
   if(p.x!==x||p.y!==y)draw(i);
  });
 });
 resize.observe(dial);
 function stopHand(){
  resize.disconnect();
  finishContact();
 }
 pageMotion.signal.addEventListener('abort',stopHand,{once:true});
 function point(e,area){
  return {x:(e.clientX-area.left)/area.width-.5,y:(e.clientY-area.top)/area.height-.5};
 }
 function schedulePaint(){
  if(!frame)frame=requestAnimationFrame(paint);
  clearTimeout(releaseTimer);
  releaseTimer=setTimeout(finishContact,100);
 }
 // The cloth handles the gesture. A native fling can consume the next button tap.
 dial.addEventListener('touchstart',event=>{
  if(event.cancelable)event.preventDefault();
 },{passive:false,signal:pageMotion.signal});
 dial.onpointerenter=e=>{
  if(e.pointerType==='mouse'&&!finished)previous.set(e.pointerId,point(e,surface()));
 };
 dial.onpointerdown=e=>{
  if(!e.isPrimary||finished||e.pointerType==='mouse')return;
  dial.setPointerCapture(e.pointerId);previous.set(e.pointerId,point(e,surface()));
 };
 dial.onpointermove=e=>{
  if(finished||!e.isPrimary)return;
  if(e.pointerType!=='mouse'&&!dial.hasPointerCapture(e.pointerId))return;
  const area=surface();
  let last=previous.get(e.pointerId);
  const samples=e.getCoalescedEvents?.()??[];
  for(const sample of samples.length?samples:[e]){
   const next=point(sample,area);
   if(last)stroke(last,next,area);
   last=next;
  }
  previous.set(e.pointerId,last);
  schedulePaint();
 };
 function release(e){
  previous.delete(e.pointerId);
  finishContact();
 }
 dial.onpointerleave=e=>{if(!dial.hasPointerCapture(e.pointerId))release(e);};
 dial.onlostpointercapture=dial.onpointercancel=release;
 dial.onkeydown=e=>{
  if(e.key!=='ArrowRight'||finished)return;
  e.preventDefault();
  const area=surface();
  const at=a=>({x:.22*Math.cos(a)*area.height/area.width,y:.22*Math.sin(a)});
  stroke(at(keyAngle),at(keyAngle+.24),area);keyAngle+=.24;schedulePaint();
 };
 const done=button(local('シャッフル完了','Finish shuffling'),async()=>{
   if(finished)return;
   rememberStep(()=>shuffle(poses,keyAngle));
   finished=true;
   stopHand();
   // Overlap the download with the cut. Confirmation retries a failed request.
   loadReadings().catch(()=>{});
   done.disabled=true;
   done.style.visibility='hidden';
   const pile=await cut(dial,cards);
   if(pile)await choose(dial,pile,done);
 });
 s.append(done);
}
async function cut(dial,cards){
 deck=Array.from({length:cards.length},(_,id)=>({id,reversed:Math.random()<.5,turns:0}));
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const identities=new Map(cards.map((card,i)=>[card,deck[i]]));
 const title=room.querySelector('h1'),hint=room.querySelector('.hint');
 title.textContent=local('山札をそろえる','Gathering the cards');
 hint.textContent=local('混ぜた二十二枚の札が、ひとつの山に集まってゆく。','The 22 cards come together in one stack.');
 markPhrases(hint);
 const ease='cubic-bezier(.42,0,.18,1)';
 const pitch=3;
 const faceAt=level=>'translate(-50%,-50%) translateY('+(-level*pitch)+'px) scaleY(.38)';
 const gathering=cards.map((card,i)=>{
  const initial=card.style.transform;
  card.style.zIndex=String(i);
  card.style.transform=faceAt(i);
  return card.animate([{transform:initial},{transform:faceAt(i)}],{
   duration:motionTime(840),delay:motionTime(i*18),easing:ease,fill:'both'
  });
 });
 if(!await finishMotion(gathering))return false;
 dial.classList.add('cutting');
 title.textContent=local('山札を切る','Cutting the deck');
 hint.replaceChildren();
 const gap=Math.min(dial.clientWidth,dial.clientHeight)*.25;
 const orbit=dial.querySelector('.orbit');
 // The squared stack is bottom-to-top. Cut its top eight as A.
 const packets=[cards.slice(14),cards.slice(7,14),cards.slice(0,7)];
 const stackOrder=[1,2,0];
 const baseLevels=[];
 const stack=[];
 for(const group of stackOrder){baseLevels[group]=stack.length;stack.push(...packets[group]);}
 stack.reverse();
 deck=stack.map(card=>identities.get(card));
 const animations=[];
 packets.forEach((sheets,group)=>{
  const packet=document.createElement('div');
  packet.className='shuffle-packet';
  orbit.append(packet);
  const base=baseLevels[group];
  const originalBase=cards.indexOf(sheets[0]);
  sheets.forEach((card,layer)=>{
   packet.append(card);
   gathering[originalBase+layer].cancel();
   card.style.zIndex=String(base+layer);
   card.style.transform=faceAt(layer);
  });
  const x=(group-1)*gap;
  const rank=stackOrder.indexOf(group);
  const leave=.42+rank*.18;
  const pose=(dx,dy)=>'translate('+dx+'px,'+dy+'px)';
  const initial=pose(0,-originalBase*pitch);
  const frames=[
   {offset:0,transform:initial,zIndex:3-group},
   {offset:.05+group*.055,transform:initial,zIndex:3-group,easing:ease},
   {offset:.27+group*.055,transform:pose(x,0),zIndex:3-group}
  ];
  // Move to a separate landing point so even the first packet visibly settles.
  for(let j=0;j<=24;j++){
   const t=j/24,u=t*t*(3-2*t);
   frames.push({offset:leave+.17*t,transform:pose(x*(1-u),(50-base*3)*u-17*Math.sin(Math.PI*u)),zIndex:30+base});
  }
  frames.push({offset:1,transform:pose(0,50-base*3),zIndex:30+base});
  animations.push(packet.animate(frames,{duration:motionTime(5000),fill:'both'}));
 });
 return await finishMotion(animations)?stack:null;
}
// History keeps the previous deck. Turning a card replaces only its current
// record so it keeps its orientation if it is returned to the table.
function turnDeckCard(index){
 const card=deck[index];
 const turned={...card,reversed:!card.reversed,turns:card.turns+1};
 deck=deck.slice();
 deck[index]=turned;
 return turned;
}
function orientSlot(slot,pick){
 const id=pick?String(pick.id):'';
 // A replacement card must not turn back through the previous occupant's angle.
 slot.classList.toggle('same-card',id!==''&&slot.dataset.cardId===id);
 slot.dataset.cardId=id;
 slot.style.transform='rotate('+(pick?pick.turns*180:0)+'deg)';
}
async function choose(dial,pile,done){
 const s=dial.parentElement;
 const origins=pile.map(card=>card.getBoundingClientRect());
 const table=dial.getBoundingClientRect();
 done.remove();
 const title=room.querySelector('h1');
 title.textContent=local('札を卓に広げる','Dealing the cards');
 room.querySelector('.hint').textContent=topic+'　／　'+spreads[mode].name;
 dial.inert=true;
 dial.classList.add('dealt');
 dial.style.width=table.width+'px';
 dial.style.height=table.height+'px';

 const board=makeBoard(count);
 const grid=document.createElement('div');
 grid.className='grid';
 grid.inert=true;
 picks=Array(count).fill(null);
 const controls=selectionControls(render);
 const {actions,transfers}=controls;
 s.append(board,grid);
 const slots=Array.from(board.children);
 let activeId=null;
 function turn(i){
  picks[i]=turnDeckCard(deck.indexOf(picks[i]));
  activeId=picks[i].id;render();
 }
 function render(){
  const takenCards=new Set(picks.filter(Boolean));
  const filled=takenCards.size,firstEmpty=picks.indexOf(null);
  title.textContent=local('札を選んで並べる　','Choose your cards · ')+filled+'/'+count;
  actions.disabled=controls.busy||filled!==count;
  slots.forEach((slot,i)=>{
   const pick=picks[i];
   const arriving=pick&&transfers.has(grid.children[deck.indexOf(pick)]);
   slot.disabled=controls.busy||(!pick&&activeId===null);
   slot.className='slot';
   if(pick)slot.classList.add(arriving?'reserved':'back');
   else if(i===firstEmpty)slot.classList.add('target');
   slot.classList.toggle('editing',!!pick&&pick.id===activeId);
   slot.textContent=pick&&!arriving?'':i+1;
   if(mode==='celtic'&&i===1&&slot.textContent){
    const number=document.createElement('span');number.textContent=slot.textContent;slot.replaceChildren(number);
   }
   orientSlot(slot,pick);
   slot.setAttribute('aria-label',local((i+1)+'枚目','Slot '+(i+1))+' · '+(pick?(pick.reversed?local('逆位置','Reversed'):local('正位置','Upright')):local('空き','Empty')));
  });
  Array.from(grid.children).forEach((card,i)=>{
   const taken=takenCards.has(deck[i]);
   card.disabled=controls.busy||taken||filled===count;
   card.style.visibility=taken?'hidden':'visible';
  });
 }
 function place(deckIndex,index,source){
  picks[index]=deck[deckIndex];
  activeId=picks[index].id;
  cardArtwork(activeId);
  if(source)transfers.add(source,slots[index]);
  render();
 }
 function move(from,to){
  const pick=picks[from];
  if(!pick||from===to)return;
  // A manual move supersedes the flight to the old slot, including a swap.
  transfers.settle(grid.children[deck.indexOf(pick)]);
  if(to!==null&&picks[to])transfers.settle(grid.children[deck.indexOf(picks[to])]);
  picks[from]=to===null?null:picks[to];
  if(to!==null)picks[to]=pick;
  activeId=to===null?(picks.find(Boolean)?.id??null):pick.id;
  render();
 }
 let dragging=false;
 function enableDrag(source,canStart,angle,onDrop){
  let origin,ghost,ignoreClick=false,over=null,frame=0,point,signal;
  function indicate(){
   const hit=document.elementFromPoint(point.x,point.y);
   const target=slots.includes(hit)?hit:null;
   if(target!==over){
    over?.classList.remove('drop-target');target?.classList.add('drop-target');over=target;
   }
   return hit;
  }
  function scrollEdge(){
   const bottom=bottomBar.getBoundingClientRect().top;
   const dy=point.y<45?-8:point.y>bottom-45?8:0;
   if(dy){window.scrollBy(0,dy);indicate();}
   frame=requestAnimationFrame(scrollEdge);
  }
  source.onpointerdown=e=>{
   if(dragging||controls.busy||!e.isPrimary||e.button!==0||!canStart())return;
   ignoreClick=false;dragging=true;
   origin={x:e.clientX,y:e.clientY,id:e.pointerId};
   signal=pageMotion.signal;
   signal.addEventListener('abort',clearDrag,{once:true});
   source.setPointerCapture(e.pointerId);
  };
  source.addEventListener('click',e=>{
   if(ignoreClick&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault();}
   ignoreClick=false;
  },true);
  source.onpointermove=e=>{
   if(!origin||origin.id!==e.pointerId)return;
   const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
   if(!ghost&&Math.hypot(dx,dy)<7)return;
   point={x:e.clientX,y:e.clientY};
   if(!ghost){
    ignoreClick=true;
    const r=source.getBoundingClientRect();
    ghost=flyingCard(r);source.style.opacity='.35';
    if(board.contains(source))grid.classList.add('return-zone');
    frame=requestAnimationFrame(scrollEdge);
   }
   ghost.style.transform='translate('+dx+'px,'+dy+'px) rotate('+angle()+'deg)';
   indicate();
  };
  function clearDrag(){
   signal.removeEventListener('abort',clearDrag);
   dragging=false;origin=null;
   if(!ghost)return;
   cancelAnimationFrame(frame);ghost.remove();ghost=null;
   over?.classList.remove('drop-target');over=null;
   source.style.opacity='';grid.classList.remove('return-zone');
  }
  function finish(e){
   if(!origin||origin.id!==e.pointerId)return;
   const dropped=ghost&&e.type==='pointerup';
   clearDrag();
   if(dropped&&!controls.busy){
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    onDrop(slots.indexOf(hit),grid.contains(hit));
   }
  }
  source.onpointerup=source.onpointercancel=source.onlostpointercapture=finish;
 }
 slots.forEach((slot,i)=>{
  slot.onclick=()=>{
   if(controls.busy||dragging)return;
   if(picks[i])turn(i);
   else{
    const from=picks.findIndex(p=>p&&p.id===activeId);
    if(from>=0)move(from,i);
   }
  };
  enableDrag(slot,()=>!!picks[i],()=>picks[i].turns*180,(dest,returned)=>{
   if(dest>=0)move(i,dest);
   else if(returned)move(i,null);
  });
  slot.onkeydown=e=>{
   if(controls.busy||!picks[i])return;
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();move(i,null);}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();const dest=Math.max(0,Math.min(picks.length-1,i+(e.key==='ArrowLeft'?-1:1)));
    move(i,dest);slots[dest].focus();
   }
  };
 });
 deck.forEach((_,i)=>{
  const card=deckButton(i,()=>{
   const next=picks.indexOf(null);
   if(card.disabled||next<0)return;
   place(i,next,card);
  });
  enableDrag(card,()=>!card.disabled,()=>0,dest=>{
   if(dest<0||picks[dest])return;
   place(i,dest);
  });
  grid.append(card);
 });
 board.inert=true;
 // Keep the stacked sheets at their cut position while the new layout settles.
 const stageBounds=s.getBoundingClientRect();
 dial.style.left=table.left-stageBounds.left+table.width/2+'px';
 dial.style.top=table.top-stageBounds.top+'px';
 // Start the selectable cards at the measured positions of the stacked layers.
 const destinations=Array.from(grid.children,card=>card.getBoundingClientRect());
 const flights=Array.from(grid.children,(card,i)=>{
  const from=origins[i],to=destinations[i];
  const x=from.left+from.width/2-to.left-to.width/2;
  const y=from.top+from.height/2-to.top-to.height/2;
  card.style.zIndex=String(deck.length-i);
  const delay=motionTime(i*105);
  // Keep the paper edge of each sheet visible until its own departure.
  pile[i].animate([{visibility:'hidden'},{visibility:'hidden'}],{delay,duration:1,fill:'forwards'});
  card.style.visibility='hidden';
  return card.animate([
   {visibility:'visible',transform:'translate('+x+'px,'+y+'px) scale('+from.width/to.width+','+from.height/to.height+')',boxShadow:'0 2px 0 #b6a797'},
   {offset:.45,visibility:'visible',transform:'translate('+x*.62+'px,'+(y*.62-16)+'px) rotate(-4deg) scale(.94)',boxShadow:'0 9px 12px #15101d66'},
   {visibility:'visible',transform:'none',boxShadow:'0 1px 2px #15101d44'}
  ],{delay,duration:motionTime(580),fill:'forwards',easing:'ease-in-out'});
 });
 if(!await finishMotion(flights))return;
 dial.remove();
 for(const card of grid.children){
  card.style.visibility='visible';
  card.style.removeProperty('z-index');
  card.getAnimations().forEach(animation=>animation.cancel());
 }
 board.inert=false;render();
 grid.inert=false;
 title.focus({preventScroll:true});
}
function motionTime(ms){return motionPreference.matches?1:ms;}
function applySpreadLayout(board){
 const layout=shapedLayouts[mode];
 if(!layout)return;
 board.classList.add('shaped',mode);
 board.style.setProperty('--map-w',layout.width);board.style.setProperty('--map-h',layout.height);
 Array.from(board.children).forEach((slot,i)=>{
  const [x,y]=layout.points[i];
  slot.style.setProperty('--col',x-.5);slot.style.setProperty('--row',y-.85);
 });
}
function makeBoard(size,firstNumber=1){
 const board=document.createElement('div');board.className='board edit-board'+(size===7?' n7':'');board.style.setProperty('--slots',size);
 for(let i=0;i<size;i++){
  const slot=document.createElement('button');slot.disabled=true;
  slot.className='slot'+(i===0?' target':'');slot.textContent=firstNumber+i;board.append(slot);
 }
 if(firstNumber===1)applySpreadLayout(board);
 return board;
}
// Each tap launches its card immediately. Confirmation waits for all active flights.
function cardTransfers(render){
 const active=new Map();
 function add(source,target){
  const scene=pageMotion.signal;
  const animation=travel(source,target);
  const done=finishMotion([animation]).finally(()=>{
   animation.effect.target.remove();
   if(active.get(source)?.animation===animation)active.delete(source);
   if(!scene.aborted)render();
  });
  active.set(source,{animation,done});
 }
 function settle(source){
  const transfer=active.get(source);
  if(!transfer)return;
  active.delete(source);
  transfer.animation.finish();
 }
 function finished(){
  return Promise.all(Array.from(active.values(),transfer=>transfer.done));
 }
 return {has:source=>active.has(source),add,settle,finished};
}
function flyingCard(bounds){
 const card=document.createElement('div');card.className='back flying';
 Object.assign(card.style,{left:bounds.left+'px',top:bounds.top+'px',width:bounds.width+'px',height:bounds.height+'px'});
 document.body.append(card);
 return card;
}
function travel(source,target){
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
 const card=flyingCard(a);
 const angle=getComputedStyle(target).rotate;
 const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
 return card.animate([
  {transform:'none'},
  {transform:'translate('+x*.48+'px,'+(y*.5-18)+'px) rotate(-5deg) scale(1.12)',boxShadow:'0 16px 22px #15101dc0'},
  {transform:'translate('+x+'px,'+y+'px) rotate('+(angle==='none'?'0deg':angle)+') scale('+target.offsetWidth/a.width+','+target.offsetHeight/a.height+')'}
 ],{duration:motionTime(620),easing:'cubic-bezier(.35,.02,.2,1)'});
}
// A selected face starts loading during its flight. The export can reuse that
// artwork; a directly opened result needs at most 270 pixels per card.
function cardArtwork(id,forExport=false){
 const cached=cardArt.get(id);
 if(cached&&(!cached.complete||cached.naturalWidth))return cached;
 const image=new Image(),base='cards/'+id;
 if(!forExport){
  image.sizes='min(34vw, 180px)';
  image.srcset=base+'-320.webp 320w, '+base+'.webp 480w';
 }
 image.src=base+'-320.webp';
 cardArt.set(id,image);
 return image;
}
function frameArt(image,id){
 const frame=document.createElement('span');
 frame.className='art-window';
 const {x,y,w,h}=cardFrame(id);
 Object.assign(image.style,{left:(-100*x/w)+'%',top:(-100*y/h)+'%',width:100/w+'%',height:100/h+'%'});
 frame.append(image);
 return frame;
}
function printedCard(card,alt=local('伏せ札','Face-down card')){
 const face=document.createElement('span');
 face.className='printed-card';
 const image=card?cardArtwork(card.id):new Image();
 if(card){
  image.alt=card.name+'・'+card.sign;
  face.classList.toggle('rev',card.reversed);
 }else{
  image.alt=alt;image.src='back.svg?v=13c236f696';
 }
 face.append(card?frameArt(image,card.id):image);
 return face;
}
function readingPose(element){
 const rect=element.getBoundingClientRect(),style=getComputedStyle(element);
 return {
  x:rect.left+rect.width/2,y:rect.top+rect.height/2,
  width:parseFloat(style.width)*(parseFloat(style.scale)||1),
  angle:parseFloat(style.rotate)||0
 };
}
function readingPositions(){
 const focus=room.querySelector('.reading-focus');
 if(!focus?.firstElementChild||motionPreference.matches)return [];
 const board=focus.parentElement.querySelector('.board');
 return Array.from(board.children,slot=>readingPose(slot.firstElementChild?slot:focus));
}
function readingGallery(stage,cards,previousPositions){
 const gallery=document.createElement('div');gallery.className='reading-cards';
 const focus=document.createElement('div');focus.className='reading-focus';
 const board=document.createElement('div');board.className='board n'+count;
 let flip;
 cards.forEach((card,i)=>{
  const slot=document.createElement('div');slot.className='reading-slot';
  const face=printedCard(i<=current?card:null);
  if(i===current){
   flip=document.createElement('div');flip.className='flip';
   const inner=document.createElement('div');inner.className='flip-inner';
   face.classList.add('front');inner.append(printedCard(null,''),face);flip.append(inner);
   slot.append(flip);
  }else slot.append(face);
  board.append(slot);
 });
 applySpreadLayout(board);
 gallery.append(focus,board);stage.prepend(gallery);
 const origin=board.children[current],moving=[];
 let focusWidth;
 function placeCard(){
  const width=focus.offsetWidth;
  if(width===focusWidth)return;
  focusWidth=width;
  moving.forEach(animation=>animation.cancel());
  const target=width?focus:origin;
  if(flip.parentElement!==target)target.append(flip);
 }
 placeCard();
 if(focus.contains(flip)&&!motionPreference.matches){
  Array.from(board.children).forEach((slot,i)=>{
   const target=slot===origin?focus:slot;
   const from=previousPositions[i]??readingPose(slot),to=readingPose(target);
   const x=from.x-to.x,y=from.y-to.y;
   if(Math.abs(x)+Math.abs(y)+Math.abs(from.width-to.width)+Math.abs(from.angle-to.angle)<1)return;
   moving.push(target.animate([
    {translate:x+'px '+y+'px',rotate:from.angle+'deg',scale:String(from.width/to.width)},
    {translate:'0px 0px',rotate:to.angle+'deg',scale:'1'}
   ],{duration:600,easing:'cubic-bezier(.22,.68,.2,1)'}));
  });
 }
 // Portrait and landscape can use different layouts while the same card is open.
 const observer=new ResizeObserver(placeCard);
 observer.observe(focus);
 pageMotion.signal.addEventListener('abort',()=>{
  observer.disconnect();
  moving.forEach(animation=>animation.cancel());
 },{once:true});
}
function reveal(){
 const previousPositions=readingPositions();
 const s=screen(local((current+1)+'枚目　','Card '+(current+1)+' · ')+roleTitle(mode,current,choiceLabels),topic+'　／　'+(current+1)+' of '+picks.length);
 const cards=picks.map(pick=>readCard(pick,topic));
 const {name,sign,keywords,meaning}=cards[current];
 const article=document.createElement('article');
 article.tabIndex=0;
 article.setAttribute('aria-labelledby','reading-card-title');
 article.innerHTML='<h2 id="reading-card-title">'+name+' <small>'+sign+'</small></h2>';
 const section=document.createElement('section');
 section.className='meaning';
 const quotedKeywords=english?keywords:keywords.split('・').map(word=>'「'+word+'」').join('');
 section.innerHTML='<h3>'+local(sign+'の意味',sign+' meaning')+'</h3><p>'+local('重要ワード ','Keywords · ')+quotedKeywords+'</p><p>'+meaning+'</p>';
 article.append(section);
 const heading=document.createElement('h3');heading.textContent=local(topic+'についての読み',roleTitle(mode,current,choiceLabels));
 const text=document.createElement('p');text.textContent=english?englishPosition(cards,current,mode,theme,choiceLabels):spreads[mode].roles?
  extendedPosition(cards,current,mode,theme,choiceLabels):interpretPosition(cards,current,count);
 article.append(heading,text);
 markPhrases(article);s.append(article);
 const finishReading=()=>{rememberStep(reveal);summary();};
 if(mode==='timeline'&&current===picks.length-1&&picks.length<5){
  const q=document.createElement('h2');
  q.textContent=current===2?local('今、何が壁になっているのか、もう一枚に尋ねてみる？','Draw another card to explore what stands in your way?'):local('その壁を越える糸口も、もう一枚に尋ねてみる？','Draw a fifth card to find a way forward?');
  markPhrases(q);
  const actions=readingActions(drawExtra,local((picks.length+1)+'枚目を引く','Draw card '+(picks.length+1)),'extra-action');
  actions.prepend(q);
  actions.append(button(local('占い結果へ','See my reading'),finishReading,'result-action'));
 }else if(current===picks.length-1){
  readingActions(finishReading,local('最終結果へ','See my reading'));
 }else{
  readingActions(()=>{rememberStep(reveal);current++;reveal();});
 }
 readingGallery(s,cards,previousPositions);
}
function drawExtra(){
 rememberStep(reveal);
 const number=picks.length+1;
 const remaining=deck.filter(card=>!picks.includes(card));
 const stage=screen(local(number+'枚目のカード','Card '+number),positionName(number-1,count)+'　／　'+local(remaining.length+'枚から1枚','Choose one of '+remaining.length));
 stage.classList.add('extra-draw');
 const board=makeBoard(1,number);
 const slot=board.firstElementChild;
 slot.setAttribute('aria-label',local(number+'枚目・空き','Slot '+number+' · Empty'));
 const grid=document.createElement('div');grid.className='grid';
 let selected=null;
 const controls=selectionControls(render,()=>{
  current=picks.length;
  picks.push(deck[selected.index]);
 });
 const {actions,transfers}=controls;
 function render(){
  const pick=selected&&deck[selected.index];
  const arriving=selected&&transfers.has(selected.card);
  slot.className='slot '+(selected?(arriving?'reserved':'back'):'target');
  slot.textContent=selected&&!arriving?'':number;
  orientSlot(slot,pick);
  slot.disabled=controls.busy||!selected;
  if(pick)slot.setAttribute('aria-label',(pick.reversed?local('逆位置','Reversed'):local('正位置','Upright'))+local('・タップで半回転',' · Tap to rotate'));
  actions.disabled=controls.busy||!selected;
  for(const card of grid.children){
   const taken=selected?.card===card||transfers.has(card);
   card.disabled=controls.busy||taken;
   card.style.visibility=taken?'hidden':'visible';
  }
 }
 slot.onclick=()=>{turnDeckCard(selected.index);render();};
 stage.append(board,grid);
 for(const entry of remaining){
  const index=deck.indexOf(entry);
  const card=deckButton(index,()=>{
   if(card.disabled)return;
   selected={index,card};
   cardArtwork(entry.id);
   transfers.add(card,slot);render();
   slot.focus({preventScroll:true});
  });
  grid.append(card);
 }
}
function summary(){
 const subtitle=english ? (mode==='daily'?'Daily card':topic+' · '+spreads[mode].name+' · '+picks.length+' cards')
  : topic+'　／　'+(spreads[mode].roles?spreads[mode].name+'・'+count+'枚':picks.length+'枚引き');
 const s=screen(local('総合鑑定','Your reading'),subtitle);
 const cards=picks.map(pick=>readCard(pick,topic));
 const sections=english?englishSummary(cards,mode,theme,choiceLabels):spreads[mode].roles?extendedSummary(cards,mode,theme,choiceLabels):synthesizeReading(cards,count,topic);
 const labels=cards.map(cardLabel);
 const labelPattern=new RegExp('((?:'+labels.map(label=>label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')[、。！？]*)','u');
 const a=document.createElement('article');a.className='summary-reading';
 for(const [heading,body] of sections){
  const section=document.createElement('section');
  const h=document.createElement('h2');h.textContent=heading;section.append(h);
  for(const line of body){
   const p=document.createElement('p');
   line.split(labelPattern).forEach((part,i)=>p.append(i%2?wrapUnit(part):part));
   section.append(p);
  }
  a.append(section);
 }
 const key=makeResultKey(theme,picks,choiceLabels);
 markPhrases(a);s.append(a);
 setResultAddress(key);
 addShareControls(s,cards,sections,key);
}
// A result travels in the URL so it can be reopened without a server or another draw.
function setResultAddress(key){
 const url=new URL(location.href);
 const switcher=document.querySelector('.language-link');
 if(switcher)switcher.href=(english?'./':'english.html')+(key?'?r='+encodeURIComponent(key):'');
 if(key){
  url.searchParams.set('r',key);
  if(url.hash==='#themes')url.hash='';
 }
 else{
  url.searchParams.delete('r');
  for(const param of ['share','img','layout'])url.searchParams.delete(param);
  if(url.hash==='#result-image')url.hash='';
 }
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
async function openFromAddress(){
 const key=new URL(location.href).searchParams.get('r');
 if(key===null){start();return;}
 const reading=parseResultKey(key);
 if(!reading){
  const stage=screen(local('鑑定結果を開けませんでした','This reading could not be opened'),local('共有リンクが途中で切れていないかご確認ください。','Check that the shared link is complete.'));
  stage.append(button(local('新しく占う','Start a reading'),start));return;
 }
 const stage=screen(local('総合鑑定','Your reading'),local('鑑定結果を読み込んでいます。','Loading your reading…'));
 const scene=pageMotion.signal;
 try{await loadReadings(reading.theme,reading.mode);}catch(error){
  if(!scene.aborted){
   room.querySelector('.hint').textContent=error.message;
   stage.append(button(local('もう一度読み込む','Try again'),openFromAddress));
  }
  return;
 }
 if(scene.aborted)return;
 ({theme,mode,picks,labels:choiceLabels}=reading);topic=themes[theme].name;
 count=spreads[mode].size;
 current=0;deck=[];
 summary();
}
for(const choice of room.querySelectorAll('#themes button')){
 const image=choice.querySelector('img');
 const art=frameArt(image,Number(image.getAttribute('src').match(/cards\/(\d+)/)[1]));
 choice.prepend(art);
 choice.disabled=false;
 choice.onclick=()=>{
  rememberStep();theme=choice.dataset.theme;topic=themes[theme].name;
  if(themes[theme].modes.length===1)beginSpread(themes[theme].modes[0]);else spread();
 };
}
document.querySelector('#previous-step').onclick=previousStep;
document.querySelector('#first-step').onclick=start;
const spotlightHome=setupIntroduction();
openFromAddress();

function addShareControls(stage,cards,sections,key){
 const status=document.createElement('span');
 status.className='share-status';status.setAttribute('role','status');
 function showStatus(copied,label){
  const path=copied?'m4 12 5 5L20 6':'m6 6 12 12M18 6 6 18';
  status.innerHTML='<svg viewBox="0 0 24 24" role="img"><title>'+label+'</title><path d="'+path+'"/></svg>';
 }

 const preview=new Image();
 preview.className='result-preview';
 preview.alt=local('選んだカードの配置と向き、総合鑑定の全文','Your spread, card orientations and full reading');
 const original=document.createElement('a');
 original.className='result-original';original.id='result-image';original.hidden=true;
 const enlarged=location.hash==='#result-image';
 original.classList.toggle('enlarged',enlarged);
 original.href='?r='+encodeURIComponent(key)+(enlarged?'':'#result-image');
 if(!enlarged){original.target='_blank';original.rel='noopener';}
 original.setAttribute('aria-label',enlarged?local('総合鑑定の先頭へ','Back to the reading'):local('共有画像を別のタブで拡大','Open the full-size reading in a new tab'));
 original.append(preview);

 let png;
 const share=button(local('画像をコピー','Copy image'),async()=>{
  if(!navigator.clipboard?.write||!window.ClipboardItem){
   showStatus(false,local('クリップボード非対応','Clipboard unavailable'));
   return;
  }
  status.replaceChildren();
  share.disabled=true;
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
   showStatus(true,local('コピー完了','Image copied'));
  }catch{
   showStatus(false,local('コピー失敗','Copy failed'));
  }finally{
   share.disabled=false;
  }
 },'copy-button');
 share.setAttribute('aria-label',share.textContent);
 share.prepend(status);
 const xStatus=document.createElement('span');
 xStatus.className='x-share-status';xStatus.setAttribute('role','status');
 const resultUrl=new URL(english?'/URANUS_TAROT/english':'/URANUS_TAROT/', 'https://31916.ch');
 resultUrl.searchParams.set('r',key);
 resultUrl.searchParams.set('share','1');
 const imageUrl=new URL('preview/'+key+'.jpg',resultUrl);
 const xShare=button(local('Xで共有','Share on X'),async()=>{
  xShare.disabled=true;
  xStatus.textContent=local('Xのプレビュー画像を準備しています。','Preparing your image for X…');
  try{
   const jpeg=await makeResultImage(cards,sections,true,mode);
   const image=await saveShareImage(imageUrl,jpeg,scene,seconds=>{
    xStatus.textContent=local('画像の準備を待っています。約'+seconds+'秒後に自動で再確認します。','Retrying in '+seconds+' seconds…');
   });
   scene.throwIfAborted();
   resultUrl.searchParams.set('img',image);
   const intent=new URL('https://x.com/intent/tweet');
   const spreadName=mode==='hexagram'?'7枚スプレッド（ヘキサグラム）':spreads[mode].name;
   intent.searchParams.set('text',english?`${mode==='daily'?'I drew my daily card':'My '+spreads[mode].name.toLowerCase()+' reading for '+topic.toLowerCase()} at Uranus Tarot.\n${resultUrl.href}`:`「天王星の占い室」で、${topic}を${spreadName}で占いました。\n${resultUrl.href}`);
   xStatus.textContent='';
   location.assign(intent.href);
  }catch(error){
   if(!scene.aborted)xStatus.textContent=error.message==='SHARE_CAPACITY'?local('共有画像の保存先が満杯です。画像をコピーできます。','Share storage is full. You can still copy the image.'):local('この鑑定の共有画像を保存できませんでした。','Could not save the share image.');
  }finally{
   xShare.disabled=false;
  }
 },'x-share-button');
 const actions=document.createElement('div');
 actions.className='result-actions';
 actions.append(button(local('もう一度占う','Read again'),start,'restart-button'),xShare,share,xStatus);
 share.disabled=true;xShare.disabled=true;
 const progress=document.createElement('progress');
 progress.className='result-progress';progress.setAttribute('aria-label',local('鑑定画像を作成中','Preparing the reading image'));
 stage.setAttribute('aria-busy','true');
 stage.append(progress,original,actions);
 const scene=pageMotion.signal;
 const wide=location.hash==='#x-preview';
 let revision=0,objectUrl,observer,lastWidth;
 scene.addEventListener('abort',()=>{
  observer?.disconnect();
  if(objectUrl)URL.revokeObjectURL(objectUrl);
 },{once:true});
 async function render(){
  const width=Math.max(1,Math.round(stage.getBoundingClientRect().width));
  if(width===lastWidth||scene.aborted)return;
  lastWidth=width;
  const version=++revision;
  const blob=await makeResultImage(cards,sections,wide,mode,width);
  if(scene.aborted||version!==revision)return;
  const url=URL.createObjectURL(blob);
  const loaded=new Image();loaded.src=url;
  try{await loaded.decode();}catch(error){URL.revokeObjectURL(url);throw error;}
  if(scene.aborted||version!==revision){URL.revokeObjectURL(url);return;}
  const previous=objectUrl;
  objectUrl=url;preview.src=url;png=blob;
  if(previous)URL.revokeObjectURL(previous);
  if(wide){
   preview.id='x-preview';document.body.replaceChildren(preview);return;
  }
  original.hidden=false;
  share.disabled=false;xShare.disabled=false;
 }
 function failed(){if(!scene.aborted)showStatus(false,local('共有画像の作成失敗','Could not create the image'));}
 loadScript(sources.image).then(async()=>{
  if(scene.aborted)return;
  await render();
  if(scene.aborted||wide)return;
  observer=new ResizeObserver(()=>render().catch(failed));observer.observe(stage);
  if(enlarged)original.scrollIntoView({block:'start'});
 }).catch(failed).finally(()=>{
  progress.remove();stage.removeAttribute('aria-busy');
 });
}
