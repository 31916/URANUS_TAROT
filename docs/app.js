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
    reject(new Error('鑑定文を読み込めませんでした。もう一度「決定」を押してください。'));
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
 previousSteps.push({content,restore,topic,count,deck,picks:picks.map(p=>p&&{...p}),current});
 navigation.hidden=false;
}
function leavePage(){
 pageMotion.abort();
 pageMotion=new AbortController();
}
function previousStep(){
 const step=previousSteps.pop();
 if(!step)return;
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
function rotationControls(confirm){
 const controls=document.createElement('div');
 controls.className='controls';
 const guide=document.createElement('div');
 guide.className='gesture-guide';
 guide.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8 8 0 0 1 13-4l3 2m0-5v5h-5M20 14a8 8 0 0 1-13 4l-3-2m0 5v-5h5"/></svg><span>1回タップで上下反転</span>';
 controls.append(guide,confirm);
 return controls;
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
 deck=Array.from({length:22},(_,i)=>i);
 for(let i=21;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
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
 const confirm=button('決定',async()=>{
  if(confirming||!picks.every(Boolean))return;
  const scene=pageMotion.signal;
  confirming=true;render();
  try{
   await Promise.all([transfers.finished(),loadReadings()]);
  }catch(error){
   if(!scene.aborted)room.querySelector('.hint').textContent=error.message;
   return;
  }finally{
   confirming=false;
   if(!scene.aborted)render();
  }
  if(scene.aborted)return;
  rememberStep();reveal();
 });
 confirm.disabled=true;
 s.append(board,rotationControls(confirm),grid);
 const slots=Array.from(board.children);
 let activeId=null;
 function turn(i){
  activeId=picks[i].id;picks[i].turns++;picks[i].reversed=!picks[i].reversed;render();
 }
 function render(){
  const takenIds=new Set(picks.filter(Boolean).map(p=>p.id));
  const filled=takenIds.size,firstEmpty=picks.indexOf(null);
  title.textContent='札を選んで並べる　'+filled+'／'+count;
  confirm.disabled=confirming||filled!==count;
  confirm.textContent=confirming?'確定中':'決定';
  slots.forEach((slot,i)=>{
   const pick=picks[i];
   const arriving=pick&&transfers.pending.has(grid.children[deck.indexOf(pick.id)]);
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
   const taken=takenIds.has(deck[i]);
   const transfer=transfers.pending.get(card);
   const waiting=transfer&&!transfer.animation;
   card.disabled=confirming||taken||filled===count;
   card.style.visibility=taken&&!waiting?'hidden':'visible';
  });
 }
 function place(id,index,source){
  picks[index]={id,reversed:false,turns:0};
  activeId=id;
  if(source)transfers.add(source,slots[index]);
  render();
 }
 function move(from,to){
  const pick=picks[from];
  if(!pick||from===to)return;
  // A manual move supersedes the flight to the old slot, including a swap.
  transfers.settle(grid.children[deck.indexOf(pick.id)]);
  if(to!==null&&picks[to])transfers.settle(grid.children[deck.indexOf(picks[to].id)]);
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
   const dy=point.y<45?-8:point.y>innerHeight-45?8:0;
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
 deck.forEach((id,i)=>{
  const card=button('',()=>{
   const next=picks.indexOf(null);
   if(card.disabled||next<0)return;
   place(id,next,card);
  },'back');
  enableDrag(card,()=>!card.disabled,()=>0,dest=>{
   if(dest<0||picks[dest])return;
   place(id,dest);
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
// Input reserves slots immediately. Only the visual trips wait for one another.
function cardTransfers(render){
 const pending=new Map();
 let tail=Promise.resolve();
 function add(source,target){
  const scene=pageMotion.signal;
  const transfer={animation:null};
  pending.set(source,transfer);
  tail=tail.then(async()=>{
   if(scene.aborted||pending.get(source)!==transfer)return;
   const animation=travel(source,target);
   transfer.animation=animation;
   try{
    render();
    await finishMotion([animation]);
   }finally{
    animation.effect.target.remove();
    if(pending.get(source)===transfer)pending.delete(source);
    if(!scene.aborted)render();
   }
  });
 }
 function settle(source){
  const transfer=pending.get(source);
  pending.delete(source);
  transfer?.animation?.finish();
 }
 return {pending,add,settle,finished:()=>tail};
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
 if(count===3&&current===picks.length-1&&picks.length<5){
  const q=document.createElement('h2');
  q.textContent=current===2?'今、何が壁になっているのか、カードに聞いてみますか？':'その壁を越えるヒントも、カードに聞いてみますか？';
  s.append(q,button((picks.length+1)+'枚目を引く',drawExtra),button('ここまでで総合鑑定を読む',summary));
 }else if(current===picks.length-1){
  s.append(button('総合鑑定を読む',summary));
 }else{
  s.append(button('次の札を開く',()=>{rememberStep();current++;reveal();}),button('最終的な結果までスキップ',summary,'skip'));
 }
}
function drawExtra(){
 rememberStep();
 const number=picks.length+1;
 const remaining=deck.filter(id=>!picks.some(p=>p.id===id));
 const stage=screen(number+'枚目のカード',positionName(number-1,count)+'　／　'+remaining.length+'枚から1枚');
 stage.classList.add('extra-draw');
 const board=makeBoard(1,number);
 const slot=board.firstElementChild;
 slot.setAttribute('aria-label',number+'枚目・空き');
 const grid=document.createElement('div');grid.className='grid';
 let selected=null,turns=0,confirming=false;
 const transfers=cardTransfers(render);
 function render(){
  const arriving=selected&&transfers.pending.has(selected.card);
  slot.className='slot '+(selected?(arriving?'reserved':'back'):'target');
  slot.textContent=selected&&!arriving?'':number;
  slot.style.transform='rotate('+turns*180+'deg)';
  slot.disabled=confirming||!selected;
  if(selected)slot.setAttribute('aria-label',(turns%2?'逆位置':'正位置')+'・タップで半回転');
  confirm.disabled=confirming||!selected;
  confirm.textContent=confirming?'確定中':'決定';
  for(const card of grid.children){
   const transfer=transfers.pending.get(card);
   const chosen=selected?.card===card;
   card.disabled=confirming||chosen||!!transfer;
   card.style.visibility=(transfer?transfer.animation:chosen)?'hidden':'visible';
  }
 }
 slot.onclick=()=>{turns++;render();};
 const confirm=button('決定',async()=>{
  if(confirming||!selected)return;
  const scene=pageMotion.signal;
  confirming=true;render();
  await transfers.finished();
  if(scene.aborted)return;
  confirming=false;render();
  rememberStep();
  current=picks.length;
  picks.push({id:selected.id,turns,reversed:turns%2===1});
  reveal();
 });
 confirm.disabled=true;
 stage.append(board,rotationControls(confirm),grid);
 for(const id of remaining){
  const card=button('',()=>{
   if(card.disabled)return;
   selected={id,card};turns=0;
   transfers.add(card,slot);render();
   slot.focus({preventScroll:true});
  },'back');
  card.setAttribute('aria-label',(deck.indexOf(id)+1)+'番の札');grid.append(card);
 }
}
function summary(){
 rememberStep();
 const s=screen('総合鑑定',topic+'　／　'+picks.length+'枚引き');
 const cards=picks.map(pick=>readCard(pick,topic));
 const sections=synthesizeReading(cards,count,topic);
 const a=document.createElement('article');
 for(const [heading,body] of sections){
  const h=document.createElement('h2');h.textContent=heading;a.append(h);
  for(const line of body){const p=document.createElement('p');p.textContent=line;a.append(p);}
 }
 s.append(a);
 addShareControls(s,cards,sections);
}
document.querySelector('#previous-step').onclick=previousStep;
document.querySelector('#first-step').onclick=start;
start();
setupIntroduction();

function addShareControls(stage,cards,sections){
 const title=topic+'の総合鑑定';
 const site='https://31916.ch/URANUS_TAROT/';
 const caption='天王星の占い室（'+site+'）で占った結果はこちらです。';
 const status=document.createElement('p');
 status.className='share-status';status.setAttribute('role','status');
 status.textContent='共有画像を作成中…';

 const preview=new Image();
 preview.className='result-preview';
 preview.alt='選んだカードの配置と向き、総合鑑定の全文';
 const original=document.createElement('a');
 original.className='result-original';original.hidden=true;
 original.target='_blank';original.rel='noopener';
 original.setAttribute('aria-label','共有画像を別のタブで開く');
 original.append(preview);

 let png;
 const download=document.createElement('a');
 download.hidden=true;download.download='天王星の占い室-'+topic+'.png';
 const save=button('画像を保存',()=>download.click());
 const options=document.createElement('div');
 options.hidden=true;options.className='paste-options';
 const captionField=document.createElement('textarea');
 captionField.readOnly=true;captionField.rows=2;captionField.value=caption;
 captionField.setAttribute('aria-label','リンク付きの投稿文');

 async function copyImage(withCaption){
  options.hidden=false;
  try{
   if(!navigator.clipboard?.write||!window.ClipboardItem)throw new Error('Image clipboard unavailable');
   const formats=withCaption?{
    'text/html':richPost(),
    'image/png':png,
    'text/plain':new Blob([caption],{type:'text/plain'})
   }:{'image/png':png};
   await navigator.clipboard.write([new ClipboardItem(formats)]);
   status.textContent=withCaption
    ?'画像と投稿文をコピーしました。SNSの投稿欄に貼り付けてください。片方だけ貼り付いた場合は、もう片方を下のボタンでコピーできます。'
    :'画像をコピーしました。SNSの投稿欄に貼り付けてください。';
  }catch{
   status.textContent='画像をコピーできませんでした。「画像を保存」で投稿に添付し、下の投稿文をコピーしてください。';
  }
 }
 function richPost(){
  // An embedded image keeps the rich paste independent of this page's blob URL.
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>{
    const link='<a href="'+site+'">'+site+'</a>';
    const html='<p>'+caption.replace(site,link)+'</p>'+
     '<p><img src="'+reader.result+'" alt="タロットの総合鑑定"></p>';
    resolve(new Blob([html],{type:'text/html'}));
   };
   reader.onerror=()=>reject(reader.error);
   reader.readAsDataURL(png);
  });
 }
 const share=button('SNSに共有',()=>copyImage(true));
 const copyText=button('投稿文をコピー',async()=>{
  try{
   await navigator.clipboard.writeText(caption);
   status.textContent='投稿文をコピーしました。SNSの投稿欄に貼り付けてください。';
  }catch{
   captionField.focus();captionField.select();
   status.textContent='投稿文を選択しました。端末のコピー操作でコピーしてください。';
  }
 });
 options.append(captionField,button('画像だけコピー',()=>copyImage(false)),copyText);
 const actions=document.createElement('div');
 actions.className='result-actions';
 actions.append(share,save,button('もう一度占う',start),download);
 share.disabled=save.disabled=true;
 stage.append(actions,status,options,original);
 const scene=pageMotion.signal;
 makeResultImage(title,cards,sections).then(blob=>{
  if(scene.aborted)return;
  png=blob;
  const url=URL.createObjectURL(blob);
  preview.src=url;original.href=url;download.href=url;
  original.hidden=false;share.disabled=save.disabled=false;
  status.textContent='';
  scene.addEventListener('abort',()=>URL.revokeObjectURL(url),{once:true});
 }).catch(()=>{
  if(!scene.aborted)status.textContent='共有画像を作成できませんでした。一つ前に戻り、総合鑑定をもう一度開いてください。';
 });
}

function imageTextLines(ctx,text,width){
 const letters=Array.from(text),lines=[];
 const opening='「『（【〈《',closing='、。，．？！：；」』）】〉》';
 for(let start=0;start<letters.length;){
  let end=start+1;
  while(end<letters.length&&ctx.measureText(letters.slice(start,end+1).join('')).width<=width)end++;
  while(end>start+1&&end<letters.length&&(opening.includes(letters[end-1])||closing.includes(letters[end])))end--;
  lines.push(letters.slice(start,end).join(''));
  start=end;
 }
 return lines;
}

async function makeResultImage(title,cards,sections){
 const images=await Promise.all(cards.map(async card=>{
  const image=new Image();image.src='cards/'+card.id+'.webp';await image.decode();return image;
 }));
 const canvas=document.createElement('canvas');
 const width=canvas.width=1080,margin=48;
 const ctx=canvas.getContext('2d',{alpha:false});
 const serif='Georgia,"Yu Mincho","Hiragino Mincho ProN",serif';
 const sans='"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
 const bodyFont='48px '+sans,lineHeight=70;
 const seven=cards.length===7;
 const positions=seven?[[1,0],[2,3],[0,3],[1,4],[0,1],[2,1],[1,2]]:[[0,0],[1,0],[2,0],[0,1],[1,1]];
 const cardWidth=seven?260:282,cardHeight=Math.round(cardWidth*1.73);
 const columnWidth=(width-2*margin)/3;
 const cardTop=216,captionHeight=92;
 const stepY=(cardHeight+captionHeight+40)/(seven?2:1);
 const lastRow=Math.max(...positions.slice(0,cards.length).map(([,row])=>row));
 const paperTop=Math.ceil(cardTop+lastRow*stepY+cardHeight+captionHeight+36);

 ctx.font=bodyFont;
 let y=paperTop+50;
 const blocks=sections.map(([heading,body])=>{
  const headingY=y;y+=86;
  const paragraphs=body.map(paragraph=>{
   const top=y,lines=imageTextLines(ctx,paragraph,width-2*margin);
   y+=lines.length*lineHeight+24;
   return {top,lines};
  });
  y+=36;
  return {heading,headingY,paragraphs};
 });
 canvas.height=Math.ceil(y);
 ctx.textBaseline='top';
 ctx.imageSmoothingQuality='high';
 const sky=ctx.createLinearGradient(0,0,width,0);
 sky.addColorStop(0,'#1c4146');sky.addColorStop(1,'#0a232d');
 ctx.fillStyle=sky;ctx.fillRect(0,0,width,paperTop);
 ctx.fillStyle='#dfc695';ctx.font='36px '+serif;ctx.fillText('天王星の占い室',margin,35);
 ctx.textAlign='right';ctx.font='36px '+sans;ctx.fillText(cards.length+'枚引き',width-margin,35);
 ctx.textAlign='left';ctx.font='bold 62px '+serif;ctx.fillStyle='#fff6e7';ctx.fillText(title,margin,95);
 ctx.fillStyle='#a89269';ctx.fillRect(margin,178,width-2*margin,2);

 cards.forEach((card,i)=>{
  const [col,row]=positions[i];
  const x=margin+(col+.5)*columnWidth,top=cardTop+row*stepY;
  const image=images[i],scale=Math.min(cardWidth/image.naturalWidth,cardHeight/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.save();ctx.translate(x,top+cardHeight/2);
  if(card.reversed)ctx.rotate(Math.PI);
  ctx.fillStyle='#efdfbd';ctx.fillRect(-w/2-2,-h/2-2,w+4,h+4);
  ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();
  ctx.textAlign='center';ctx.font='32px '+sans;ctx.fillStyle='#e5cfa7';
  ctx.fillText((i+1)+'　'+positionName(i,seven?7:3),x,top+cardHeight+12,columnWidth-8);
  ctx.font='bold 34px '+serif;ctx.fillStyle='#fff6e7';
  ctx.fillText(card.name+'・'+card.sign,x,top+cardHeight+53,columnWidth-8);
 });
 ctx.textAlign='left';ctx.fillStyle='#f5efe3';ctx.fillRect(0,paperTop,width,canvas.height-paperTop);
 for(const {heading,headingY,paragraphs} of blocks){
  ctx.fillStyle='#b89a62';ctx.fillRect(margin,headingY-16,width-2*margin,2);
  ctx.font='bold 54px '+serif;ctx.fillStyle='#163b40';ctx.fillText(heading,margin,headingY);
  ctx.font=bodyFont;ctx.fillStyle='#1d302f';
  for(const {top,lines} of paragraphs){
   lines.forEach((line,i)=>ctx.fillText(line,margin,top+i*lineHeight));
  }
 }
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG encoding failed')),'image/png'));
}
