'use strict';
const wordSegmenter=Intl.Segmenter?new Intl.Segmenter('ja',{granularity:'word'}):null;

function imageTextLines(ctx,text,width){
 if(!text)return [];
 if(english && /\s/.test(text)){
  const lines=[];let line='';
  for(const word of text.split(/\s+/)){
   const next=line?line+' '+word:word;
   if(line&&ctx.measureText(next).width>width){lines.push(line);line='';}
   if(ctx.measureText(word).width>width){
    const parts=imageTextLines(ctx,word,width);
    lines.push(...parts.slice(0,-1));line=parts.at(-1);
   }else line=line?line+' '+word:word;
  }
  if(line)lines.push(line);
  return lines;
 }
 if(ctx.measureText(text).width<=width)return [text];
 const letters=Array.from(text),lines=[];
 const opening='「『（【〈《',closing='、。，．？！：；」』）】〉》ぁぃぅぇぉっゃゅょァィゥェォッャュョー';
 const boundaries=new Set();
 if(wordSegmenter){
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

// Card centres in units of one card width, in reveal order.
function resultSpread(mode,count){
 if(shapedLayouts[mode])return shapedLayouts[mode];
 const pitch=1.10;
 if(mode==='hexagram'){
  const rows=[[1,0],[2,3],[0,3],[1,4],[0,1],[2,1],[1,2]],step=.9;
  return {width:1+2*pitch,height:1.7+4*step,points:rows.map(([x,y])=>[.5+x*pitch,.85+y*step])};
 }
 return {width:1+2*pitch,height:count>3?3.5:1.7,points:Array.from({length:count},(_,i)=>[.5+i%3*pitch,.85+Math.floor(i/3)*1.8])};
}

async function makeResultImage(cards,sections,wide=false,mode,displayWidth=393){
 const article=room.querySelector('.summary-reading');
 const panel=getComputedStyle(article),heading=getComputedStyle(article.querySelector('h2'));
 const body=getComputedStyle(article.lastElementChild.querySelector('p'));
 const muted=getComputedStyle(room.querySelector('.hint')).color;
 const subtitle=room.querySelector('.hint').textContent;
 const images=await Promise.all(cards.map(async card=>{
  const image=cardArtwork(card.id,true);await image.decode();return image;
 }));
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 // Measure in display pixels. The bitmap's resolution is independent of the layout.
 const width=wide?1200:displayWidth,split=wide||width>=640;
 const inset=wide?32:Math.max(14,Math.min(58,width*.042));
 const gap=wide?32:Math.max(18,Math.min(44,width*.038));
 const inner=width-2*inset;
 const headerTitle=local('総合鑑定','Your reading'),brand=local('天王星の占い室','Uranus Tarot');
 const titleSize=wide?28:Math.max(23,Math.min(36,width*.04));
 const headerTop=wide?20:Math.min(32,inset);
 const subSize=wide?15:Math.min(16,Math.max(13,width*.018));
 const font=(size,weight=body.fontWeight)=>weight+' '+size+'px '+body.fontFamily;
 ctx.font=font(subSize);
 const subLines=imageTextLines(ctx,subtitle,inner);
 const subTop=headerTop+Math.ceil(titleSize*1.4);
 const ruleY=subTop+(subLines.length||1)*Math.ceil(subSize*1.4)+12;
 const start=ruleY+(wide?20:gap*.8);
 const spread=resultSpread(mode,cards.length);
 const artWidth=split?Math.min(wide?415:440,inner*(wide ? .37 : .4)):inner;
 const copyX=split?inset+artWidth+gap:inset;
 const copyWidth=width-inset-copyX;
 const artMaxHeight=wide?600-start-inset:mode==='daily'?(split?288:212):Math.min(split?396:360,inner*1.16);
 const cardWidth=Math.min((artWidth-12)/spread.width,(artMaxHeight-8)/spread.height,
  mode==='daily'?(wide?220:165):(wide?172:142));
 const artHeight=cardWidth*spread.height+8;
 const blocks=[];
 const visible=wide&&cards.length>3?sections.slice(0,1):sections;
 let size=wide?23:Math.min(20,Math.max(16,width*.016));
 let leading,headSize,headLeading,paraGap,sectionGap;
 function measure([label,copy],measureWidth){
  ctx.font=font(headSize,heading.fontWeight);
  const titles=imageTextLines(ctx,label,measureWidth);
  ctx.font=font(size);
  const paragraphs=copy.map(p=>p.split('\n').flatMap(line=>imageTextLines(ctx,line,measureWidth)));
  const bodyHeight=paragraphs.reduce((sum,p)=>sum+p.length*leading,0)+Math.max(0,paragraphs.length-1)*paraGap;
  return {titles,paragraphs,bodyHeight,height:titles.length*headLeading+6+bodyHeight};
 }
 let rail,railHeight;
 for(;;){
  leading=Math.ceil(size*(wide?1.38:1.62));headSize=Math.round(size*1.24);
  headLeading=Math.ceil(headSize*1.3);paraGap=Math.ceil(size*(wide ? .42 : .72));
  sectionGap=Math.ceil(size*(wide ? .85 : 1.5));
  rail=visible.map(section=>measure(section,copyWidth));
  railHeight=rail.reduce((sum,b)=>sum+b.height,0)+(rail.length-1)*sectionGap;
  if(!wide||railHeight<=600-start-inset||size<=7)break;
  size-=.5;
 }
 let artTop=start,contentEnd;
 if(wide){
  const available=600-inset-start;
  artTop+=(available-artHeight)/2;
  let y=start+(available-railHeight)/2;
  for(const block of rail){
   blocks.push({...block,x:copyX,y});y+=block.height+sectionGap;
  }
  contentEnd=600;
 }else if(split){
  // Only the opening part shares a row with the spread. Once the cards end,
  // let the remaining sections use the page instead of leaving an empty side column.
  let count=1,used=rail[0].height;
  while(count<rail.length&&(mode==='daily'||used+sectionGap+rail[count].height<=artHeight+28)){
   used+=sectionGap+rail[count].height;
   count++;
  }
  const heroHeight=Math.max(artHeight,used);
  artTop+=(heroHeight-artHeight)/2;
  let y=start+(heroHeight-used)/2;
  for(const block of rail.slice(0,count)){
   blocks.push({...block,x:copyX,y});y+=block.height+sectionGap;
  }
  contentEnd=start+heroHeight;
  for(const [label,copy] of visible.slice(count)){
   const columns=inner>=850&&copy.length>=2;
   const measureWidth=columns?(inner-gap)/2:Math.min(inner,size*47);
   const block=measure([label,copy],measureWidth);
   ctx.font=font(headSize,heading.fontWeight);
   const titles=imageTextLines(ctx,label,inner);
   const y=contentEnd+sectionGap,bodyY=y+titles.length*headLeading+6;
   const first={...block,titles,x:inset,y,bodyY,ruleY:y-sectionGap/2};
   blocks.push(first);
   contentEnd=bodyY+block.bodyHeight;
   if(columns){
    // Break at a paragraph boundary. Read down the left column, then the right.
    let leftHeight=0,bestHeight=Infinity,cut=1;
    for(let i=0;i<block.paragraphs.length-1;i++){
     leftHeight+=block.paragraphs[i].length*leading+(i?paraGap:0);
     const tallest=Math.max(leftHeight,block.bodyHeight-leftHeight-paraGap);
     if(tallest<bestHeight){bestHeight=tallest;cut=i+1;}
    }
    first.paragraphs=block.paragraphs.slice(0,cut);
    blocks.push({titles:[],paragraphs:block.paragraphs.slice(cut),x:inset+measureWidth+gap,y:bodyY,bodyY});
    contentEnd=bodyY+bestHeight;
   }
  }
 }else{
  contentEnd=start+artHeight;
  for(const [i,block] of rail.entries()){
   const y=contentEnd+(i===0?gap:sectionGap);
   blocks.push({...block,x:inset,y,ruleY:i===0?undefined:y-sectionGap/2});
   contentEnd=y+block.height;
  }
 }
 const height=wide?600:Math.ceil(contentEnd+inset+8);
 const scale=wide?1:Math.min(3,8192/width,8192/height,Math.sqrt(16000000/(width*height)));
 canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.ceil(height*scale);
 ctx.scale(canvas.width/width,canvas.height/height);
 ctx.textBaseline='top';ctx.imageSmoothingQuality='high';
 const ground=getComputedStyle(document.body).backgroundColor;
 const sky=ctx.createLinearGradient(0,0,0,start+artHeight);
 sky.addColorStop(0,'#1c4045');sky.addColorStop(1,ground);
 ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
 ctx.font=font(titleSize,'500');ctx.fillStyle=body.color;ctx.fillText(headerTitle,inset,headerTop);
 ctx.font=font(subSize);ctx.fillStyle=muted;
 subLines.forEach((line,i)=>ctx.fillText(line,inset,subTop+i*Math.ceil(subSize*1.4)));
 ctx.textAlign='right';ctx.fillStyle=heading.color;
 ctx.fillText(brand,width-inset,headerTop+Math.round((titleSize-subSize)*.55));ctx.textAlign='left';
 ctx.fillStyle='#728b81';ctx.fillRect(inset,ruleY,inner,1);

 const artLeft=inset+(artWidth-spread.width*cardWidth)/2;
 cards.forEach((card,i)=>{
  const image=images[i],frame=cardFrame(card.id);
  const sw=image.naturalWidth*frame.w,sh=image.naturalHeight*frame.h;
  const fit=Math.min(cardWidth/sw,1.7*cardWidth/sh),w=sw*fit,h=sh*fit;
  const [col,row]=spread.points[i];
  ctx.save();ctx.translate(artLeft+col*cardWidth,artTop+4+row*cardWidth);
  if(mode==='celtic'&&i===1)ctx.rotate(Math.PI/2);
  if(card.reversed)ctx.rotate(Math.PI);
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,w*.022);
  ctx.shadowColor='#091a1f';ctx.shadowBlur=2;ctx.shadowOffsetY=1;
  ctx.fillStyle='#e2ceaa';ctx.fill();ctx.shadowColor='transparent';ctx.clip();
  ctx.drawImage(image,frame.x*image.naturalWidth,frame.y*image.naturalHeight,sw,sh,-w/2,-h/2,w,h);
  ctx.restore();
 });

 for(const block of blocks){
  if(block.ruleY!==undefined){ctx.fillStyle=panel.borderTopColor;ctx.fillRect(inset,block.ruleY,inner,1);}
  ctx.font=font(headSize,heading.fontWeight);ctx.fillStyle=heading.color;
  let y=block.y;
  for(const title of block.titles){ctx.fillText(title,block.x,y);y+=headLeading;}
  y=block.bodyY??(y+6);
  ctx.font=font(size);ctx.fillStyle=body.color;
  for(const paragraph of block.paragraphs){
   for(const line of paragraph){ctx.fillText(line,block.x,y);y+=leading;}
   y+=paraGap;
  }
 }
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image encoding failed')),wide?'image/jpeg':'image/png',.9));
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
