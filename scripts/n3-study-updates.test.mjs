import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { annotateKanjiFurigana } from '../src/kanjiFurigana.js';
import { kanjiExampleText, kanjiExamples, kanjiCardReadings } from '../src/kanjiContent.js';
import { kanjiStudyExamples } from '../src/kanjiStudyExamples.js';
import { chapterMyanmar, kanjiChapterTitle } from '../src/chapterMyanmar.js';
import { n3PracticeMyanmar, n3PracticeChoiceMyanmar } from '../src/n3PracticeMyanmar.js';
import { problemInstruction } from '../src/questionPresentation.js';
import { hideReadings } from '../src/studyText.js';
import byCharacter from '../src/kanjiReadingExamples.json' with { type: 'json' };
import bank from '../src/n3PracticeBank.json' with { type: 'json' };

const catalog=level=>JSON.parse(fs.readFileSync(`migrations/${level==='n3'?'n3':'n2-soumatome'}-catalog.json`,'utf8'));

test('compound ruby stays on the complete word, including legacy malformed ruby',()=>{
  assert.equal(annotateKanjiFurigana('寝（ねる）室（しんしつ）'),'寝室（しんしつ）');
  assert.equal(annotateKanjiFurigana('寝（ねる）台車（しんだいしゃ）'),'寝台車（しんだいしゃ）');
  const card=catalog('n3').baselineKanjiChapters[0].cards.find(card=>card.kanji==='寝');
  for(const example of kanjiExamples(card)) {
    const annotated=kanjiExampleText(card,example);
    assert.ok(!annotated.includes('寝（ねる）'));
    assert.equal(hideReadings(annotated),hideReadings(example.japanese));
  }
});

test('寝 starts with a true On sentence and a distinct Kun sentence',()=>{
  const card=catalog('n3').baselineKanjiChapters[0].cards.find(card=>card.kanji==='寝');
  const examples=kanjiStudyExamples(card);
  assert.equal(examples[0].readingType,'on');
  assert.equal(examples[1].readingType,'kun');
  assert.ok(examples[0].annotated.includes('寝室（しんしつ）'));
  assert.ok(examples[1].annotated.includes('寝（ね）'));
  assert.ok(examples[1].myanmar.includes('အိပ်'));
});

test('all 904 covered characters have two complete, translated example sentences',()=>{
  assert.equal(Object.keys(byCharacter).length,904);
  for(const [character,examples]of Object.entries(byCharacter)) {
    assert.ok(examples.length>=2,character);
    assert.equal(new Set(examples.map(example=>example.japanese)).size,examples.length,character);
    for(const example of examples) {
      assert.ok(example.japanese.includes(character),character);
      assert.ok(/[。！？]$/u.test(example.japanese),character);
      assert.ok(/\p{Script=Myanmar}/u.test(example.myanmar),character);
      assert.equal(hideReadings(example.annotated),example.japanese,character);
    }
    const readings=kanjiCardReadings({kanji:character})[0];
    if(readings?.on)assert.ok(examples.some(example=>example.readingType==='on'),character);
    if(readings?.kun)assert.ok(examples.some(example=>example.readingType==='kun'),character);
  }
});

for(const level of ['n3','n2'])test(`${level} original examples remain intact and supplements start the display`,()=>{
  for(const card of catalog(level).baselineKanjiChapters.flatMap(chapter=>chapter.cards)) {
    const original=structuredClone(card);
    const shown=kanjiStudyExamples(card);
    assert.equal(shown.length,2,card.kanji);
    assert.notEqual(hideReadings(shown[0].japanese),hideReadings(shown[1].japanese),card.kanji);
    const available=[...card.kanji].flatMap(character=>byCharacter[character]||[]);
    if(available.some(example=>example.readingType==='on')&&available.some(example=>example.readingType==='kun')) {
      assert.deepEqual(shown.map(example=>example.readingType),['on','kun'],card.kanji);
    }
    assert.deepEqual(card,original);
  }
});

test('all 1940 practice questions, their choices, passages and directions have Myanmar text',()=>{
  const questions=bank.flatMap(set=>set.questions);
  assert.equal(questions.length,1940);
  for(const question of questions) {
    assert.ok(/\p{Script=Myanmar}/u.test(n3PracticeMyanmar(question.prompt)),question.id);
    for(const [index,choice]of question.choices.entries())assert.ok(/\p{Script=Myanmar}/u.test(n3PracticeChoiceMyanmar(question,index)),`${question.id}: ${choice}`);
    if(question.passage)assert.ok(/\p{Script=Myanmar}/u.test(n3PracticeMyanmar(question.passage)),question.id);
    const instruction=problemInstruction(question);
    if(instruction)assert.ok(/\p{Script=Myanmar}/u.test(n3PracticeMyanmar(instruction)),question.id);
  }
});

test('reading choices show substantive explanations rather than repeated labels',()=>{
  const question=bank[0].questions[1];
  for(const index of [0,1,2,3]) {
    const text=n3PracticeChoiceMyanmar(question,index);
    assert.ok(!text.startsWith('ဖတ်ပုံရွေးချယ်မှု'));
    assert.ok(text.length>60);
    assert.ok(/\p{Script=Myanmar}/u.test(text));
  }
});

test('chapter and section titles show Myanmar and respect the off setting',()=>{
  for(const chapter of catalog('n3').baselineChapters) {
    assert.ok(chapterMyanmar(chapter),chapter.title);
    for(const section of chapter.subchapters||[])assert.ok(chapterMyanmar({...section,titleMyanmar:''}),section.title);
  }
  for(const chapter of catalog('n3').baselineKanjiChapters) {
    assert.ok(/\p{Script=Myanmar}/u.test(kanjiChapterTitle(chapter,true)),chapter.title);
    assert.ok(!/\p{Script=Myanmar}/u.test(kanjiChapterTitle(chapter,false)),chapter.title);
    for(const section of chapter.sections||[])assert.ok(chapterMyanmar(section),section.title);
  }
  for(let n=1;n<=12;n++)assert.equal(chapterMyanmar({title:`第${n}課`}),`သင်ခန်းစာ ${n}`);
  assert.equal(chapterMyanmar({title:'1.2'}),'သင်ခန်းစာ 1.2');
  assert.equal(chapterMyanmar({title:'第2課',titleMyanmar:'Owner title'}),'Owner title');
});
