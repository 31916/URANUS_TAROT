// Card IDs follow the illustrated deck. Each orientation has its own readings by topic and position.
const arcana = [
  {
    name: "愚者",
    upright: {
      keywords: "旅立ち・好奇心",
      meaning: "旅人が崖の先へ顔を向ける姿には、経験がなくても踏み出せる身軽さがあります。",
      tone: "open"
    },
    reversed: {
      keywords: "油断・足元",
      meaning: "視線が遠くへ向くぶん、すぐ足元にある条件を見落としやすい状態です。",
      tone: "strain"
    }
  },
  {
    name: "魔術師",
    upright: {
      keywords: "着手・技能",
      meaning: "卓に並ぶ道具は、すでにある知識や技術を使って考えを形にする力を示します。",
      tone: "open"
    },
    reversed: {
      keywords: "空回り・見せかけ",
      meaning: "道具を扱う手つきばかりが目立ち、意図したことと実際の働きがかみ合わない状態です。",
      tone: "strain"
    }
  },
  {
    name: "女教皇",
    upright: {
      keywords: "洞察・静けさ",
      meaning: "巻物を膝に置いて座る人物は、すぐには言葉にせず、静かに見極める知性を表します。",
      tone: "pause"
    },
    reversed: {
      keywords: "沈黙・思い込み",
      meaning: "胸の内にしまった疑問が、確かめる機会を得られず思い込みに変わりやすい状態です。",
      tone: "strain"
    }
  },
  {
    name: "女帝",
    upright: {
      keywords: "養育・実り",
      meaning: "実った麦は、手をかけたものが自ら育ち、実りを返すまでの豊かな時間を映しています。",
      tone: "open"
    },
    reversed: {
      keywords: "過保護・消耗",
      meaning: "育てたいという思いが強くなり、手をかける側にも受ける側にも余裕がなくなっています。",
      tone: "strain"
    }
  },
  {
    name: "皇帝",
    upright: {
      keywords: "秩序・責任",
      meaning: "石の玉座は、境界を定め、引き受けた責任を守り抜く安定感を示します。",
      tone: "open"
    },
    reversed: {
      keywords: "硬直・支配",
      meaning: "安定を支えた決まりが硬くなり、事情に合わせて変える自由が狭まっています。",
      tone: "strain"
    }
  },
  {
    name: "教皇",
    upright: {
      keywords: "師・学び",
      meaning: "二人の聞き手に向き合う姿は、信頼する人から知恵や価値観を受け継ぐ場面です。",
      tone: "open"
    },
    reversed: {
      keywords: "同調・違和感",
      meaning: "教わった価値観と自分の実感との間に隔たりがあり、従うだけでは納得しきれない状態です。",
      tone: "strain"
    }
  },
  {
    name: "恋人",
    upright: {
      keywords: "共感・選択",
      meaning: "向き合う二人には、心が惹かれるものを自分の意思で選び取るという主題が重なります。",
      tone: "open"
    },
    reversed: {
      keywords: "迷い・不一致",
      meaning: "気持ちや価値観がそろわず、何を選ぶか決めかねて心が揺れる状態です。",
      tone: "strain"
    }
  },
  {
    name: "戦車",
    upright: {
      keywords: "前進・統率",
      meaning: "異なる二頭を前にした御者は、ばらばらの力を一つの進路に集める意志を象徴します。",
      tone: "open"
    },
    reversed: {
      keywords: "暴走・不調和",
      meaning: "進もうとする勢いに調整が追いつかず、速さや向きにずれが生じています。",
      tone: "strain"
    }
  },
  {
    name: "力",
    upright: {
      keywords: "忍耐・信頼",
      meaning: "獅子にそっと手を添える姿は、力ずくで従わせず、時間をかけて信頼を育てる強さを示します。",
      tone: "open"
    },
    reversed: {
      keywords: "疲労・気負い",
      meaning: "こらえ続けた疲れや気負いのために、いつもの穏やかさを保ちにくい状態です。",
      tone: "strain"
    }
  },
  {
    name: "隠者",
    upright: {
      keywords: "内省・探究",
      meaning: "隠者の灯が照らすのはすぐ先の足場です。一人で考える時間に、自分なりの答えを見いだす札です。",
      tone: "pause"
    },
    reversed: {
      keywords: "孤立・閉塞",
      meaning: "一人で深く考える時間が長引き、外から別の見方を取り入れにくくなっています。",
      tone: "strain"
    }
  },
  {
    name: "運命の輪",
    upright: {
      keywords: "転機・巡り",
      meaning: "巡る輪は、自分だけでは決められない時機や、偶然が開く機会を表します。",
      tone: "open"
    },
    reversed: {
      keywords: "すれ違い・延期",
      meaning: "望んでいる時機と外の条件がかみ合わず、物事の進み方にずれが生じています。",
      tone: "strain"
    }
  },
  {
    name: "正義",
    upright: {
      keywords: "公平・判断",
      meaning: "天秤と剣は、双方の事情を量ることと、そのうえで判断を引き受けることを表します。",
      tone: "open"
    },
    reversed: {
      keywords: "偏り・早計",
      meaning: "天秤の片側に重みが寄るように、自分に見えている事情だけで判断しやすい状態です。",
      tone: "strain"
    }
  },
  {
    name: "吊るされた男",
    upright: {
      keywords: "静観・視点の転換",
      meaning: "逆さにつられていても表情は穏やかです。動きを止めたからこそ得られる別の視点を表します。",
      tone: "pause"
    },
    reversed: {
      keywords: "徒労・我慢",
      meaning: "待つことに意味を見いだしにくく、費やしてきた時間や我慢が重く感じられる状態です。",
      tone: "strain"
    }
  },
  {
    name: "死神",
    upright: {
      keywords: "終幕・更新",
      meaning: "地平に差す光とともに進む騎士は、一つの形が終わり、次の段階が始まる節目を示します。",
      tone: "pause"
    },
    reversed: {
      keywords: "執着・停滞",
      meaning: "変化が始まっていても、慣れ親しんだものへの思いが強く、区切りをつけにくい状態です。",
      tone: "strain"
    }
  },
  {
    name: "節制",
    upright: {
      keywords: "調整・融和",
      meaning: "二つの杯の間を流れる水は、異なるものを少しずつ合わせ、無理のない配分を探る働きです。",
      tone: "open"
    },
    reversed: {
      keywords: "偏重・行き過ぎ",
      meaning: "片方へ多く注ぎすぎるように、時間や気持ちの配分が偏り、調整が難しくなっています。",
      tone: "strain"
    }
  },
  {
    name: "悪魔",
    upright: {
      keywords: "誘惑・束縛",
      meaning: "鎖でつながれた二人は、強い魅力や習慣が、いつしか選択の自由を狭める様子を映しています。",
      tone: "strain"
    },
    reversed: {
      keywords: "自覚・解放",
      meaning: "自分を縛っていたものの正体が見え、距離の取り方を選び直せる兆しです。",
      tone: "open"
    }
  },
  {
    name: "塔",
    upright: {
      keywords: "衝撃・発覚",
      meaning: "稲妻に打たれた塔は、当然だと思っていた土台が揺らぎ、隠れていた問題が表に出る瞬間を映します。",
      tone: "strain"
    },
    reversed: {
      keywords: "予兆・立て直し",
      meaning: "崩れそうな箇所には気づいていても、大きく変わることへのためらいが残る状態です。",
      timeTone: "pause",
      tone: "strain"
    }
  },
  {
    name: "星",
    upright: {
      keywords: "希望・回復",
      meaning: "星明かりの下で水を注ぐ姿は、先に希望を見ながら、今あるものを静かに養う心を表します。",
      tone: "open"
    },
    reversed: {
      keywords: "落胆・比較",
      meaning: "思い描いた理想が遠く見え、手元にある良さや回復の兆しを受け取りにくくなっています。",
      tone: "strain"
    }
  },
  {
    name: "月",
    upright: {
      keywords: "直感・不確かさ",
      meaning: "月明かりに浮かぶ道の輪郭は曖昧です。直感が働く一方で、感じたことと事実が混ざりやすい札です。",
      tone: "pause"
    },
    reversed: {
      keywords: "判明・整理",
      meaning: "曖昧だったものに輪郭が現れ、取り越し苦労と実際に確かめたいことが分かれ始める状態です。",
      tone: "open"
    }
  },
  {
    name: "太陽",
    upright: {
      keywords: "活力・歓喜",
      meaning: "陽を浴びて駆ける子どもは、喜びや活力を隠す必要のない、のびやかな状態を表します。",
      tone: "open"
    },
    reversed: {
      keywords: "空元気・小休止",
      meaning: "明るくあろうとする気持ちが先に立ち、楽しさを自然に感じる余裕が薄れている状態です。",
      tone: "strain"
    }
  },
  {
    name: "審判",
    upright: {
      keywords: "再起・応答",
      meaning: "ラッパの音に応じて立ち上がる人々は、過去の経験を携えて再び呼びかけに応じる姿です。",
      tone: "open"
    },
    reversed: {
      keywords: "ためらい・自責",
      meaning: "過去に受けた評価や後悔が残り、いま届いている呼びかけに応えにくい状態です。",
      tone: "strain"
    }
  },
  {
    name: "世界",
    upright: {
      keywords: "完成・統合",
      meaning: "輪の中で踊る姿は、別々に積み重ねてきたものがつながり、一つのまとまりに達する充実を表します。",
      tone: "open"
    },
    reversed: {
      keywords: "未完・足踏み",
      meaning: "完成の輪を閉じるにはまだ何かが残り、一区切りつけたい気持ちとためらいが同居しています。",
      tone: "pause"
    }
  }
];

const spreadRoles = {
  3: ['past', 'present', 'near', 'obstacle', 'remedy'],
  7: ['past', 'present', 'near', 'advice', 'other', 'self', 'outlook']
};
const positionTitles = {
  past: '過去', present: '現在', near: '近い未来', obstacle: '障害となる問題', remedy: '解決の糸口',
  advice: 'アドバイス', other: '相手の気持ち', self: '自分の気持ち', outlook: '最終予想'
};

function positionName(index, spread) {
  return positionTitles[spreadRoles[spread][index]];
}

function readCard(pick, topic) {
  const {id, reversed} = pick;
  const card = arcana[id];
  const orientation = reversed ? 'reversed' : 'upright';
  const sense = card[orientation];
  const readings = topic === '恋愛' ? loveReadings : workReadings;
  return {
    id, reversed, name: card.name, sign: reversed ? '逆位置' : '正位置',
    keywords: sense.keywords, meaning: sense.meaning, tone: sense.tone, timeTone: sense.timeTone ?? sense.tone,
    reading: readings[card.name][orientation]
  };
}

function interpretPosition(cards, index, spread) {
  const reading = cards[index].reading;
  const role = spreadRoles[spread][index];
  switch (role) {
    case 'advice':
      return reading.action;
    case 'remedy':
      return `先ほどの「${cards[3].name}」が示したのは、こんな心配でした。${cards[3].reading.obstacle}${reading.action}`;
    case 'other':
      return `相手の側から見ると、「${reading.feeling}」という気持ちに近いのかもしれません。`;
    case 'self':
      return `あなたの胸には「${reading.feeling}」という思いがあるのかもしれません。`;
    default:
      return reading[role];
  }
}

// Each caution is an authored negative verb phrase. Its connective form keeps the obstacle
// and remedy in one sentence without claiming that one necessarily causes the other.
function connectCaution(caution) {
  return caution.endsWith('しない') ? caution.slice(0, -3) + 'せず' : caution.slice(0, -2) + 'ず';
}

function cardLabel(card) {
  return `${card.name}（${card.sign}）`;
}

function synthesizeReading(cards, spread, topic) {
  const [past, present, near, fourth, fifth, self, end] = cards;
  const love = topic === '恋愛';
  const history = past.reading.before + present.reading.now;
  const scene = near.reading.scene;
  const openingTitle = love ? '恋のゆくえ' : '仕事と学びの兆し';
  const closingTitle = love ? 'この恋に向き合うあなたへ' : '次の一歩を選ぶあなたへ';
  const background = `過去に出たのは${cardLabel(past)}です。${past.reading.past}現在を映すのは${cardLabel(present)}。${present.reading.present}`;
  const forecast = fourth
    ? `近い未来には${cardLabel(near)}が出ています。${near.reading.near}`
    : `近い未来の${cardLabel(near)}が示しているのは、${scene}です。`;

  const timeline = love ? loveTimeline : workTimeline;
  const turningPoint = timeline[past.timeTone][present.timeTone][near.timeTone];
  if (spread === 7) {
    const other = fifth;
    const otherNeed = other.reading.need;
    const ownNeed = self.reading.need;
    const bond = sharedNeeds[otherNeed][ownNeed] ?? sharedNeeds[ownNeed][otherNeed];
    const opening = `${turningPoint}、${bond}${fourth.reading.step}ことが、${end.reading.direction}。`;
    const feelings = `相手の気持ちに出た${cardLabel(other)}を言葉にするなら、「${other.reading.feeling}」。あなた自身を映す${cardLabel(self)}からは、「${self.reading.feeling}」という声が聞こえます。`;
    const guidance = `そんな二人への助言に出たのは、${cardLabel(fourth)}です。${fourth.reading.action}`;
    const outlook = `その先の二人を映すのは、中央の${cardLabel(end)}です。${end.reading.outlook}${lovePassage[near.tone][end.tone]}`;
    return [
      [openingTitle, [opening]],
      ['七枚に映る、ふたりの心模様', [background, forecast, feelings]],
      [closingTitle, [guidance, outlook]]
    ];
  }

  const explanation = [background, forecast];
  let opening;
  if (fourth) {
    opening = fifth
      ? `${turningPoint}は、${connectCaution(fourth.reading.caution)}、${fifth.reading.step}ところから始めてみましょう。`
      : `${turningPoint}は、${fourth.reading.caution}よう気をつけてください。`;
    explanation.push(`ここで気に留めたいのが、障害の位置に出た${cardLabel(fourth)}です。${fourth.reading.obstacle}`);
  } else {
    opening = `${history}、${near.reading.near}`;
  }
  const guidance = fifth
    ? `その壁を越える糸口として、最後に${cardLabel(fifth)}が出ました。${fifth.reading.action}`
    : present.reading.action;
  const reflection = love ? loveReflection : workReflection;
  return [
    [openingTitle, [opening]],
    [fourth ? '時の流れと、その先の課題' : '三枚が描く、これまでとこれから', explanation],
    [closingTitle, [guidance, reflection[near.tone]]]
  ];
}
