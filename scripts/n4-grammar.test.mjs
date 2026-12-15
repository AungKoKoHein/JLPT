import test from 'node:test';
import assert from 'node:assert/strict';
import grammar from '../src/n4GrammarCatalog.json' with { type: 'json' };
import kanji from '../src/n4Catalog.json' with { type: 'json' };
import { normalizeContent } from '../src/cloudContent.js';
import { resolveVocabularyCards } from '../src/vocabularyContent.js';
import { hasVisibleChapterContent } from '../src/chapterVisibility.js';
import { hideReadings } from '../src/studyText.js';
import { vocabularyText } from '../src/vocabularyText.js';

test('all N4 練習A groups render through the shared N3 grammar resolvers', () => {
  const content = normalizeContent({ ...kanji, ...grammar });
  const cards = resolveVocabularyCards([], content);
  assert.equal(cards.length, 120);
  assert.equal(content.baselineKanjiChapters.length, 3);
  assert.equal(content.baselineExercises.length, 204);
  assert.equal(new Set(cards.map(card => card._id)).size, cards.length);
  const counts = [6,6,5,4,5,6,3,6,4,6,4,6,5,3,3,7,3,3,5,2,3,2,6,6,5];
  for (const [index, expected] of counts.entries()) {
    const chapter = grammar.chapters[index];
    assert.equal(chapter.number, 26 + index);
    assert.equal(cards.filter(card => card.chapterId === chapter.id).length, expected);
    assert.ok(hasVisibleChapterContent(chapter, cards, []));
  }
  for (const card of cards) {
    assert.equal(card.studyTab, 'Grammar');
    assert.equal(card.layout, 'wide');
    assert.match(card.meaning, /\p{Script=Myanmar}/u);
    assert.match(card.grammarExplanation, /\p{Script=Myanmar}/u);
    const reference = card.sourceReferences[0];
    assert.equal(reference.pdfPage, reference.page + 23);
    if (reference.section === '練習A') assert.ok(card.examples.length);
    else assert.ok(card.formTables.length);
    for (const example of card.examples) {
      assert.match(example.japanese, /[\p{Script=Han}\p{Script=Hiragana}]/u);
      assert.match(example.myanmar, /\p{Script=Myanmar}/u);
    }
  }
});

test('N4 form tables preserve irregular forms and separate honorifics from humble speech', () => {
  const table = id => grammar.cards.find(card => card._id === id).formTables[0];
  const potential = table('n4-minna-grammar-27-a-1');
  assert.ok(potential.rows.some(row => row.includes('します') && row.includes('できます')));
  assert.ok(potential.rows.some(row => row.includes('きます') && row.includes('こられます')));
  const imperative = table('n4-minna-grammar-33-a-1');
  assert.ok(imperative.rows.some(row => row.includes('きます') && row.includes('こい') && row.includes('くるな')));
  const causative = table('n4-minna-grammar-48-a-1');
  assert.ok(causative.rows.some(row => row.includes('てつだいます') && row.includes('てつだわせます')));
  const honorific = table('n4-minna-grammar-49-a-4');
  const humble = table('n4-minna-grammar-50-a-3');
  assert.ok(honorific.rows.some(row => row.includes('いらっしゃいます')));
  assert.ok(humble.rows.some(row => row.includes('まいります')));
  for (const form of grammar.cards.flatMap(card => card.formTables || [])) {
    assert.ok(form.rows.every(row => row.length === form.columns.length && row.every(Boolean)));
  }
  const reference = grammar.cards.filter(card => card.chapterId === 'n4-minna-grammar-forms');
  assert.equal(reference.length, 6);
  assert.ok(reference.find(card => hideReadings(card.term) === 'て形').formTables[0].rows.some(row => row.includes('いきます') && row.includes('いって')));
  assert.ok(reference.find(card => hideReadings(card.term) === 'ない形').formTables[0].rows.some(row => row.includes('つかいます') && row.includes('つかわない')));
});

test('N4 furigana preserves full grammar labels and contextual verb readings', () => {
  const card = id => grammar.cards.find(item => item._id === id);
  const label = grammar.cards.find(item => hideReadings(item.term) === '辞書形');
  assert.equal(vocabularyText(label.term, true), '辞書形（じしょけい）');
  const came = card('n4-minna-grammar-26-a-2').examples[0].japanese;
  assert.ok(came.includes('来（き）た'), came);
  const write = card('n4-minna-grammar-26-a-5').examples[0].japanese;
  assert.ok(write.includes('書き方（かきかた）'), write);
  assert.ok(write.includes('分から（わから）'), write);
  const getOff = card('n4-minna-grammar-26-a-6').examples[0].japanese;
  assert.ok(/降り（おり）|降りたら（おりたら）/u.test(getOff), getOff);
});
