import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/n1Catalog.json' with { type: 'json' };
import order from '../source/n1-kanji-order.json' with { type: 'json' };
import { normalizeContent } from '../src/cloudContent.js';
import { routesForLevel, levelFromPath, studyTabFromPath } from '../src/studyRoutes.js';
import { canViewPath, validateTabAccess } from '../src/viewerTabAccess.js';

test('N1 uses its own routes and supports both granular and legacy account permissions', () => {
  assert.deepEqual(routesForLevel('n1'), { Vocab: '/n1/vocab', Kanji: '/n1/kanji' });
  assert.equal(levelFromPath('/n1/kanji'), 'n1');
  assert.equal(studyTabFromPath('/n1'), 'Vocab');
  assert.equal(studyTabFromPath('/n1/kanji/'), 'Kanji');
  const selected = validateTabAccess({ mode: 'selected', tabs: { 'n1-kanji': true } });
  assert.equal(canViewPath(selected, '/n1/kanji'), true);
  assert.equal(canViewPath(selected, '/n1/vocab'), false);
  assert.equal(canViewPath({ mode: 'selected', tabs: { n1: true } }, '/n1/vocab'), true);
});

test('all 66 vocabulary units and 30 kanji chapters contain source-backed study entries', () => {
  const content = normalizeContent(catalog);
  assert.equal(content.baselineChapters.length, 66);
  assert.equal(content.baselineKanjiChapters.length, 30);
  const ids = new Set();
  for (const chapter of [...content.baselineChapters, ...content.baselineKanjiChapters]) {
    assert.ok(chapter.cards.length > 0, chapter.id);
    assert.equal(chapter.sourcePages, undefined);
    for (const card of chapter.cards) {
      assert.ok(!ids.has(card.id), card.id);
      ids.add(card.id);
      assert.equal(card.sourceExcerpt, undefined);
      assert.ok(card.sourceReferences[0].page > 0, card.id);
      assert.match(card.meaning, /[\u1000-\u109f]/u, card.id);
      if (chapter.studyTab === 'Kanji') {
        assert.ok(card.readings[0].on || card.readings[0].kun);
        assert.ok(card.meaning);
      } else {
        assert.ok(card.term);
      }
    }
  }
});

test('kanji order and printed-page references survive the PDF page-number gaps', () => {
  for (const chapter of catalog.baselineKanjiChapters) {
    for (const page of new Set(chapter.cards.map(card => card.page))) {
      assert.equal(chapter.cards.filter(card => card.page === page).map(card => card.kanji).join(''), order[page]);
    }
  }
  const chapters = catalog.baselineKanjiChapters;
  assert.equal(chapters[0].cards[0].sourceReferences[0].pdfPage, 8);
  assert.equal(chapters[14].cards[0].sourceReferences[0].pdfPage, 122);
  assert.equal(chapters[29].cards[0].sourceReferences[0].pdfPage, 206);
  assert.equal(chapters[29].cards.slice(0, 8).map(card => card.kanji).join(''), '填斑慄弄憬毀蔽鬱');
});

test('N1 chapter titles and all 656 exercises have Myanmar translations', () => {
  for (const chapter of [...catalog.baselineChapters, ...catalog.baselineKanjiChapters]) {
    assert.match(chapter.titleMyanmar, /[\u1000-\u109f]/u, chapter.id);
  }
  assert.equal(catalog.baselineExercises.length, 656);
  for (const exercise of catalog.baselineExercises) {
    assert.match(exercise.answerMyanmar, /[\u1000-\u109f]/u, exercise._id);
  }
});
