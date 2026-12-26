'use strict';
const english=typeof document!=='undefined' && document.documentElement?.lang==='en';
function local(ja,en){return english?en:ja;}

// Insets measured to the printed border, in pixels of each 480px-wide scan.
// A narrow paper margin is kept outside the ink, including the card title.
const scanInsets=[
 [805,16,15,22,34],[832,10,0,19,41],[825,8,13,18,38],[821,9,13,16,37],
 [825,15,18,12,31],[827,9,15,17,33],[821,15,5,13,36],[829,10,15,17,36],
 [827,10,8,22,26],[821,14,11,13,32],[835,10,12,13,36],[827,9,10,14,32],
 [844,5,14,12,24],[829,7,13,20,33],[833,6,11,14,41],[846,9,5,11,42],
 [831,3,13,19,40],[827,6,4,14,44],[829,13,8,17,34],[827,8,13,17,40],
 [827,9,7,14,29],[829,11,9,13,36]
];
function cardFrame(id){
 const [height,left,top,right,bottom]=scanInsets[id];
 return {x:left/480,y:top/height,w:(480-left-right)/480,h:(height-top-bottom)/height};
}

const spreads = {
 timeline: {
  name:local('3枚スプレッド','Three-card spread'), size:3,
  title:local('これまでと、これからを知りたい','Follow a situation through time'),
  detail:local('過去・現在・近い未来をたどり、次の一歩を読む。','Read the past, the present and the near future.'),
  points:[[40,50],[80,50],[120,50]]
 },
 hexagram: {
  name:local('7枚ヘキサグラム','Hexagram'), size:7,
  title:local('ふたりの気持ちを知りたい','Explore a relationship'),
  detail:local('恋の流れにふたりの心を重ね、向き合い方と恋の行く先を読む。','Seven cards connect your feelings, the other person’s perspective and a possible direction.'),
  points:[[80,14],[119,71],[41,71],[80,90],[41,33],[119,33],[80,52]]
 },
 relation: {
  name:local('関係を読む3枚','Relationship spread'), size:3,
  title:local('相手との関わり方を考えたい','Understand a connection'),
  detail:local('大切にしたいこと、二人の間で起きていること、次の関わり方を読む。','Explore what matters to you, what happens between you and how to approach the next conversation.'),
  points:[[32,62],[80,30],[128,62]],
  roles:local(['大切にしたいこと','二人の間で起きていること','次の関わり方'],['What matters to you','Between you','Your next conversation'])
 },
 fork: {
  name:local('二者択一','Two paths'), size:5,
  title:local('二つの道を比べたい','Compare two choices'),
  detail:local('それぞれの道の入口と少し先を見て、自分の選ぶ基準を探す。','Trace each path from its first step to what might follow.'),
  points:[[80,82],[54,52],[30,21],[106,52],[130,21]],
  roles:local(['選ぶときの軸','Aを選んだ直後','Aの少し先','Bを選んだ直後','Bの少し先'],['Your deciding principle','First steps on A','Further along A','First steps on B','Further along B'])
 },
 celtic: {
  name:local('ケルト十字','Celtic Cross'), size:10,
  title:local('悩みの背景まで知りたい','Look at the wider picture'),
  detail:local('望みと現実、自分と周囲を照らし合わせ、今の道の行く先を読む。','Ten cards explore what is happening, what lies beneath it and where it may lead.'),
  points:[[62,52],[62,52],[62,17],[62,88],[28,52],[99,52],[140,88],[140,63],[140,38],[140,13]],
  roles:local(['今の状況','交差する課題','目指していること','事の土台','過ぎつつある影響','近い未来','自分の立場','周囲の状況','期待と不安','今のまま進んだ先'],['The situation','The crossing influence','Your aim','The foundation','The receding past','The near future','Your part','Your surroundings','Hopes and fears','The likely direction'])
 },
 daily: {
  name:local('ワンオラクル','Daily card'), size:1,
  title:local('今日の一枚','Draw a card for today'),
  detail:local(undefined,'A focus, a moment to notice and a practical step.'),
  points:[[80,50]],
  roles:local(['今日の一枚'],['Today’s focus'])
 }
};
const themes = {
 work:{name:local('仕事・学業','Work & study'), modes:['timeline','celtic']},
 love:{name:local('恋愛','Love'), modes:['timeline','hexagram','celtic']},
 social:{name:local('人間関係','Relationships'), modes:['relation','celtic']},
 path:{name:local('進路・人生の選択','Life choices'), modes:['fork','celtic']},
 daily:{name:local('今日の一枚','Daily card'), modes:['daily']}
};

// Coordinates in card widths. The table, the reveal and the exported image use the same map.
const shapedLayouts = {
 daily:{width:1,height:1.7,points:[[.5,.85]]},
 relation:{width:3.5,height:2.65,points:[[.5,1.8],[1.75,.85],[3,1.8]]},
 fork:{width:4.9,height:4.75,points:[[2.45,3.9],[1.43,2.38],[.5,.85],[3.47,2.38],[4.4,.85]]},
 celtic:{width:5.65,height:7.25,points:[[2,3.64],[2,3.64],[2,1.46],[2,5.8],[.5,3.64],[3.52,3.64],[5.14,6.4],[5.14,4.55],[5.14,2.7],[5.14,.85]]}
};

function modeForDraw(theme,n){
 if(!Object.hasOwn(themes,theme))return null;
 return themes[theme].modes.find(mode=>spreads[mode].size===n || (mode==='timeline' && [4,5].includes(n)))||null;
}
function choiceTitle(labels,i){return labels[i] || (i===0?local('選択肢A','Choice A'):local('選択肢B','Choice B'));}
function roleTitle(mode,index,labels){
 if(mode==='fork' && index>0){
  const name=choiceTitle(labels,index<3?0:1);
  if(english)return name+(index%2?' — first steps':' — further ahead');
  return '「'+name+'」'+(index%2?'を選んだ直後':'の少し先');
 }
 return spreads[mode].roles?.[index] ?? positionName(index,spreads[mode].size);
}
function makeResultKey(theme,picks,labels){
 const key=[theme,...picks.map(p=>p.id+(p.reversed?'r':'u'))].join('.');
 if(!labels.some(Boolean))return key;
 return key+'~'+labels.map(value=>Array.from(new TextEncoder().encode(value),n=>n.toString(16).padStart(2,'0')).join('')).join('~');
}
function parseResultKey(key){
 if(key.length>560)return null;
 const [draw,...encoded]=key.split('~');
 const [theme,...tokens]=draw.split('.');
 const mode=modeForDraw(theme,tokens.length);
 if(!mode || !tokens.every(t=>/^(?:[0-9]|1[0-9]|2[01])[ur]$/.test(t)))return null;
 const picks=tokens.map(t=>({id:Number(t.slice(0,-1)),reversed:t.endsWith('r'),turns:0}));
 if(new Set(picks.map(p=>p.id)).size!==picks.length)return null;
 let labels=['',''];
 if(encoded.length){
  if(mode!=='fork'||encoded.length!==2||!encoded.every(s=>/^(?:[0-9a-f]{2}){0,120}$/.test(s)))return null;
  try{labels=encoded.map(s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16))));}catch{return null;}
  if(labels.some(s=>s.length>30||/[\u0000-\u001f\u007f]/u.test(s)))return null;
 }
 return {theme,mode,labels,picks};
}
