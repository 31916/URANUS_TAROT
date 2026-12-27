'use strict';
// An already-open entry page may still use the app script from before sound support.
const tableSounds=typeof cardSounds==='undefined'?null:cardSounds;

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

function deckButton(index,select){
 const card=button('',select,'back');
 card.setAttribute('aria-label',local((index+1)+'番の札','Card '+(index+1)));
 return card;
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
 let frame=0,releaseTimer=0,nextBrush=0;
 function draw(i){
  const pose=poses[i],angle=pose.restAngle+pose.tilt;
  cards[i].style.transform='translate(-50%,-50%) translate3d('+pose.x*100+'cqw,'+pose.y*100+'cqh,0) rotate('+angle+'deg)';
  cards[i].style.setProperty('--rake',(130-angle)+'deg');
 }
 function paint(){
  frame=0;
  if(dirty.size&&contact.size&&performance.now()>=nextBrush){
   tableSounds?.play('brush');
   nextBrush=performance.now()+800;
  }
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
    const a=poses[i],b=poses[j],x=(b.x-a.x)*aspect,y=b.y-a.y;
    if(Math.abs(x)>=spacing||Math.abs(y)>=spacing)continue;
    const gap=Math.hypot(x,y);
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
 const animations=[],landings=[];
 const duration=motionTime(5000);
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
  animations.push(packet.animate(frames,{duration,fill:'both'}));
  if(duration>1)landings.push(setTimeout(()=>tableSounds?.play('stack'),(leave+.17)*duration));
 });
 try{
  if(!await finishMotion(animations))return null;
  if(duration===1)tableSounds?.play('stack');
  return stack;
 }finally{landings.forEach(clearTimeout);}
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
