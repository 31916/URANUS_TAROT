'use strict';
const room=document.querySelector('#room');
const homeContent=Array.from(room.children);
const navigation=document.querySelector('.reading-nav');
const sources=document.currentScript.dataset;
// Older entry pages loaded the English catalogue eagerly and can still
// reference the export-only renderer from before the table split.
if(!sources.table){
 sources.table='table.js';
 sources.image='result-image.js?view=canvas';
 if(english&&typeof englishSummary!=='function')sources.readings='english.js';
}
const bottomBar=document.querySelector('.bottom-bar');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const previousSteps=[];
const scripts=new Map();
const cardArt=new Map();
let pageMotion=new AbortController();
let theme, mode, topic, count, deck, picks, current, choiceLabels;

const cardSounds=setupCardSounds();
function setupCardSounds(){
 const Context=window.AudioContext||window.webkitAudioContext;
 const clips=new Map(),active=new Set();
 let context,output,enabled=true;
 try{enabled=localStorage.getItem('uranus-tarot-sound')!=='off';}catch{}
 const label=local('カードの効果音','Card sounds');
 const toggle=button('',()=>{
  enabled=!enabled;
  try{localStorage.setItem('uranus-tarot-sound',enabled?'on':'off');}catch{}
  update();
  if(enabled)prepare();else stop();
 },'sound-toggle');
 toggle.setAttribute('aria-label',label);
 toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="sound-on" d="M15.5 8a6 6 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14"/><path class="sound-off" d="m16 9 6 6m0-6-6 6"/></svg>';
 function update(){
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.title=label+local(enabled?' オン':' オフ',enabled?' on':' off');
 }
 update();
 if(Context)document.querySelector('header').append(toggle);
 function prepare(){
  if(!enabled||!Context)return;
  try{
   if(!context){
    context=new Context();
    output=context.createGain();output.gain.value=.29;output.connect(context.destination);
   }
   if(context.state!=='running')context.resume().catch(()=>{});
   for(const name of ['brush','stack','turn']){
    if(clips.has(name))continue;
    clips.set(name,null);
    fetch('cards/card-'+name+'.mp3').then(response=>{
     if(!response.ok)throw new Error();
     return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).then(buffer=>clips.set(name,buffer)).catch(()=>clips.delete(name));
   }
  }catch{}
 }
 function stop(){
  for(const source of active)source.stop();
  active.clear();
 }
 function play(name){
  const buffer=clips.get(name);
  if(!enabled||document.hidden||context?.state!=='running'||!buffer)return;
  const source=context.createBufferSource();
  source.buffer=buffer;source.connect(output);active.add(source);
  source.onended=()=>{active.delete(source);source.disconnect();};
  source.start();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 document.addEventListener('click',()=>{
  if(enabled&&context&&context.state!=='running')context.resume().catch(()=>{});
 },true);
 return {prepare,play,stop};
}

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
 const extended=spreads[selectedMode].roles && sources.extended;
 return Promise.all([sources.readings,sources[selectedTheme],extended].filter(Boolean).map(loadScript));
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
 cardSounds.stop();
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
function button(label,action,cls=''){
 const b=document.createElement('button'); b.textContent=label; b.className=cls; b.onclick=action; return b;
}
function readingActions(next,label=local('次の札を開く','Reveal next card'),actionClass='next-action'){
 const row=document.createElement('fieldset');
 row.className='reading-actions';
 row.setAttribute('aria-label',local('鑑定の操作','Reading controls'));
 row.append(button(label,next,actionClass));
 bottomBar.prepend(row);
 return row;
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
 if(mode!=='fork'){openTable();return;}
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
 form.onsubmit=e=>{e.preventDefault();rememberStep();choiceLabels=inputs.map(input=>input.value.trim());openTable();};
 stage.append(form);
}
function openTable(){
 cardSounds.prepare();
 if(typeof shuffle==='function'){shuffle();return;}
 const stage=screen(local('札を時計回りに混ぜる','Shuffle clockwise'));
 const scene=pageMotion.signal;
 loadScript(sources.table).then(()=>{
  if(!scene.aborted)shuffle();
 }).catch(()=>{
  if(!scene.aborted)stage.append(button(local('もう一度読み込む','Try again'),openTable));
 });
}
function spread(){
 loadScript(sources.table).catch(()=>{});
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
 if(current===picks.length-1)loadScript(sources.image).catch(()=>{});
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
 cardSounds.play('turn');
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
 const scene=pageMotion.signal;
 const progress=document.createElement('progress');
 progress.className='result-progress';progress.setAttribute('aria-label',local('鑑定画像を作成中','Preparing the reading image'));
 s.setAttribute('aria-busy','true');s.append(progress);
 loadScript(sources.image).then(()=>{
  if(!scene.aborted)presentResult(s,cards,sections,key,progress);
 }).catch(()=>{
  if(scene.aborted)return;
  s.removeAttribute('aria-busy');
  progress.replaceWith(button(local('画像をもう一度読み込む','Retry loading the image'),summary));
  s.append(button(local('もう一度占う','Read again'),start));
 });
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
 // Start independent requests together on a direct result link.
 loadScript(sources.image).catch(()=>{});
 for(const card of reading.picks)cardArtwork(card.id,true);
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
