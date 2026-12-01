import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { explainStudyExercises, removedGrammarInstruction } from '../src/studyExerciseExplanations.js';
import { presentExercise } from '../src/exercisePresentation.js';
import { kanjiExercises } from '../src/exerciseContent.js';
import { kanjiExamples } from '../src/kanjiContent.js';
import { n2KanjiLessonExercises } from '../src/n2KanjiLessons.js';
import { buildGrammarCatalog } from '../migrations/grammarCatalog.js';
import strokes from '../src/kanjiStrokeData.json' with { type: 'json' };
import n2Reasons from '../src/n2KanjiExerciseReasons.js';

const catalog = level => JSON.parse(fs.readFileSync(new URL(`../migrations/${level === 'n3' ? 'n3' : 'n2-soumatome'}-catalog.json`, import.meta.url), 'utf8'));
const cards = chapters => chapters.flatMap(chapter => chapter.cards.map(card => ({ ...card, chapterId: chapter.id, examples: kanjiExamples(card) })));

test('every grammar pattern gets meaning and usage notes, with all original answers preserved', () => {
  const grammar = buildGrammarCatalog(fs.readFileSync(new URL('../source/n3-grammar.tsv', import.meta.url), 'utf8'));
  const exercises = grammar.cards.flatMap(card => [1, 2].map(number => ({
    _id: `${card._id}:exercise:${number}`, chapterId: card.chapterId, studyTab: 'Grammar',
    question: `「${card.term}」`, questionMyanmar: removedGrammarInstruction,
    answer: card.exampleJapanese, answerMyanmar: card.exampleMyanmar,
  })));
  const original = structuredClone(exercises);
  const output = explainStudyExercises(exercises, grammar.cards);
  for (const [index, item] of output.entries()) {
    const card = grammar.cards[Math.floor(index / 2)];
    assert.equal(item.questionMyanmar, '');
    assert.equal(item.answer, original[index].answer);
    assert.ok(item.answerMyanmar.includes(card.grammarExplanation), item._id);
    assert.ok(item.answerMyanmar.includes(card.exampleMyanmar), item._id);
  }
  assert.deepEqual(exercises, original);
});

test('guide removal also handles mixed text without removing the actual question', () => {
  const item = { question: '「～たて」の意味を説明してください。', questionMyanmar: `အခြားမှတ်ချက်\n${removedGrammarInstruction}` };
  const shown = presentExercise(item);
  assert.equal(shown.questionMyanmar, 'အခြားမှတ်ချက်');
  assert.equal(shown.question, item.question);
});

for (const level of ['n3', 'n2']) {
  const source = catalog(level);
  const kanjiCards = cards(source.baselineKanjiChapters);
  const exercises = level === 'n3' ? kanjiExercises(source.baselineKanjiChapters)
    : [...source.baselineExercises, ...n2KanjiLessonExercises(source.baselineKanjiChapters)];
  test(`${level}: all ${exercises.length} Kanji exercises get explanations without changing answers or assignments`, () => {
    const output = explainStudyExercises(exercises, [], kanjiCards);
    for (const [index, item] of output.entries()) {
      assert.ok(item.answerMyanmar, item._id);
      assert.ok(!item.answerMyanmar.includes('「」'), item._id);
      assert.ok(!item.answerMyanmar.includes('၏ ဖတ်ပုံမှာ'), item._id);
      assert.ok(!/「[^」]+」ကို 「[^」]+」ဟု ရေးသည်။/u.test(item.answerMyanmar), item._id);
      assert.equal(item.answer, exercises[index].answer);
      assert.equal(item.subchapterId, exercises[index].subchapterId);
      assert.equal(item.chapterId, exercises[index].chapterId);
    }
  });
  test(`${level}: every lesson card character has ordered, numbered Kakikata strokes`, () => {
    for (const card of kanjiCards) {
      for (const character of card.kanji.match(/\p{Script=Han}/gu) || []) {
        assert.ok(strokes[character]?.paths.length, character);
        assert.equal(strokes[character].numbers.length, strokes[character].paths.length);
      }
    }
  });
}

test('reading and writing explanations use sentence context and preserve owner notes', () => {
  const source = catalog('n3');
  const exercises = kanjiExercises(source.baselineKanjiChapters).slice(0, 20);
  exercises[0].answerMyanmar = 'Owner note';
  const output = explainStudyExercises(exercises, [], cards(source.baselineKanjiChapters));
  assert.match(output[0].answerMyanmar, /အားလပ်ရက်/);
  assert.ok(output[0].answerMyanmar.includes('Owner note'));
  const writing = output.find(item => item.answer === '早起き');
  assert.ok(writing.answerMyanmar.includes('စောစော'));
  assert.ok(!writing.answerMyanmar.includes('ဟု ရေးသည်'));
  const vocab = { studyTab: 'Vocab', questionMyanmar: 'Keep this', answer: 'Original' };
  assert.equal(explainStudyExercises([vocab])[0], vocab);
});

test('N2 choice explanations explain the correct choice and why the distractor does not fit', () => {
  const source = catalog('n2');
  const exercises = n2KanjiLessonExercises(source.baselineKanjiChapters);
  const item = explainStudyExercises(exercises, [], cards(source.baselineKanjiChapters)).find(item => item._id === 'n2-soumatome-text-15-2');
  assert.ok(item.answerMyanmar.includes('付近'));
  assert.ok(item.answerMyanmar.includes('日付'));
  assert.ok(item.answerMyanmar.includes('နေရာ'));
  assert.ok(!item.answerMyanmar.includes('（a.'));
});

test('every N2 daily and weekly textbook exercise has its own contextual reason', () => {
  const source = catalog('n2');
  const exercises = n2KanjiLessonExercises(source.baselineKanjiChapters);
  const output = explainStudyExercises(exercises, [], cards(source.baselineKanjiChapters));
  assert.equal(Object.keys(n2Reasons).length, exercises.length);
  for (const item of output) {
    const reason = n2Reasons[item._id.replace('n2-soumatome-text-', '')];
    assert.ok(reason, item._id);
    assert.equal(item.answerMyanmar, reason, item._id);
    assert.ok(reason.split('။').length >= 3, item._id);
  }
});

test('起こった explains the event, past tense, and distinction from causing an event', () => {
  const source = catalog('n3');
  const exercise = kanjiExercises(source.baselineKanjiChapters).find(item => item.questionParts?.[1] === '起こった');
  const [item] = explainStudyExercises([exercise], [], cards(source.baselineKanjiChapters));
  assert.ok(item.answerMyanmar.includes('ငလျင်'));
  assert.ok(item.answerMyanmar.includes('အတိတ်ပုံစံ'));
  assert.ok(item.answerMyanmar.includes('起こす'));
  assert.ok(!item.answerMyanmar.includes('ဖတ်ပုံမှာ'));
});

test('a different example sentence is clearly labelled rather than presented as the exercise translation', () => {
  const source = catalog('n3');
  const exercise = { _id: 'custom', studyTab: 'Kanji', chapterId: 'kanji-1', question: '毎晩、早く寝る。', questionParts: ['毎晩、早く', '寝る', '。'], answer: 'ねる' };
  const [item] = explainStudyExercises([exercise], [], cards(source.baselineKanjiChapters));
  assert.ok(!item.answerMyanmar.includes('ဤဝါကျ၏ ဆိုလိုရင်းမှာ'));
});
