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
