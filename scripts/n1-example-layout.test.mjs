import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/n1Catalog.json' with {type:'json'};
import readings from '../src/n1Furigana.json' with {type:'json'};
import {kanjiStudyExamples} from '../src/kanjiStudyExamples.js';
import {n1ReadingOverrides,n1ReadingExampleSupplements} from '../src/n1ReadingExampleSupplements.js';
import {prepareN1StudyCatalog} from '../src/n1StudyContent.js';

const prepare=card=>({...card,examples:card.examples.map(example=>({...example,japanese:readings[example.japanese]||example.japanese}))});
test('N1 keeps its PDF examples but displays no more than two per kanji',()=>{
  for(const chapter of catalog.baselineKanjiChapters)for(const card of chapter.cards){
    assert.ok(card.examples.length>0,card.id);
    const visible=kanjiStudyExamples(prepare(card));
    assert.ok(visible.length<=2,card.id);
    assert.equal(new Set(visible.map(example=>example.readingType)).size,visible.length,card.id);
  }
});
test('披 pairs its on example with the verified hiraku kun reading',()=>{
  const original=catalog.baselineKanjiChapters[0].cards.find(card=>card.kanji==='披');
  const card=prepare(original);
  card.readings=card.readings.map(reading=>({...reading,...n1ReadingOverrides['披']}));
  card.additionalExamples=n1ReadingExampleSupplements['披'];
  const visible=kanjiStudyExamples(card);
  assert.deepEqual(visible.map(example=>example.readingType),['on','kun']);
  assert.match(visible[1].annotated,/披（ひら）いた/);
});
test('an N1 on-only card never fills the kun slot with a second on example',()=>{
  const card={kanji:'披',readings:[{kanji:'披',on:'ヒ',kun:''}],sourceReferences:[{book:'N1 Kanji Master'}],examples:[{japanese:'披露（ひろう）する'},{japanese:'披露宴（ひろうえん）'}]};
  assert.deepEqual(kanjiStudyExamples(card).map(example=>example.readingType),['on']);
});
test('N1 selects an on and kun example when both occur in the source',()=>{
  const card=catalog.baselineKanjiChapters[0].cards.find(card=>card.kanji==='抑');
  assert.deepEqual(kanjiStudyExamples(prepare(card)).map(example=>example.readingType),['on','kun']);
});
test('every actual N1 card covers all of its listed reading types',()=>{
  for(const chapter of prepareN1StudyCatalog().baselineKanjiChapters)for(const card of chapter.cards){
    assert.match(card.kanji,/^\p{Script=Han}$/u,card.id);
    const expected=['on','kun'].filter(type=>card.readings[0][type]?.trim());
    const examples=kanjiStudyExamples(card);
    assert.deepEqual(examples.map(example=>example.readingType),expected,`${card.id} ${card.kanji}`);
    assert.ok(examples.every(example=>example.myanmar&&example.japanese.includes(card.kanji)),`${card.id}: ${JSON.stringify(examples)}`);
  }
});
test('抗 has a natural aragau kun example alongside its on example',()=>{
  const card=prepareN1StudyCatalog().baselineKanjiChapters[0].cards.find(card=>card.kanji==='抗');
  const examples=kanjiStudyExamples(card);
  assert.deepEqual(examples.map(example=>example.readingType),['on','kun']);
  assert.match(examples[1].annotated,/抗（あらが）う/);
  assert.equal(examples[1].readingPractice,undefined);
});
