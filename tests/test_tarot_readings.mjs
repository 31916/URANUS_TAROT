import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const readSource = file => readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8');
const common = readSource('readings.js');
function readingEngine(topicFile) {
  return runInNewContext(common + '\n' + readSource(topicFile) +
    '\n({readCard, positionName, interpretPosition, synthesizeReading})');
}
// A fresh visit loads only the user's selected topic.
const engines = {'仕事・学業': readingEngine('work.js'), '恋愛': readingEngine('love.js')};

for (const [topic, spread, roles] of [
  ['仕事・学業', 3, ['past', 'present', 'near', 'obstacle', 'action']],
  ['恋愛', 3, ['past', 'present', 'near', 'obstacle', 'action']],
  ['恋愛', 7, ['past', 'present', 'near', 'action', 'feeling', 'feeling', 'outlook']],
]) {
  const {readCard, interpretPosition, synthesizeReading} = engines[topic];
  test(`${topic} / ${spread}: each card and orientation answers the question for its position`, () => {
    for (let first = 0; first < 22; first++) {
      for (const reversed of [true, false]) {
        const cards = roles.map((_, i) => readCard({id: (first + i) % 22, reversed}, topic));
        roles.forEach((role, i) => {
          const text = interpretPosition(cards, i, spread, topic);
          assert.ok(cards[i].reading[role]);
          assert.ok(text.includes(cards[i].reading[role]));
          if (spread === 3 && i === 4) assert.ok(text.includes(cards[3].reading.obstacle));
          if (spread === 7 && i === 4) assert.match(text, /相手の側/);
          if (spread === 7 && i === 5) assert.match(text, /あなたの胸/);
          assert.doesNotMatch(text, /undefined|null/);
        });
        const sections = synthesizeReading(cards, spread, topic);
        assert.equal(sections.length, 3);
        const narration = [
          ...sections.flat(2),
          ...cards.map((card, i) => card.meaning + interpretPosition(cards, i, spread)),
        ].join('');
        assert.doesNotMatch(narration, /undefined|null/);
        assert.doesNotMatch(narration, /(?:です|でした|ています|ましょう|ません|でしょう|ください)[。！？]/);
      }
    }
  });
}

test('each included position and orientation contributes to the opening, including optional draws', () => {
  const {readCard, positionName, synthesizeReading} = engines['恋愛'];
  for (const length of [3, 4, 5, 7]) {
    const spread = length === 7 ? 7 : 3;
    const picks = Array.from({length}, (_, id) => ({id, reversed: false}));
    function opening(draw) {
      return synthesizeReading(draw.map(p => readCard(p, '恋愛')), spread, '恋愛')[0][1][0];
    }
    const original = opening(picks);
    assert.equal(original.match(/。/g)?.length, 1);
    for (const i of picks.keys()) {
      const turned = picks.map((p, j) => i === j ? {...p, reversed: true} : p);
      assert.notEqual(opening(turned), original);
    }
  }
  assert.equal(positionName(3, 3), '障害となる問題');
  assert.equal(positionName(3, 7), 'アドバイス');
  assert.equal(positionName(4, 3), '解決の糸口');
  assert.equal(positionName(4, 7), '相手の気持ち');
});

test('mixed draws retain the selected cards at every length and the summary stays readable', () => {
  for (const [topic, {readCard, synthesizeReading}] of Object.entries(engines)) {
    for (const length of topic === '恋愛' ? [3, 4, 5, 7] : [3, 4, 5]) {
      const spread = length === 7 ? 7 : 3;
      for (let first = 0; first < 22; first++) {
        const picks = Array.from({length}, (_, i) => ({id: (first + 3 * i) % 22, reversed: i % 2 === 1}));
        const cards = picks.map(pick => readCard(pick, topic));
        const sections = synthesizeReading(cards, spread, topic);
        const opening = sections[0][1][0];
        const paragraphs = sections.slice(1).flatMap(([, body]) => body);
        assert.deepEqual(cards.map(({id, reversed}) => ({id, reversed})), picks);
        assert.equal(opening.match(/[。！？]/g)?.length, 1);
        assert.ok(opening.endsWith('。'));
        assert.doesNotMatch(sections.flat(2).join(''), /undefined|null|。。|、、|今、今は/);
        const positions = cards.map(card =>
          paragraphs.findIndex(text => text.includes(`${card.name}（${card.sign}）`))
        );
        assert.ok(positions.every(index => index >= 0));
        assert.equal(new Set(positions).size, length, 'each spread position starts a separate paragraph');
        for (const [i, card] of cards.entries()) {
          const lines = paragraphs[positions[i]].split('\n');
          assert.equal(lines.length, 2, 'the card and its interpretation share one paragraph with a single line break');
          assert.ok(lines[0].endsWith(`${card.name}（${card.sign}）`));
          assert.match(lines[1], /^[^\s。、]/u);
          const changed = cards.slice();
          changed[i] = readCard({...picks[i], reversed: !card.reversed}, topic);
          assert.notEqual(synthesizeReading(changed, spread, topic)[0][1][0], opening);
        }
      }
    }
  }
});
