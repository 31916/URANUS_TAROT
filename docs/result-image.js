'use strict';
let wordSegmenter;

function imageTextLines(ctx,text,width){
 if(!text)return [];
 if(english && /\s/.test(text)){
  const lines=[];let line='';
  for(const word of text.split(/\s+/)){
   const next=line?line+' '+word:word;
   if(ctx.measureText(next).width<=width){line=next;continue;}
   if(line)lines.push(line);
   if(next===word||ctx.measureText(word).width>width){
    const parts=imageTextLines(ctx,word,width);
    lines.push(...parts.slice(0,-1));line=parts.at(-1);
   }else line=word;
  }
  if(line)lines.push(line);
  return lines;
 }
 if(ctx.measureText(text).width<=width)return [text];
 const letters=Array.from(text),lines=[];
 const opening='「『（【〈《',closing='、。，．？！：；」』）】〉》ぁぃぅぇぉっゃゅょァィゥェォッャュョー';
 const boundaries=new Set();
 if(Intl.Segmenter){
  wordSegmenter??=new Intl.Segmenter('ja',{granularity:'word'});
  let offset=0;
  for(const part of text.split(/(（[正逆]位置）)/u)){
   const words=/^（[正逆]位置）$/u.test(part)?[{segment:part}]:wordSegmenter.segment(part);
   for(const {segment} of words){offset+=Array.from(segment).length;boundaries.add(offset);}
  }
 }
 const canBreak=i=>!opening.includes(letters[i-1])&&!closing.includes(letters[i]);
 for(let start=0;start<letters.length;){
  // Find the longest fitting prefix without measuring it once per character.
  let end=start+1,upper=letters.length;
  while(end<upper){
   const mid=Math.ceil((end+upper)/2);
   if(ctx.measureText(letters.slice(start,mid).join('')).width<=width)end=mid;
   else upper=mid-1;
  }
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

async function drawResultCanvas(cards,sections,wide=false,mode,displayWidth=393){
 // Copy the displayed reading's type hierarchy and colors at a fixed export resolution.
 const article=room.querySelector('.summary-reading');
 const panel=getComputedStyle(article);
 const baseSize=parseFloat(panel.fontSize);
 function type(node){
  const {fontWeight,fontSize,fontFamily,color}=getComputedStyle(node);
  const ratio=parseFloat(fontSize)/baseSize;
  return {font:size=>fontWeight+' '+Math.round(size*ratio)+'px '+fontFamily,color};
 }
 const heading=type(article.querySelector('h2'));
 const body=type(article.lastElementChild.querySelector('p'));
 const family=panel.fontFamily,panelColor=panel.backgroundColor,rule=panel.borderTopColor;
 const muted=getComputedStyle(room.querySelector('.hint')).color;
 const ground=getComputedStyle(document.body).backgroundColor;
 const subtitle=room.querySelector('.hint').textContent;
 const images=await Promise.all(cards.map(async card=>{
  const image=cardArtwork(card.id,true);await image.decode();return image;
 }));
 const canvas=document.createElement('canvas');
 const width=1179; // Coordinate system of the spread.
 const pageWidth=wide?2400:Math.round(displayWidth*3);
 const sideBySide=!wide&&displayWidth>=680;
 // Three-card readings use a column for each section of the full reading.
 const columns=wide&&cards.length===3?[0,752,1696,2400]:null;
 const margin=columns?32:64,panelLeft=wide?1000:sideBySide?Math.round(pageWidth*.34):0,panelWidth=pageWidth-panelLeft;
 const ctx=canvas.getContext('2d',{alpha:false});
 const shape=shapedLayouts[mode];
 const seven=cards.length===7;
 const positions=seven?[[1,0],[2,3],[0,3],[1,4],[0,1],[2,1],[1,2]]:[[0,0],[1,0],[2,0],[0,1],[1,1]];
 const cardWidth=mode==='daily'?358:shape?Math.min(270,1000/shape.width,920/shape.height):seven?186:(cards.length===3?270:218);
 const cardHeight=mode==='celtic'?1.7*cardWidth:Math.round(cardWidth*1.73);
 const columnWidth=Math.min((width-2*margin)/3,cardWidth*1.45),stepY=(cardHeight+20)/(seven?2:1);
 const lastRow=shape?0:Math.max(...positions.slice(0,cards.length).map(([,row])=>row));
 const artWidth=shape?shape.width*cardWidth:2*columnWidth+cardWidth;
 const cardAreaHeight=shape?shape.height*cardWidth:lastRow*stepY+cardHeight;
 const cardTop=wide?0:190;
 const artHeight=Math.ceil(cardTop+cardAreaHeight+(wide?0:40));

 // Fit complete short readings to the fixed X image; full-size reading images grow with the copy.
 let size=wide?46:Math.round(Math.min(54,Math.max(45,displayWidth*.1)));
 const padding=wide?32:42,paragraphGap=columns?20:28;
 const visibleSections=wide&&cards.length>3?sections.slice(0,1):sections;
 let headingHeight,lineHeight,blocks;
 for(;;){
  headingHeight=Math.ceil(size*1.9);lineHeight=Math.ceil(size*(columns?1.4:1.65));
  blocks=visibleSections.map(([label,copy],i)=>{
   const left=columns?columns[i]:panelLeft;
   const measure=(columns?columns[i+1]-left:panelWidth)-2*margin;
   ctx.font=heading.font(size);
   const titles=imageTextLines(ctx,label,measure);
   ctx.font=body.font(size);
   const paragraphs=copy.map(p=>p.split('\n').flatMap(line=>imageTextLines(ctx,line,measure)));
   const lines=paragraphs.reduce((n,p)=>n+p.length,0);
   const height=padding*2+titles.length*headingHeight+lines*lineHeight+(paragraphs.length-1)*paragraphGap;
   return {titles,paragraphs,height,left,measure};
  });
  if(!wide)break;
  const tallest=columns?Math.max(...blocks.map((block,i)=>block.height+(i===0?280:0))):blocks.reduce((n,b)=>n+b.height,0);
  if(tallest<=1112||size<=16)break;
  size-=2;
 }
 const textHeight=blocks.reduce((n,b)=>n+b.height,0);
 const contentTop=172;
 const height=wide?1200:sideBySide?contentTop+Math.max(textHeight,cardAreaHeight*(panelLeft-80)/artWidth+64)+36:artHeight+textHeight+36;
 // Keep the full layout on large displays while bounding the backing bitmap.
 const rasterScale=Math.min(1,8192/pageWidth,8192/height,Math.sqrt(16000000/(pageWidth*height)));
 canvas.width=Math.floor(pageWidth*rasterScale);
 canvas.height=Math.ceil(height*rasterScale);
 ctx.scale(canvas.width/pageWidth,canvas.height/height);
 const panelTop=wide?(height-textHeight)/2:sideBySide?contentTop:artHeight;
 const artPanelWidth=columns?columns[1]:panelLeft;
 const artPanelHeight=columns?Math.min(height-blocks[0].height-64,(artPanelWidth-2*margin)*cardAreaHeight/artWidth):height;
 const artPanelTop=columns?(height-artPanelHeight-blocks[0].height)/2:0;
 ctx.textBaseline='top';
 ctx.imageSmoothingQuality='high';
 const sky=ctx.createLinearGradient(0,0,0,wide?height:artHeight);
 sky.addColorStop(0,'#1b4248');sky.addColorStop(1,ground);
 ctx.fillStyle=sky;ctx.fillRect(0,0,pageWidth,height);
 ctx.save();
 if(wide){
  const scale=Math.min((artPanelWidth-2*margin)/artWidth,(artPanelHeight-(columns?0:88))/cardAreaHeight);
  ctx.translate(artPanelWidth/2,artPanelTop+artPanelHeight/2);ctx.scale(scale,scale);ctx.translate(-width/2,-artHeight/2);
 }else{
  ctx.fillStyle=body.color;ctx.font='500 60px '+family;
  ctx.fillText(local('総合鑑定','Your reading'),margin,35);
  ctx.fillStyle=muted;ctx.font='32px '+family;
  ctx.fillText(subtitle,margin,123);
  ctx.textAlign='right';ctx.font='26px '+family;ctx.fillStyle=heading.color;
  ctx.fillText(local('天王星の占い室','Uranus Tarot'),pageWidth-margin,52);ctx.textAlign='left';
  if(sideBySide){
   const scale=(panelLeft-80)/artWidth;
   ctx.translate(panelLeft/2,contentTop+32);ctx.scale(scale,scale);ctx.translate(-width/2,-cardTop);
  }else{
   ctx.translate(pageWidth/2,0);
   const scale=Math.min(1,(pageWidth-72)/artWidth);
   ctx.translate(0,cardTop);ctx.scale(scale,scale);ctx.translate(-width/2,-cardTop);
  }
 }

 cards.forEach((card,i)=>{
  const [col,row]=shape?shape.points[i]:positions[i];
  const x=width/2+(shape?(col-shape.width/2)*cardWidth:(col-1)*columnWidth);
  const centerY=cardTop+(shape?row*cardWidth:row*stepY+cardHeight/2);
  const image=images[i],frame=cardFrame(card.id);
  // Match the reveal's .art-window: clip a 10:17 face and position the whole
  // image in it. A srcset image's naturalWidth can be density-corrected.
  const w=cardWidth,h=cardWidth*1.7,radius=w*.022;
  ctx.save();ctx.translate(x,centerY);
  if(mode==='celtic'&&i===1)ctx.rotate(Math.PI/2);
  if(card.reversed)ctx.rotate(Math.PI);
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,radius);
  ctx.shadowColor='#04161d';ctx.shadowBlur=8;ctx.shadowOffsetY=3;
  ctx.fillStyle='#e2ceaa';ctx.fill();ctx.shadowColor='transparent';ctx.clip();
  const imageWidth=w/frame.w,imageHeight=h/frame.h;
  ctx.drawImage(image,-w/2-frame.x*imageWidth,-h/2-frame.y*imageHeight,imageWidth,imageHeight);
  ctx.restore();
 });

 ctx.restore();
 if(!wide){
  ctx.fillStyle=panelColor;ctx.strokeStyle=rule;ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(panelLeft+26,panelTop,panelWidth-52,textHeight,10);ctx.fill();ctx.stroke();
 }
 let top=panelTop;
 for(const [i,block] of blocks.entries()){
  const x=block.left+margin;
  if(columns){
   top=i===0?artPanelTop+artPanelHeight:(height-Math.max(...blocks.slice(1).map(b=>b.height)))/2;
   if(i){ctx.fillStyle=rule;ctx.fillRect(block.left,48,2,height-96);}
  }else if(top>panelTop){ctx.fillStyle=rule;ctx.fillRect(x,top,block.measure,2);}
  let lineY=top+padding;
  ctx.font=heading.font(size);ctx.fillStyle=heading.color;
  for(const title of block.titles){ctx.fillText(title,x,lineY);lineY+=headingHeight;}
  ctx.font=body.font(size);ctx.fillStyle=body.color;
  for(const paragraph of block.paragraphs){
   for(const line of paragraph){ctx.fillText(line,x,lineY);lineY+=lineHeight;}
   lineY+=paragraphGap;
  }
  top+=block.height;
 }
 let output=canvas;
 if(wide){
  output=document.createElement('canvas');
  output.width=1200;output.height=600;
  const reduced=output.getContext('2d',{alpha:false});
  reduced.imageSmoothingQuality='high';
  reduced.drawImage(canvas,0,0,output.width,output.height);
 }
 return output;
}

function encodeResult(canvas,type){
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image encoding failed')),type,.9));
}

async function saveShareImage(url,jpeg,signal,onWait){
 let backoff=2000;
 while(!signal.aborted){
  let response;
  try{
   response=await fetch(url,{method:'POST',body:jpeg,credentials:'omit',signal});
  }catch(error){
   if(signal.aborted)throw error;
  }
  if(response?.ok){
   if(response.headers.get('Content-Type')?.startsWith('application/json')){
    const {image}=await response.json();
    if(typeof image==='string'&&/^[0-9a-f]{64}$/.test(image))return image;
   }
   throw new Error('Invalid preview image');
  }
  if(response?.status===409)throw new Error('SHARE_CAPACITY');
  if(response && response.status!==408 && response.status!==429 && response.status<500){
   throw new Error('Preview unavailable');
  }
  const retryAfter=response?.headers.get('Retry-After');
  let delay=backoff;
  if(retryAfter){
   const ms=/^\d+$/.test(retryAfter)?Number(retryAfter)*1000:Date.parse(retryAfter)-Date.now();
   if(Number.isFinite(ms))delay=Math.max(delay,ms);
  }
  delay+=Math.floor(Math.random()*750);
  onWait(Math.ceil(delay/1000));
  await new Promise((resolve,reject)=>{
   signal.throwIfAborted();
   const cancel=()=>{clearTimeout(timer);reject(signal.reason);};
   const timer=setTimeout(()=>{
    signal.removeEventListener('abort',cancel);
    resolve();
   },delay);
   signal.addEventListener('abort',cancel,{once:true});
  });
  backoff=Math.min(60000,backoff*2);
 }
 signal.throwIfAborted();
}

// Also used by reading sessions opened before canvas previews were introduced.
async function makeResultImage(cards,sections,wide,mode,width){
 const canvas=await drawResultCanvas(cards,sections,wide,mode,width);
 return encodeResult(canvas,wide?'image/jpeg':'image/png');
}

function xShareCaption(theme,mode){
 if(!english){
  const name=mode==='hexagram'?'7枚スプレッド（ヘキサグラム）':spreads[mode].name;
  return `「天王星の占い室」で、${themes[theme].name}を${name}でタロット占いました。`;
 }
 if(mode==='daily')return 'I drew a single tarot card at Uranus Tarot for guidance on the day ahead.';
 const spread={
  timeline:'a three-card spread', hexagram:'the seven-card Hexagram spread',
  relation:'the Relationship spread', fork:'the Two Paths spread', celtic:'the Celtic Cross spread'
 }[mode];
 const focus={
  love:'explore my love life', work:'reflect on my work and studies',
  social:'better understand a connection in my life', path:'think through a decision'
 }[theme];
 return `At Uranus Tarot, I used ${spread} to ${focus}.`;
}

function presentResult(stage,cards,sections,key,progress){
 const status=document.createElement('span');
 status.className='share-status';status.setAttribute('role','status');
 function showStatus(copied,label){
  const path=copied?'m4 12 5 5L20 6':'m6 6 12 12M18 6 6 18';
  status.innerHTML='<svg viewBox="0 0 24 24" role="img"><title>'+label+'</title><path d="'+path+'"/></svg>';
 }

 const description=local('選んだカードの配置と向き、総合鑑定の全文','Your spread, card orientations and full reading');
 const original=document.createElement('a');
 original.className='result-original';original.id='result-image';original.hidden=true;
 const enlarged=location.hash==='#result-image';
 original.classList.toggle('enlarged',enlarged);
 original.href='?r='+encodeURIComponent(key)+(enlarged?'':'#result-image');
 if(!enlarged){original.target='_blank';original.rel='noopener';}
 original.setAttribute('aria-label',enlarged?local('総合鑑定の先頭へ','Back to the reading'):local('共有画像を別のタブで拡大','Open the full-size reading in a new tab'));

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
   intent.searchParams.set('text',xShareCaption(theme,mode)+'\n'+resultUrl.href);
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
 stage.append(original,actions);
 const scene=pageMotion.signal;
 const wide=location.hash==='#x-preview';
 let revision=0,objectUrl,lastWidth,resizeTimer;
 const observer=new ResizeObserver(entries=>{
  if(Math.round(entries[0].contentRect.width)===lastWidth)return;
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>render().catch(failed),120);
 });
 scene.addEventListener('abort',()=>{
  clearTimeout(resizeTimer);observer.disconnect();
  if(objectUrl)URL.revokeObjectURL(objectUrl);
 },{once:true});
 function finishLoading(){
  progress.remove();stage.removeAttribute('aria-busy');
 }
 function failed(){
  if(scene.aborted)return;
  finishLoading();
  showStatus(false,local('共有画像の作成失敗','Could not create the image'));
 }
 async function render(){
  const width=Math.max(1,Math.round(stage.getBoundingClientRect().width));
  if(width===lastWidth||scene.aborted)return;
  lastWidth=width;
  const version=++revision;
  const stale=()=>scene.aborted||version!==revision;
  const canvas=await drawResultCanvas(cards,sections,wide,mode,width);
  if(stale())return;
  if(!wide){
   // Display exactly the bitmap that is being copied, before PNG encoding
   // and decoding finish. Keep the native image for saving and dragging.
   canvas.className='result-preview';
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',description);
   original.replaceChildren(canvas);original.hidden=false;
   finishLoading();
   if(version===1){
    share.disabled=false;xShare.disabled=false;
    observer.observe(stage);
    if(enlarged)original.scrollIntoView({block:'start'});
   }
  }
  const encoded=encodeResult(canvas,wide?'image/jpeg':'image/png');
  if(!wide)png=encoded;
  const blob=await encoded;
  if(stale())return;
  const url=URL.createObjectURL(blob);
  const preview=new Image();preview.className='result-preview';preview.alt=description;preview.src=url;
  try{await preview.decode();}catch(error){URL.revokeObjectURL(url);throw error;}
  if(stale()){URL.revokeObjectURL(url);return;}
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=url;
  if(wide){
   preview.id='x-preview';document.body.replaceChildren(preview);
  }else original.replaceChildren(preview);
 }
 render().catch(failed);
}
