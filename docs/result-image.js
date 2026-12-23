'use strict';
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

async function makeResultImage(cards,sections,wide=false,mode){
 // Copy the displayed reading's type hierarchy and colors at a fixed export resolution.
 const article=room.querySelector('.summary-reading');
 const panel=getComputedStyle(article);
 const baseSize=parseFloat(panel.fontSize);
 function type(node){
  const {fontWeight,fontSize,fontFamily,color}=getComputedStyle(node);
  const ratio=parseFloat(fontSize)/baseSize;
  return {font:size=>fontWeight+' '+Math.round(size*ratio)+'px '+fontFamily,color};
 }
 const heading=type(article.querySelector('h2')),lead=type(article.querySelector('p'));
 const body=type(article.lastElementChild.querySelector('p'));
 const family=panel.fontFamily,panelColor=panel.backgroundColor,rule=panel.borderTopColor;
 const muted=getComputedStyle(room.querySelector('.hint')).color;
 const ground=getComputedStyle(document.body).backgroundColor;
 const subtitle=room.querySelector('.hint').textContent;
 const images=await Promise.all(cards.map(async card=>{
  const image=cardArtwork(card.id,true);await image.decode();return image;
 }));
 const canvas=document.createElement('canvas');
 // One portrait iPhone 15 frame for every spread and every source screen.
 const width=1179,height=canvas.height=wide?1200:2556;
 canvas.width=wide?2400:width;
 const margin=64,panelLeft=wide?956:0,panelWidth=canvas.width-panelLeft,measure=panelWidth-2*margin;
 const ctx=canvas.getContext('2d',{alpha:false});
 const segmenter=Intl.Segmenter?new Intl.Segmenter('ja',{granularity:'word'}):null;
 const shape=shapedLayouts[mode];
 const seven=cards.length===7;
 const positions=seven?[[1,0],[2,3],[0,3],[1,4],[0,1],[2,1],[1,2]]:[[0,0],[1,0],[2,0],[0,1],[1,1]];
 const cardWidth=shape?Math.min(270,1000/shape.width,920/shape.height):seven?186:(cards.length===3?270:218);
 const cardHeight=mode==='celtic'?1.7*cardWidth:Math.round(cardWidth*1.73);
 const columnWidth=Math.min((width-2*margin)/3,cardWidth*1.45),stepY=(cardHeight+20)/(seven?2:1);
 const lastRow=shape?0:Math.max(...positions.slice(0,cards.length).map(([,row])=>row));
 const cardTop=190,artHeight=Math.ceil(cardTop+(shape?shape.height*cardWidth:lastRow*stepY+cardHeight)+40);
 const panelTop=wide?36:artHeight;
 const panelHeight=height-36-panelTop;
 function layout(size){
  const padding=Math.round(size*.8),headingSpace=Math.round(size*2);
  const paragraphGap=Math.round(size*.65);
  const blocks=sections.map(([label,copy],i)=>{
   const text=i===0?lead:body,lineHeight=Math.round(size*(i===0?1.86:1.65));
   ctx.font=text.font(size);
   const paragraphs=copy.map(paragraph=>
    paragraph.split('\n').flatMap(line=>imageTextLines(ctx,line,measure,segmenter))
   );
   const lineCount=paragraphs.reduce((total,lines)=>total+lines.length,0);
   const height=padding*2+headingSpace+lineCount*lineHeight+(paragraphs.length-1)*paragraphGap;
   return {label,text,lineHeight,paragraphs,height};
  });
  return {blocks,padding,headingSpace,paragraphGap,height:blocks.reduce((total,b)=>total+b.height,0)};
 }
 // Measure the actual wrapped paragraphs before drawing any text.
 let size=1,limit=46,reading;
 while(size<limit){
  const candidate=Math.ceil((size+limit)/2),measured=layout(candidate);
  if(measured.height<=panelHeight){size=candidate;reading=measured;}
  else limit=candidate-1;
 }
 reading??=layout(size);
 const extraPadding=(panelHeight-reading.height)/(2*reading.blocks.length);
 ctx.textBaseline='top';
 ctx.imageSmoothingQuality='high';
 ctx.fillStyle=ground;ctx.fillRect(0,0,canvas.width,height);
 ctx.save();
 if(wide){
  const scale=Math.min(panelLeft/width,height/artHeight);
  ctx.translate((panelLeft-width*scale)/2,(height-artHeight*scale)/2);ctx.scale(scale,scale);
 }
 const sky=ctx.createLinearGradient(0,0,0,artHeight);
 sky.addColorStop(0,'#1b4248');sky.addColorStop(1,ground);
 ctx.fillStyle=sky;ctx.fillRect(0,0,width,artHeight);
 ctx.fillStyle=body.color;ctx.font='500 60px '+family;
 ctx.fillText('総合鑑定',margin,35);
 ctx.fillStyle=muted;ctx.font='32px '+family;
 ctx.fillText(subtitle,margin,123);
 ctx.textAlign='right';ctx.font='26px '+family;ctx.fillStyle=heading.color;
 ctx.fillText('天王星の占い室',width-margin,52);ctx.textAlign='left';

 cards.forEach((card,i)=>{
  const [col,row]=shape?shape.points[i]:positions[i];
  const x=width/2+(shape?(col-shape.width/2)*cardWidth:(col-1)*columnWidth);
  const centerY=cardTop+(shape?row*cardWidth:row*stepY+cardHeight/2);
  const image=images[i],scale=Math.min(cardWidth/image.naturalWidth,cardHeight/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.save();ctx.translate(x,centerY);
  if(mode==='celtic'&&i===1)ctx.rotate(Math.PI/2);
  if(card.reversed)ctx.rotate(Math.PI);
  ctx.shadowColor='#04161d';ctx.shadowBlur=10;ctx.shadowOffsetY=3;
  ctx.fillStyle='#e2ceaa';
  if(mode==='celtic')ctx.fillRect(-cardWidth/2,-cardHeight/2,cardWidth,cardHeight);
  else ctx.fillRect(-w/2-1,-h/2-1,w+2,h+2);
  ctx.shadowColor='transparent';
  ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();
 });

 ctx.restore();ctx.translate(panelLeft,0);
 ctx.fillStyle=panelColor;ctx.strokeStyle=rule;ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(26,panelTop,panelWidth-52,panelHeight,10);ctx.fill();ctx.stroke();
 let top=panelTop;
 for(const block of reading.blocks){
  if(top>panelTop){ctx.fillStyle=rule;ctx.fillRect(margin,top,measure,2);}
  const headingY=top+reading.padding+extraPadding;
  ctx.font=heading.font(size);ctx.fillStyle=heading.color;ctx.fillText(block.label,margin,headingY);
  ctx.font=block.text.font(size);ctx.fillStyle=block.text.color;
  let lineY=headingY+reading.headingSpace;
  for(const paragraph of block.paragraphs){
   for(const line of paragraph){ctx.fillText(line,margin,lineY);lineY+=block.lineHeight;}
   lineY+=reading.paragraphGap;
  }
  top+=block.height+2*extraPadding;
 }
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG encoding failed')),'image/png'));
}

async function waitForShareImage(url,signal,onWait){
 let backoff=2000;
 while(!signal.aborted){
  let response;
  try{
   response=await fetch(url,{method:'HEAD',signal});
  }catch(error){
   if(signal.aborted)throw error;
  }
  if(response?.ok){
   if(response.headers.get('Content-Type')?.startsWith('image/jpeg'))return;
   throw new Error('Invalid preview image');
  }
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
