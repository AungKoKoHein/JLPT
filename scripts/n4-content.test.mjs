import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/n4Catalog.json' with { type: 'json' };
import strokes from '../src/kanjiStrokeData.json' with { type: 'json' };
import { kanjiStudyExamples } from '../src/kanjiStudyExamples.js';

test('N4 cards have Myanmar examples and complete writing guides', () => {
  const cards = catalog.baselineKanjiChapters.flatMap(chapter => chapter.cards);
  assert.equal(cards.length, 198);
  assert.equal(new Set(cards.map(card => card.kanji)).size, 198);
  for (const card of cards) {
    const guide = strokes[card.kanji];
    assert.ok(guide?.paths.length, card.kanji);
    assert.equal(guide.paths.length, guide.numbers.length, card.kanji);
    const examples = kanjiStudyExamples(card);
    assert.equal(examples.length, 2, card.kanji);
    for (const example of examples) {
      assert.ok(example.japanese.includes(card.kanji), card.kanji);
      assert.match(example.myanmar, /[\u1000-\u109f]/u);
    }
  }
});

test('N4 exercises retain targets, answers and chapter source references', () => {
  const exercises = catalog.baselineExercises;
  const chapterIds = new Set(catalog.baselineKanjiChapters.map(chapter => chapter.id));
  assert.equal(exercises.length, 204);
  assert.equal(new Set(exercises.map(item => item._id)).size, exercises.length);
  for (const chapterId of chapterIds) {
    assert.equal(exercises.filter(item => item.chapterId === chapterId).length, 68);
  }
  for (const item of exercises) {
    assert.ok(chapterIds.has(item.chapterId));
    assert.equal(item.questionParts.length, 3);
    assert.equal(item.questionParts.join(''), item.question);
    assert.ok(item.questionParts[1] && item.answer.trim());
    assert.ok(item.sourceReferences[0].page > 0);
  }
});
