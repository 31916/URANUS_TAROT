'use strict';
const room=document.querySelector('#room');
const navigation=document.querySelector('.reading-nav');
const readingSource=document.currentScript.dataset.readings;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const previousSteps=[];
let readingRequest;
let pageMotion=new AbortController();
let topic, count, deck, picks, current;

function loadReadings(){
 if(!readingRequest){
  readingRequest=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=readingSource;
   script.onload=resolve;
   script.onerror=()=>{
    script.remove();
    readingRequest=null;
    reject(new Error('鑑定文を読み込めませんでした。もう一度お試しください。'));
   };
   document.head.append(script);
  });
 }
 return readingRequest;
}

// Keep each completed step with its controls, including the active slot and any
// unconfirmed extra card. Only the shuffle transforms its own screen in place.
function rememberStep(restore){
 const content=restore?null:Array.from(room.children);
 previousSteps.push({content,restore,topic,count,deck,picks:picks.slice(),current});
 navigation.hidden=false;
}
function leavePage(){
 pageMotion.abort();
 pageMotion=new AbortController();
}
function previousStep(){
 const step=previousSteps.pop();
 if(!step)return;
 setResultAddress(null);
 ({topic,count,deck,picks,current}=step);
 navigation.hidden=previousSteps.length===0;
 if(step.restore){
  step.restore();
 }else{
  leavePage();
  room.replaceChildren(...step.content);
  room.querySelector('h1').focus();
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
function readingActions(open,skip,label='次の札を開く'){
 const row=document.createElement('fieldset');
 row.className='reading-actions';
 row.setAttribute('aria-label','鑑定の操作');
 row.append(button(label,open));
 if(skip)row.append(button('最終的な結果までスキップ',skip,'skip'));
 return row;
}
function rotationGuide(){
 const guide=document.createElement('span');
 guide.className='gesture-guide';
 guide.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8 8 0 0 1 13-4l3 2m0-5v5h-5M20 14a8 8 0 0 1-13 4l-3-2m0 5v-5h5"/></svg><span>1回タップで上下反転</span>';
 return guide;
}
function screen(title,hint=''){
 leavePage();
 room.innerHTML='<h1 tabindex="-1"></h1><p class="hint"></p><div class="stage"></div>';
 const heading=room.querySelector('h1');
 heading.textContent=title;
 room.querySelector('.hint').textContent=hint;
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
 if(document.hidden)document.addEventListener('visibilitychange',spotlightFirstVisit);
 else spotlightFirstVisit();
}
function start(){
 setResultAddress(null);
 previousSteps.length=0;
 navigation.hidden=true;
 topic=null; deck=[]; picks=[]; count=3; current=0;
 const stage=screen('何を占いますか','心に浮かんだ悩みをひとつ選んでください。');
 stage.className='choices';
 for(const [i,t] of ['仕事・学業','恋愛'].entries()){
  const b=button(t,()=>{rememberStep();topic=t; t==='恋愛'?spread():shuffle();});
  const id=[9,6][i];
  const img=new Image();img.alt='';
  img.sizes='min(47vw, max(76px, 42svh - 46px), 370px)';
  img.srcset='cards/'+id+'-160.webp 160w, cards/'+id+'-320.webp 320w, cards/'+id+'.webp 480w';
  img.src='cards/'+id+'.webp';
  b.prepend(img);stage.append(b);
 }
}
function spread(){
 const s=screen('恋愛の占い方','今、どちらを知りたいですか。');
 s.classList.add('spread-options');
 const options=[
  {n:3,name:'3枚スプレッド',title:'恋の流れを知りたい',detail:'過去・現在・近い未来をたどり、<br>今の関係と次の一歩を読みます。',points:[[40,50],[80,50],[120,50]]},
  {n:7,name:'7枚ヘキサグラム',title:'ふたりの気持ちを知りたい',detail:'恋の流れに相手と自分の気持ちを重ね、<br>接し方のヒントと関係の行く先を読みます。',points:[[80,14],[119,71],[41,71],[80,90],[41,33],[119,33],[80,52]]}
 ];
 for(const {n,name,title,detail,points} of options){
  const b=button('',()=>{rememberStep();count=n;shuffle();});
  const lines=n===3?'M40 50H120':'M80 14 119 71H41ZM80 90 41 33H119Z';
  const cards=points.map(([x,y])=>'<g transform="translate('+x+' '+y+')"><rect x="-8" y="-12" width="16" height="24" rx="2"/><path d="M0-5 3 0 0 5-3 0Z"/></g>').join('');
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 160 105"><path class="layout-line" d="'+lines+'"/>'+cards+'</svg><span class="spread-name">'+name+'</span><strong>'+title+'</strong><span class="spread-detail">'+detail+'</span>';
  b.setAttribute('aria-label',name);b.lastChild.id='spread-detail-'+n;
  b.setAttribute('aria-describedby',b.lastChild.id);s.append(b);
 }
}
function shuffle(savedPoses,initialAngle=0){
 const s=screen('札を時計回りに混ぜる','悩みを思い浮かべながら、カードを時計回りに混ぜてください。');
 s.innerHTML='<div class="dial" tabindex="0" role="group" aria-label="カードのシャッフル" aria-description="右矢印キーでも混ぜられます"><div class="orbit"></div></div>';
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
 const done=button('シャッフル完了',async()=>{
   if(finished)return;
   rememberStep(()=>shuffle(poses,keyAngle));
   finished=true;
   stopHand();
   // Overlap the download with the cut. Confirmation retries a failed request.
   loadReadings().catch(()=>{});
   done.disabled=true;
   done.style.visibility='hidden';
   if(await cut(dial,cards))await choose(dial,cards,done);
 });
 s.append(done);
}
async function cut(dial,cards){
 deck=Array.from({length:cards.length},(_,id)=>({id,reversed:Math.random()<.5,turns:0}));
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const identities=new Map(cards.map((card,i)=>[card,deck[i]]));
 const title=room.querySelector('h1'),hint=room.querySelector('.hint');
 title.textContent='山札をそろえる';
 hint.textContent='混ぜた22枚を一つの山にまとめます。';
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
 title.textContent='山札を切る';
 hint.textContent='三つに分けた山を、ひと山ずつ重ねます。';
 const gap=Math.min(dial.clientWidth,dial.clientHeight)*.25;
 const orbit=dial.querySelector('.orbit');
 // The squared stack is bottom-to-top. Cut its top eight as A.
 const packets=[cards.slice(14),cards.slice(7,14),cards.slice(0,7)];
 const stackOrder=[1,2,0];
 const baseLevels=[];
 const stack=[];
 for(const group of stackOrder){baseLevels[group]=stack.length;stack.push(...packets[group]);}
 deck=stack.reverse().map(card=>identities.get(card));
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
 return finishMotion(animations);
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
async function choose(dial,cards,done){
 const s=dial.parentElement;
 const pile=cards.slice().sort((a,b)=>Number(getComputedStyle(b).zIndex)-Number(getComputedStyle(a).zIndex));
 const origins=pile.map(card=>card.getBoundingClientRect());
 const table=dial.getBoundingClientRect();
 done.remove();
 const title=room.querySelector('h1');
 title.textContent='札を卓に広げる';
 room.querySelector('.hint').textContent=topic+'　／　'+count+'枚スプレッド';
 dial.inert=true;
 dial.classList.add('dealt');
 dial.style.width=table.width+'px';
 dial.style.height=table.height+'px';

 const board=makeBoard(count);
 const grid=document.createElement('div');
 grid.className='grid';
 grid.inert=true;
 picks=Array(count).fill(null);
 const transfers=cardTransfers(render);
 let confirming=false;
 const actions=readingActions(()=>finish(reveal),()=>finish(summary));
 async function finish(destination){
  if(confirming||!picks.every(Boolean))return;
  const scene=pageMotion.signal;
  confirming=true;render();
  try{
   await Promise.all([transfers.finished(),loadReadings()]);
  }catch(error){
   if(!scene.aborted)room.querySelector('.hint').firstChild.textContent=error.message;
   return;
  }finally{
   confirming=false;
   if(!scene.aborted)render();
  }
  if(scene.aborted)return;
  rememberStep();destination();
 }
 actions.disabled=true;
 room.querySelector('.hint').append(rotationGuide());
 s.append(board,grid,actions);
 const slots=Array.from(board.children);
 let activeId=null;
 function turn(i){
  picks[i]=turnDeckCard(deck.indexOf(picks[i]));
  activeId=picks[i].id;render();
 }
 function render(){
  const takenCards=new Set(picks.filter(Boolean));
  const filled=takenCards.size,firstEmpty=picks.indexOf(null);
  title.textContent='札を選んで並べる　'+filled+'／'+count;
  actions.disabled=confirming||filled!==count;
  slots.forEach((slot,i)=>{
   const pick=picks[i];
   const arriving=pick&&transfers.has(grid.children[deck.indexOf(pick)]);
   slot.disabled=confirming||(!pick&&activeId===null);
   slot.className='slot';
   if(pick)slot.classList.add(arriving?'reserved':'back');
   else if(i===firstEmpty)slot.classList.add('target');
   slot.classList.toggle('editing',!!pick&&pick.id===activeId);
   slot.textContent=pick&&!arriving?'':i+1;
   slot.style.transform='rotate('+(pick?pick.turns*180:0)+'deg)';
   slot.setAttribute('aria-label',(i+1)+'枚目'+(pick?'・'+(pick.reversed?'逆位置':'正位置'):'・空き'));
  });
  Array.from(grid.children).forEach((card,i)=>{
   const taken=takenCards.has(deck[i]);
   card.disabled=confirming||taken||filled===count;
   card.style.visibility=taken?'hidden':'visible';
  });
 }
 function place(deckIndex,index,source){
  picks[index]=deck[deckIndex];
  activeId=picks[index].id;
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
   const bottom=document.querySelector('footer').getBoundingClientRect().top;
   const dy=point.y<45?-8:point.y>bottom-45?8:0;
   if(dy){window.scrollBy(0,dy);indicate();}
   frame=requestAnimationFrame(scrollEdge);
  }
  source.onpointerdown=e=>{
   if(dragging||confirming||!e.isPrimary||e.button!==0||!canStart())return;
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
    ghost=document.createElement('div');ghost.className='back flying';
    Object.assign(ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    document.body.append(ghost);source.style.opacity='.35';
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
   if(dropped&&!confirming){
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    onDrop(slots.indexOf(hit),grid.contains(hit));
   }
  }
  source.onpointerup=source.onpointercancel=source.onlostpointercapture=finish;
 }
 slots.forEach((slot,i)=>{
  slot.onclick=()=>{
   if(confirming||dragging)return;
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
   if(confirming||!picks[i])return;
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();move(i,null);}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();const dest=Math.max(0,Math.min(picks.length-1,i+(e.key==='ArrowLeft'?-1:1)));
    move(i,dest);slots[dest].focus();
   }
  };
 });
 deck.forEach((_,i)=>{
  const card=button('',()=>{
   const next=picks.indexOf(null);
   if(card.disabled||next<0)return;
   place(i,next,card);
  },'back');
  enableDrag(card,()=>!card.disabled,()=>0,dest=>{
   if(dest<0||picks[dest])return;
   place(i,dest);
  });
  card.setAttribute('aria-label',(i+1)+'番の札');grid.append(card);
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
function makeBoard(size,firstNumber=1){
 const board=document.createElement('div');board.className='board edit-board'+(size===7?' n7':'');board.style.setProperty('--slots',size);
 for(let i=0;i<size;i++){
  const slot=document.createElement('button');slot.disabled=true;
  slot.className='slot'+(i===0?' target':'');slot.textContent=firstNumber+i;board.append(slot);
 }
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
function travel(source,target){
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
 const card=document.createElement('div');card.className='back flying';
 Object.assign(card.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
 const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
 document.body.append(card);
 return card.animate([
  {transform:'none'},
  {transform:'translate('+x*.48+'px,'+(y*.5-18)+'px) rotate(-5deg) scale(1.12)',boxShadow:'0 16px 22px #15101dc0'},
  {transform:'translate('+x+'px,'+y+'px) rotate(0deg) scale('+target.offsetWidth/a.width+','+target.offsetHeight/a.height+')'}
 ],{duration:motionTime(620),easing:'cubic-bezier(.35,.02,.2,1)'});
}
function printedCard(src,alt){
 const face=document.createElement('span');
 face.className='printed-card';
 const image=new Image();image.src=src;image.alt=alt;
 face.append(image);
 return face;
}
function reveal(){
 const s=screen((current+1)+'枚目　'+positionName(current,count),topic+'　／　'+(current+1)+' of '+picks.length);
 const cards=picks.map(pick=>readCard(pick,topic));
 const board=document.createElement('div');board.className='board n'+count;
 picks.forEach((p,i)=>{
  const face=i<=current
   ?printedCard('cards/'+p.id+'.webp',cards[i].name+'・'+cards[i].sign)
   :printedCard('back.svg?v=13c236f696','伏せ札');
  if(p.reversed)face.classList.add('rev');
  board.append(face);
 });
 const {name,sign,keywords,meaning}=cards[current];
 const face=board.children[current];
 const flip=document.createElement('div');
 flip.className='flip'+(picks[current].reversed?' rev':'');
 const inner=document.createElement('div');inner.className='flip-inner';
 const back=printedCard('back.svg?v=13c236f696','');
 face.replaceWith(flip);face.classList.remove('rev');face.classList.add('front');inner.append(back,face);flip.append(inner);
 const gallery=document.createElement('div');
 gallery.className='reading-cards';
 const closeup=flip.cloneNode(true);
 closeup.setAttribute('aria-hidden','true');
 gallery.append(closeup,board);
 s.append(gallery);
 const article=document.createElement('article');
 article.innerHTML='<h2>'+name+' <small>'+sign+'</small></h2>';
 const section=document.createElement('section');
 section.className='meaning';
 section.innerHTML='<h3>'+sign+'の意味</h3><p>重要ワード　'+keywords+'</p><p>'+meaning+'</p>';
 article.append(section);
 article.insertAdjacentHTML('beforeend','<h3>'+topic+'についての読み</h3><p>'+interpretPosition(cards,current,count,topic)+'</p>');
 s.append(article);
 const finishReading=()=>{rememberStep();summary();};
 if(count===3&&current===picks.length-1&&picks.length<5){
  const q=document.createElement('h2');
  q.textContent=current===2?'今、何が壁になっているのか、カードに聞いてみますか？':'その壁を越えるヒントも、カードに聞いてみますか？';
  s.append(q,readingActions(drawExtra,finishReading,(picks.length+1)+'枚目を引く'));
 }else if(current===picks.length-1){
  s.append(readingActions(finishReading,null,'総合鑑定を読む'));
 }else{
  s.append(readingActions(()=>{rememberStep();current++;reveal();},finishReading));
 }
}
function drawExtra(){
 rememberStep();
 const number=picks.length+1;
 const remaining=deck.filter(card=>!picks.includes(card));
 const stage=screen(number+'枚目のカード',positionName(number-1,count)+'　／　'+remaining.length+'枚から1枚');
 stage.classList.add('extra-draw');
 const board=makeBoard(1,number);
 const slot=board.firstElementChild;
 slot.setAttribute('aria-label',number+'枚目・空き');
 const grid=document.createElement('div');grid.className='grid';
 let selected=null,confirming=false;
 const transfers=cardTransfers(render);
 function render(){
  const pick=selected&&deck[selected.index];
  const arriving=selected&&transfers.has(selected.card);
  slot.className='slot '+(selected?(arriving?'reserved':'back'):'target');
  slot.textContent=selected&&!arriving?'':number;
  slot.style.transform='rotate('+(pick?pick.turns*180:0)+'deg)';
  slot.disabled=confirming||!selected;
  if(pick)slot.setAttribute('aria-label',(pick.reversed?'逆位置':'正位置')+'・タップで半回転');
  actions.disabled=confirming||!selected;
  for(const card of grid.children){
   const taken=selected?.card===card||transfers.has(card);
   card.disabled=confirming||taken;
   card.style.visibility=taken?'hidden':'visible';
  }
 }
 slot.onclick=()=>{turnDeckCard(selected.index);render();};
 const actions=readingActions(()=>finish(reveal),()=>finish(summary));
 async function finish(destination){
  if(confirming||!selected)return;
  const scene=pageMotion.signal;
  confirming=true;render();
  await transfers.finished();
  if(scene.aborted)return;
  confirming=false;render();
  rememberStep();
  current=picks.length;
  picks.push(deck[selected.index]);
  destination();
 }
 actions.disabled=true;
 room.querySelector('.hint').append(rotationGuide());
 stage.append(board,grid,actions);
 for(const entry of remaining){
  const index=deck.indexOf(entry);
  const card=button('',()=>{
   if(card.disabled)return;
   selected={index,card};
   transfers.add(card,slot);render();
   slot.focus({preventScroll:true});
  },'back');
  card.setAttribute('aria-label',(index+1)+'番の札');grid.append(card);
 }
}
function summary(){
 const s=screen('総合鑑定',topic+'　／　'+picks.length+'枚引き');
 const cards=picks.map(pick=>readCard(pick,topic));
 const sections=synthesizeReading(cards,count,topic);
 const a=document.createElement('article');a.className='summary-reading';
 for(const [heading,body] of sections){
  const section=document.createElement('section');
  const h=document.createElement('h2');h.textContent=heading;section.append(h);
  for(const line of body){const p=document.createElement('p');p.textContent=line;section.append(p);}
  a.append(section);
 }
 s.append(a);
 const key=[topic==='恋愛'?'love':'work',...picks.map(p=>p.id+(p.reversed?'r':'u'))].join('.');
 setResultAddress(key);
 addShareControls(s,cards,sections,key);
}
// A result travels in the URL so it can be reopened without a server or another draw.
function setResultAddress(key){
 const url=new URL(location.href);
 if(key)url.searchParams.set('r',key);
 else{
  url.searchParams.delete('r');
  if(url.hash==='#result-image')url.hash='';
 }
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function decodeResult(key){
 const [theme,...tokens]=key.split('.');
 if(!['love','work'].includes(theme))return null;
 if(![3,4,5].includes(tokens.length)&&!(tokens.length===7&&theme==='love'))return null;
 const chosen=[];
 for(const token of tokens){
  const match=/^(1[0-9]|2[01]|[0-9])([ur])$/.exec(token);
  if(!match)return null;
  const id=Number(match[1]);
  if(chosen.some(card=>card.id===id))return null;
  chosen.push({id,reversed:match[2]==='r',turns:0});
 }
 return {topic:theme==='love'?'恋愛':'仕事・学業',picks:chosen};
}
async function openFromAddress(){
 const key=new URL(location.href).searchParams.get('r');
 if(key===null){start();return;}
 const reading=decodeResult(key);
 if(!reading){
  const stage=screen('鑑定結果を開けませんでした','共有リンクが途中で切れていないかご確認ください。');
  stage.append(button('新しく占う',start));return;
 }
 const stage=screen('総合鑑定','鑑定結果を読み込んでいます。');
 const scene=pageMotion.signal;
 try{await loadReadings();}catch(error){
  if(!scene.aborted){
   room.querySelector('.hint').textContent=error.message;
   stage.append(button('もう一度読み込む',openFromAddress));
  }
  return;
 }
 if(scene.aborted)return;
 ({topic,picks}=reading);
 count=picks.length===7?7:3;
 current=0;deck=[];
 summary();
}
document.querySelector('#previous-step').onclick=previousStep;
document.querySelector('#first-step').onclick=start;
openFromAddress();
setupIntroduction();

function addShareControls(stage,cards,sections,key){
 const link=new URL('https://31916.ch/URANUS_TAROT/');
 link.searchParams.set('r',key);
 const message='天王星の占い室で占った結果はこちらです。';
 const caption=message+'\n'+link.href;
 const status=document.createElement('p');
 status.className='share-status';status.setAttribute('role','status');
 status.textContent='共有画像を作成中…';

 const preview=new Image();
 preview.className='result-preview';
 preview.alt='選んだカードの配置と向き、総合鑑定の全文';
 const original=document.createElement('a');
 original.className='result-original';original.id='result-image';original.hidden=true;
 const enlarged=location.hash==='#result-image';
 original.href=link.search+(enlarged?'':'#result-image');
 if(!enlarged){original.target='_blank';original.rel='noopener';}
 original.setAttribute('aria-label',enlarged?'鑑定文の先頭へ':'共有画像を別のタブで開く');
 original.append(preview);

 let png;
 function richPost(){
  // An embedded image keeps the rich paste independent of this page's blob URL.
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>{
    const html='<p>'+message+'<br><a href="'+link.href+'">'+link.href+'</a></p>'+
     '<p><img src="'+reader.result+'" alt="タロットの総合鑑定"></p>';
    resolve(new Blob([html],{type:'text/html'}));
   };
   reader.onerror=()=>reject(reader.error);
   reader.readAsDataURL(png);
  });
 }
 const share=button('SNSに共有',async()=>{
  if(!navigator.clipboard?.write||!window.ClipboardItem){
   status.textContent='このブラウザーでは投稿文と画像をまとめてコピーできません。';
   return;
  }
  share.disabled=true;
  try{
   const post=new ClipboardItem({
    'text/html':richPost(),
    'image/png':png,
    'text/plain':new Blob([caption],{type:'text/plain'})
   });
   await navigator.clipboard.write([post]);
   status.textContent='投稿文と画像をまとめてコピーしました。SNSの投稿欄に貼り付けてください。';
  }catch{
   status.textContent='コピーできませんでした。ブラウザーのクリップボード設定を確認して、もう一度お試しください。';
  }finally{
   share.disabled=false;
  }
 });
 const actions=document.createElement('div');
 actions.className='result-actions';
 actions.append(share,button('もう一度占う',start));
 share.disabled=true;
 stage.append(actions,status,original);
 const scene=pageMotion.signal;
 makeResultImage(cards,sections).then(blob=>{
  if(scene.aborted)return;
  png=blob;
  const url=URL.createObjectURL(blob);
  preview.src=url;
  original.hidden=false;share.disabled=false;
  status.textContent='';
  if(enlarged)preview.decode().then(()=>{
   if(!scene.aborted)original.scrollIntoView({block:'start'});
  }).catch(()=>{});
  scene.addEventListener('abort',()=>URL.revokeObjectURL(url),{once:true});
 }).catch(()=>{
  if(!scene.aborted)status.textContent='共有画像を作成できませんでした。ページを再読み込みして、もう一度お試しください。';
 });
}

function imageTextLines(ctx,text,width,segmenter){
 const letters=Array.from(text),lines=[];
 const opening='「『（【〈《',closing='、。，．？！：；」』）】〉》ぁぃぅぇぉっゃゅょァィゥェォッャュョー';
 const boundaries=new Set();
 if(segmenter){
  let offset=0;
  for(const part of text.split(/(（[正逆]位置）)/u)){
   const words=/^（[正逆]位置）$/u.test(part)?[{segment:part}]:segmenter.segment(part);
   for(const {segment} of words){offset+=Array.from(segment).length;boundaries.add(offset);}
  }
 }
 const canBreak=i=>!opening.includes(letters[i-1])&&!closing.includes(letters[i]);
 for(let start=0;start<letters.length;){
  let end=start+1;
  while(end<letters.length&&ctx.measureText(letters.slice(start,end+1).join('')).width<=width)end++;
  // Give a short final line enough context to read as a phrase.
  if(end<letters.length&&letters.length-end<4)end=Math.max(start+1,letters.length-6);
  if(end<letters.length){
   while(end>start+1&&!canBreak(end))end--;
   for(let i=end;i>=Math.max(start+1,end-4);i--){
    if(boundaries.has(i)&&canBreak(i)){end=i;break;}
   }
  }
  lines.push(letters.slice(start,end).join(''));
  start=end;
 }
 return lines;
}

async function makeResultImage(cards,sections){
 // Copy the displayed reading's type hierarchy and colors at a fixed export resolution.
 const article=room.querySelector('.summary-reading');
 const panel=getComputedStyle(article);
 const bodySize=35;
 const scale=bodySize/parseFloat(panel.fontSize);
 function type(node){
  const style=getComputedStyle(node);
  const size=Math.round(parseFloat(style.fontSize)*scale);
  return {font:style.fontWeight+' '+size+'px '+style.fontFamily,color:style.color};
 }
 const heading=type(article.querySelector('h2')),lead=type(article.querySelector('p'));
 const body=type(article.lastElementChild.querySelector('p'));
 const family=panel.fontFamily,panelColor=panel.backgroundColor,rule=panel.borderTopColor;
 const muted=getComputedStyle(room.querySelector('.hint')).color;
 const ground=getComputedStyle(document.body).backgroundColor;
 const subtitle=room.querySelector('.hint').textContent;
 const images=await Promise.all(cards.map(async card=>{
  const image=new Image();image.src='cards/'+card.id+'.webp';await image.decode();return image;
 }));
 const canvas=document.createElement('canvas');
 const width=canvas.width=900,margin=64,measure=width-2*margin;
 const ctx=canvas.getContext('2d',{alpha:false});
 const segmenter=Intl.Segmenter?new Intl.Segmenter('ja',{granularity:'word'}):null;
 const seven=cards.length===7;
 const positions=seven?[[1,0],[2,3],[0,3],[1,4],[0,1],[2,1],[1,2]]:[[0,0],[1,0],[2,0],[0,1],[1,1]];
 const cardWidth=seven?184:198,cardHeight=Math.round(cardWidth*1.73);
 const columnWidth=measure/3,stepY=(cardHeight+28)/(seven?2:1);
 const lastRow=Math.max(...positions.slice(0,cards.length).map(([,row])=>row));
 const cardTop=206,panelTop=Math.ceil(cardTop+lastRow*stepY+cardHeight+44);
 const paragraphGap=30;
 let y=panelTop;
 const blocks=sections.map(([label,copy],i)=>{
  const text=i===0?lead:body,lineHeight=i===0?66:62;
  ctx.font=text.font;
  const paragraphs=copy.map(p=>imageTextLines(ctx,p,measure,segmenter));
  const top=y,headingY=y+40,bodyY=headingY+84;
  y=bodyY+paragraphs.reduce((h,lines)=>h+lines.length*lineHeight+paragraphGap,-paragraphGap)+36;
  return {label,top,headingY,bodyY,text,lineHeight,paragraphs};
 });
 canvas.height=Math.ceil(y+32);
 ctx.textBaseline='top';
 ctx.imageSmoothingQuality='high';
 ctx.fillStyle=ground;ctx.fillRect(0,0,width,canvas.height);
 const sky=ctx.createLinearGradient(0,0,0,panelTop);
 sky.addColorStop(0,'#1b4248');sky.addColorStop(1,ground);
 ctx.fillStyle=sky;ctx.fillRect(0,0,width,panelTop);
 ctx.fillStyle=body.color;ctx.font='500 60px '+family;
 ctx.fillText('総合鑑定',margin,35);
 ctx.fillStyle=muted;ctx.font='32px '+family;
 ctx.fillText(subtitle,margin,123);
 ctx.textAlign='right';ctx.font='26px '+family;ctx.fillStyle=heading.color;
 ctx.fillText('天王星の占い室',width-margin,52);ctx.textAlign='left';

 cards.forEach((card,i)=>{
  const [col,row]=positions[i];
  const x=margin+(col+.5)*columnWidth,top=cardTop+row*stepY;
  const image=images[i],scale=Math.min(cardWidth/image.naturalWidth,cardHeight/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.save();ctx.translate(x,top+cardHeight/2);
  if(card.reversed)ctx.rotate(Math.PI);
  ctx.shadowColor='#04161d';ctx.shadowBlur=10;ctx.shadowOffsetY=3;
  ctx.fillStyle='#e2ceaa';ctx.fillRect(-w/2-1,-h/2-1,w+2,h+2);
  ctx.shadowColor='transparent';
  ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();
 });

 ctx.fillStyle=panelColor;ctx.strokeStyle=rule;ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(26,panelTop,width-52,y-panelTop,10);ctx.fill();ctx.stroke();
 for(const block of blocks){
  if(block.top>panelTop){ctx.fillStyle=rule;ctx.fillRect(margin,block.top,measure,2);}
  ctx.font=heading.font;ctx.fillStyle=heading.color;ctx.fillText(block.label,margin,block.headingY);
  ctx.font=block.text.font;ctx.fillStyle=block.text.color;
  let lineY=block.bodyY;
  for(const paragraph of block.paragraphs){
   for(const line of paragraph){ctx.fillText(line,margin,lineY);lineY+=block.lineHeight;}
   lineY+=paragraphGap;
  }
 }
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG encoding failed')),'image/png'));
}
