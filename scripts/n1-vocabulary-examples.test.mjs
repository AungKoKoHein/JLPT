import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/n1Catalog.json' with { type: 'json' };
import supplements from '../source/n1-vocabulary-example-supplements.json' with { type: 'json' };
import sourceExamples from '../source/n1-examples.json' with { type: 'json' };
import { prepareN1StudyCatalog } from '../src/n1StudyContent.js';
import { vocabularyExamples } from '../src/vocabularyExamples.js';
import { hideReadings } from '../src/studyText.js';

test('every N1 vocabulary card has a Japanese example and Myanmar translation in the displayed catalog', () => {
  const chapters = prepareN1StudyCatalog().baselineChapters;
  assert.equal(chapters.length, 66);
  for (const chapter of chapters) for (const card of chapter.cards) {
    const examples = vocabularyExamples(card);
    assert.ok(examples.length > 0, card.id);
    for (const example of examples) {
      assert.ok(example.japanese.trim(), card.id);
      assert.match(example.myanmar, /[\u1000-\u109f]/u, card.id);
      assert.doesNotMatch(example.myanmar, /ZXQ|QXZ/, card.id);
    }
  }
});

test('textbook vocabulary examples remain intact and supplements have separate provenance', () => {
  for (const chapter of catalog.baselineChapters) for (const card of chapter.cards) {
    if (supplements[card.id]) {
      assert.deepEqual(card.examples, supplements[card.id].examples.map(example => ({ ...example, sourceVerified: false })), card.id);
      assert.ok(card.examples.every(example => example.exampleOrigin), card.id);
      assert.equal(card.exampleJapanese, card.examples[0].japanese, card.id);
      assert.equal(card.exampleMyanmar, card.examples[0].myanmar, card.id);
    } else {
      assert.deepEqual(card.examples, sourceExamples[card.id], card.id);
    }
  }
});

test('the reported small-build entry has a translated contextual sentence and usable reading toggles', () => {
  const card = prepareN1StudyCatalog().baselineChapters[0].cards.find(card => hideReadings(card.term) === '小柄な男性');
  const example = vocabularyExamples(card)[0];
  assert.equal(hideReadings(example.japanese), '小柄な男性が重い箱を運んでいる。');
  assert.match(example.japanese, /小柄（こがら）な男性（だんせい）/);
  assert.match(example.myanmar, /ကိုယ်လုံးကိုယ်ထည် သေးငယ်သော အမျိုးသား/);
  const original = catalog.baselineChapters[0].cards.find(card => card.term === '素朴なデザイン');
  assert.equal(original.exampleJapanese, '素朴な疑問／暮らし／雰囲気／人柄');
});
