// Card IDs follow the illustrated deck. Each orientation has its own readings by topic and position.
const arcana = [
  {
    name: "愚者",
    upright: {
      keywords: "旅立ち・好奇心",
      meaning: "崖の先を見上げる旅人の荷物は、ほんのひと包み。あなたにも、心ひとつで踏み出せる道がある。",
      tone: "open"
    },
    reversed: {
      keywords: "油断・足元",
      meaning: "旅人の目は遠くの空に向いている。胸がはやるときこそ、踏み出す足のすぐ下を見てごらん。",
      tone: "strain"
    }
  },
  {
    name: "魔術師",
    upright: {
      keywords: "着手・技能",
      meaning: "魔術師の卓には、もう道具がそろっている。あなたが形にしたいものにも、今の手でできることがあるはず。",
      tone: "open"
    },
    reversed: {
      keywords: "空回り・見せかけ",
      meaning: "どんなに鮮やかな手つきも、使いどころを違えれば空を切る。何をするために、その道具を手に取ったのだろう。",
      tone: "strain"
    }
  },
  {
    name: "女教皇",
    upright: {
      keywords: "洞察・静けさ",
      meaning: "女教皇の膝には、まだ開ききっていない巻物がある。すぐには言葉にならない思いにも、耳を澄ませてみて。",
      tone: "pause"
    },
    reversed: {
      keywords: "沈黙・思い込み",
      meaning: "胸にしまった問いは、長く抱えるうちに答えと見分けがつかなくなる。あなたが本当に知っているのは、どこまでだろう。",
      tone: "strain"
    }
  },
  {
    name: "女帝",
    upright: {
      keywords: "養育・実り",
      meaning: "女帝の足元で、麦の穂が重たげに揺れている。あなたが心を配ってきたものにも、実りの時が近づいているようだ。",
      tone: "open"
    },
    reversed: {
      keywords: "過保護・消耗",
      meaning: "大切に育てたものほど、つい手を出したくなるもの。少し手を休めたら、自分で伸びようとする芽が見えるかもしれない。",
      tone: "strain"
    }
  },
  {
    name: "皇帝",
    upright: {
      keywords: "秩序・責任",
      meaning: "皇帝が腰を下ろすのは、揺るぎない石の玉座。ここまでは引き受けると決めた、その覚悟があなたの足元を支えている。",
      tone: "open"
    },
    reversed: {
      keywords: "硬直・支配",
      meaning: "かつて安心をくれた決まりが、今は少し窮屈なのかもしれない。守りたいもののために、変えてもよいことは何だろう。",
      tone: "strain"
    }
  },
  {
    name: "教皇",
    upright: {
      keywords: "師・学び",
      meaning: "教皇の言葉に、二人が静かに耳を傾けている。あなたの胸にも、折に触れて思い出す誰かの教えがあるだろうか。",
      tone: "open"
    },
    reversed: {
      keywords: "同調・違和感",
      meaning: "尊敬する人の教えでも、胸のどこかがうなずけないことはある。その小さな違和感に、あなた自身の考えが宿っている。",
      tone: "strain"
    }
  },
  {
    name: "恋人",
    upright: {
      keywords: "共感・選択",
      meaning: "二人の上に、同じ光が降り注いでいる。目の前にいくつか道があるなら、あなたの心はどれに惹かれるだろう。",
      tone: "open"
    },
    reversed: {
      keywords: "迷い・不一致",
      meaning: "違う願いの間で、心が揺れているようだ。誰かの望みに応えようとする前に、自分の願いをそっと聞いてみて。",
      tone: "strain"
    }
  },
  {
    name: "戦車",
    upright: {
      keywords: "前進・統率",
      meaning: "戦車の前にいるのは、色の違う二頭のスフィンクス。行き先を心に定めたとき、別々の力があなたを同じ方へ運んでくれる。",
      tone: "open"
    },
    reversed: {
      keywords: "暴走・不調和",
      meaning: "気持ちはもう先へ進んでいるのに、車輪の向きがそろわない。急ぎたいときほど、何が追いついていないのかを見てごらん。",
      tone: "strain"
    }
  },
  {
    name: "力",
    upright: {
      keywords: "忍耐・信頼",
      meaning: "獅子に添えた手は驚くほど穏やか。怖がるもののそばで静かに待てることも、あなたの強さのひとつ。",
      tone: "open"
    },
    reversed: {
      keywords: "疲労・気負い",
      meaning: "穏やかでいようと、ずいぶん力を使ってきたのかもしれない。支えてきたその手も、ときには休ませていい。",
      tone: "strain"
    }
  },
  {
    name: "隠者",
    upright: {
      keywords: "内省・探究",
      meaning: "隠者の灯が照らすのは、次の一歩が届くところまで。ひとりで静かに考えるうちに、あなたの足元にも道が見えてくる。",
      tone: "pause"
    },
    reversed: {
      keywords: "孤立・閉塞",
      meaning: "同じ問いをひとりでたどっていると、灯の届くところばかり歩いてしまう。誰かの言葉をひとつ、そこへ迎えてみて。",
      tone: "strain"
    }
  },
  {
    name: "運命の輪",
    upright: {
      keywords: "転機・巡り",
      meaning: "自分の手を離れたところでも、輪は回っている。思いがけず開いた道に、あなたの出番があるかもしれない。",
      tone: "open"
    },
    reversed: {
      keywords: "すれ違い・延期",
      meaning: "願った時と、機会が巡ってくる時に、少しずれがあるようだ。次に輪が巡るまでに、手元でできることは何だろう。",
      tone: "strain"
    }
  },
  {
    name: "正義",
    upright: {
      keywords: "公平・判断",
      meaning: "片手に天秤、もう一方の手に剣。両方の言い分に耳を傾けたあとで、あなたはどんな答えを選ぶだろう。",
      tone: "open"
    },
    reversed: {
      keywords: "偏り・早計",
      meaning: "天秤の片側にだけ、重りが載っている。まだ聞けていない方の事情にも、同じだけ場所を空けてみて。",
      tone: "strain"
    }
  },
  {
    name: "吊るされた男",
    upright: {
      keywords: "静観・視点の転換",
      meaning: "逆さにつられた人の顔は、どこか安らか。立ち止まったあなたにだけ、いつもと違う景色が見えるのかもしれない。",
      tone: "pause"
    },
    reversed: {
      keywords: "徒労・我慢",
      meaning: "待ち続けるうちに、何のために待っているのか見えにくくなることがある。あなたが差し出してきた時間にも、目を向けて。",
      tone: "strain"
    }
  },
  {
    name: "死神",
    upright: {
      keywords: "終幕・更新",
      meaning: "白い馬が進む先、遠くの地平に光が差している。ひとつの終わりを見届けたあなたの前に、次の日が明けようとしている。",
      tone: "pause"
    },
    reversed: {
      keywords: "執着・停滞",
      meaning: "もう形が変わり始めても、なじんだものには心が残る。お別れの前に大切にしておきたいものが、まだあるのかもしれない。",
      tone: "strain"
    }
  },
  {
    name: "節制",
    upright: {
      keywords: "調整・融和",
      meaning: "天使は片方の杯から、もう片方へ細く水を注ぐ。あなたにちょうどよい加減も、少しずつ試すうちに見つかるだろう。",
      tone: "open"
    },
    reversed: {
      keywords: "偏重・行き過ぎ",
      meaning: "片方の杯ばかり満ちて、もう片方は乾いている。あなたの時間や心遣いは、今どこに多く注がれているだろう。",
      tone: "strain"
    }
  },
  {
    name: "悪魔",
    upright: {
      keywords: "誘惑・束縛",
      meaning: "二人をつなぐ鎖には、よく見るとゆるみがある。強く惹かれるものほど、自分で選び直せることを忘れやすい。",
      tone: "strain"
    },
    reversed: {
      keywords: "自覚・解放",
      meaning: "自分を縛っていたものに、ようやく名前がつきそうだ。その鎖とどれほど距離を取るか、あなたの手で決めていい。",
      tone: "open"
    }
  },
  {
    name: "塔",
    upright: {
      keywords: "衝撃・発覚",
      meaning: "稲妻が塔を照らし、今まで見えなかったひびが浮かぶ。驚きが去ったあと、何が本当にあなたを支えていたのか見えてくる。",
      tone: "strain"
    },
    reversed: {
      keywords: "予兆・立て直し",
      meaning: "小さなひびには気づいていても、触れるのが怖いことはある。今なら、気になるところからひとつずつ手を入れられそうだ。",
      timeTone: "pause",
      tone: "strain"
    }
  },
  {
    name: "星",
    upright: {
      keywords: "希望・回復",
      meaning: "星の下で、人が水差しを傾け、乾いた土を潤している。遠い願いを見上げるあなたの手元でも、育ち始めているものがある。",
      tone: "open"
    },
    reversed: {
      keywords: "落胆・比較",
      meaning: "遠くの光を見つめていると、足元の小さな芽を見落とすことがある。昨日より少し楽になったことを、ひとつ探してみて。",
      tone: "strain"
    }
  },
  {
    name: "月",
    upright: {
      keywords: "直感・不確かさ",
      meaning: "月明かりの道では、見慣れたものの影まで深くなる。胸がざわめいたら、何を見て、何を想像したのか、そっとたどってみて。",
      tone: "pause"
    },
    reversed: {
      keywords: "判明・整理",
      meaning: "薄明かりの中で、ぼんやりしていたものに輪郭が戻ってくる。気がかりのうち、ひとつはもう手放せるかもしれない。",
      tone: "open"
    }
  },
  {
    name: "太陽",
    upright: {
      keywords: "活力・歓喜",
      meaning: "陽を浴びた子どもは、両腕を大きく広げている。うれしいときは、あなたもその喜びを顔に出していい。",
      tone: "open"
    },
    reversed: {
      keywords: "空元気・小休止",
      meaning: "明るく振る舞おうとするほど、ほんとうの笑顔が遠くなる日もある。今日はあなたがほっとできる日陰を選んでいい。",
      tone: "strain"
    }
  },
  {
    name: "審判",
    upright: {
      keywords: "再起・応答",
      meaning: "ラッパの音に応えて、人々が顔を上げる。もう一度あなたを呼ぶものがあるなら、今だからこそ返せる答えがあるだろう。",
      tone: "open"
    },
    reversed: {
      keywords: "ためらい・自責",
      meaning: "前にうまくいかなかった記憶が、今の呼び声に重なっている。あの頃からあなたが変わったところを、ひとつ思い出して。",
      tone: "strain"
    }
  },
  {
    name: "世界",
    upright: {
      keywords: "完成・統合",
      meaning: "輪の中で踊る人のように、あなたが重ねた歩みもひとつにつながろうとしている。ここまで来た喜びを、ゆっくり味わって。",
      tone: "open"
    },
    reversed: {
      keywords: "未完・足踏み",
      meaning: "輪が閉じるまで、あと少しだけ間がある。何が整ったら晴れやかに終えられるか、その心残りに耳を傾けて。",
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
      return `ひとつ前の「${cards[3].name}」を思い返してみて。${cards[3].reading.obstacle}そこに、この札がひとつの道を示している。${reading.action}`;
    case 'other':
      return `相手の側に立ってこの札を読むと、「${reading.feeling}」という声がそっと聞こえてくる。`;
    case 'self':
      return `あなたの胸にそっと問いかけてみて。「${reading.feeling}」という思いに、どこか心が重なるだろうか。`;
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
  const background = `最初の${cardLabel(past)}に、これまでのあなたの姿が映る。${past.reading.past}今を照らすのは${cardLabel(present)}。${present.reading.present}`;
  const forecast = fourth
    ? `少し先をのぞくと、そこには${cardLabel(near)}。${near.reading.near}`
    : `近い未来に浮かぶのは、${scene}。${cardLabel(near)}が、そんな兆しを伝えている。`;

  const timeline = love ? loveTimeline : workTimeline;
  const turningPoint = timeline[past.timeTone][present.timeTone][near.timeTone];
  if (spread === 7) {
    const other = fifth;
    const otherNeed = other.reading.need;
    const ownNeed = self.reading.need;
    const bond = sharedNeeds[otherNeed][ownNeed] ?? sharedNeeds[ownNeed][otherNeed];
    const opening = `${turningPoint}、${bond}${fourth.reading.step}と、${end.reading.direction}。`;
    const feelings = `相手の心を映す${cardLabel(other)}に耳を澄ますと、「${other.reading.feeling}」という声が聞こえてくる。あなたの心に出たのは${cardLabel(self)}。「${self.reading.feeling}」という言葉は、今のあなたにどう響くだろう。`;
    const guidance = `そんな二人に、${cardLabel(fourth)}がそっと語りかける。${fourth.reading.action}`;
    const outlook = `中央の${cardLabel(end)}に、この先の二人の姿が浮かぶ。${end.reading.outlook}${lovePassage[near.tone][end.tone]}`;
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
      ? `${turningPoint}は、${connectCaution(fourth.reading.caution)}、${fifth.reading.step}ところから始めてみて。`
      : `${turningPoint}は、${fourth.reading.caution}よう、心に留めておいて。`;
    explanation.push(`ここで足元に目を向けて。行く手にあるものを映すのは、${cardLabel(fourth)}。${fourth.reading.obstacle}`);
  } else {
    opening = `${history}、${near.reading.near}`;
  }
  const guidance = fifth
    ? `その壁を前にしたあなたへ、最後の${cardLabel(fifth)}が糸口を示している。${fifth.reading.action}`
    : present.reading.action;
  const reflection = love ? loveReflection : workReflection;
  return [
    [openingTitle, [opening]],
    [fourth ? '時の流れと、その先の課題' : '三枚が描く、これまでとこれから', explanation],
    [closingTitle, [guidance, reflection[near.tone]]]
  ];
}
