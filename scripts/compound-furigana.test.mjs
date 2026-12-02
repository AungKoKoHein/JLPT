import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { annotateKanjiFurigana } from '../src/kanjiFurigana.js';
import { kanjiExampleText } from '../src/kanjiContent.js';
import { vocabularyText } from '../src/vocabularyText.js';
import { practiceText } from '../src/practiceText.js';
import { displayKanji, hideReadings } from '../src/studyText.js';

test('再起動 is saikidou in plain, authored and previously corrupted content', () => {
  for (const text of ['再起動する', '再（さい）起動（きどう）する', '再（さい）起（お）動（きどう）する']) {
    assert.equal(annotateKanjiFurigana(text), '再起動（さいきどう）する');
    assert.equal(vocabularyText(text, true), '再起動（さいきどう）する');
    assert.equal(practiceText(text, true), '再起動（さいきどう）する');
    assert.equal(vocabularyText(text, false, false), 'さいきどうする');
    assert.equal(practiceText(text, false, false), 'さいきどうする');
  }
  assert.equal(vocabularyText(kanjiExampleText({ kanji: '起' }, { japanese: 'パソコンを再起動する。' }), true), 'パソコンを再起動（さいきどう）する。');
});

test('whole-word ruby survives dictionary fallback, including words with kana inside', () => {
  for (const text of ['海岸（かいがん）', '落ち葉（おちば）', '引き出す（ひきだす）', '乳飲み子（ちのみご）', '考え方（かんがえかた）']) {
    assert.equal(annotateKanjiFurigana(text), text);
  }
  assert.equal(displayKanji('落ち葉（おちば）を拾う（ひろう）。', false), 'おちばをひろう。');
  assert.equal(displayKanji('引き出す（ひきだす）', false), 'ひきだす');
  assert.equal(displayKanji('起きる（おきる）', false), 'おきる');
  assert.equal(annotateKanjiFurigana('木の根（ね）'), '木（き）の根（ね）');
});

test('furniture and other compounds never use only the suffix as the whole-word reading', () => {
  for (const value of ['家具付き', '家具付き（つき）', '家具（かぐ）付き（つき）', '家具付（かぐつ）き']) {
    assert.equal(vocabularyText(value, true), '家具付き（かぐつき）');
    assert.equal(practiceText(value, true), '家具付き（かぐつき）');
    assert.equal(vocabularyText(value, false, false), 'かぐつき');
    assert.equal(hideReadings(vocabularyText(value, true)), '家具付き');
  }
  for (const [value, expected] of [['食事付き（つき）', 'しょくじつき'], ['酒気帯び（おび）', 'しゅきおび'], ['入学祝い（いわい）', 'にゅうがくいわい'], ['末永く（ながく）', 'すえながく']]) {
    assert.equal(vocabularyText(value, false, false), expected);
    const rendered = annotateKanjiFurigana(value);
    assert.equal(annotateKanjiFurigana(rendered), rendered);
  }
});

test('reviewed pronunciation errors are corrected without changing Japanese', () => {
  const examples = [
    ['実現（じげん）', '実現（じつげん）'],
    ['現実的（げんじてき）', '現実的（げんじつてき）'],
    ['一（いち）日（にち）', '一日（いちにち）'],
    ['火山活動（かつどう）', '火山活動（かざんかつどう）'],
    ['自己紹介（しょうかい）', '自己紹介（じこしょうかい）'],
  ];
  for (const [before, after] of examples) {
    assert.equal(annotateKanjiFurigana(before), after);
    assert.equal(hideReadings(before), hideReadings(after));
  }
});

test('all bundled annotated fields remain stable when rendered again', () => {
  let count = 0;
  for (const name of ['kanjiSentenceFurigana', 'vocabularyFurigana', 'practiceFurigana', 'studyFurigana']) {
    for (const text of Object.values(JSON.parse(fs.readFileSync(`src/${name}.json`, 'utf8')))) {
      const rendered = annotateKanjiFurigana(text);
      assert.equal(annotateKanjiFurigana(rendered), rendered, `${name}: ${text}`);
      assert.equal(hideReadings(rendered), hideReadings(text), `${name}: ${text}`);
      count++;
    }
  }
  const examples = JSON.parse(fs.readFileSync('src/kanjiReadingExamples.json', 'utf8'));
  for (const [character, items] of Object.entries(examples)) for (const example of items) {
    const rendered = vocabularyText(kanjiExampleText({ kanji: character }, example), true);
    assert.equal(rendered, example.annotated, character);
    assert.equal(hideReadings(rendered), example.japanese, character);
    count++;
  }
  assert.equal(count, 21388);
});
