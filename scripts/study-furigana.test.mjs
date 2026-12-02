import test from 'node:test';
import assert from 'node:assert/strict';
import readings from '../src/studyFurigana.json' with {type:'json'};
import examples from '../src/kanjiReadingExamples.json' with {type:'json'};
import sentences from '../src/kanjiSentenceFurigana.json' with {type:'json'};
import {hideReadings} from '../src/studyText.js';
import {vocabularyText} from '../src/vocabularyText.js';
const uncovered=text=>text.replace(/[\p{Script=Han}々〆ぁ-ゖァ-ヶー\s]+[（(][ぁ-ゖァ-ヶー\s]+(?:[/／][ぁ-ゖァ-ヶー\s]+)*[）)]/gu,'');
test('grammar, chapter exercises and listening fields retain text and cover every kanji',()=>{
 assert.ok(Object.keys(readings).length>7000);
 for(const [original,annotated]of Object.entries(readings)) {
  assert.equal(hideReadings(annotated),hideReadings(original),original);
  assert.doesNotMatch(uncovered(annotated),/\p{Script=Han}/u,annotated);
  assert.equal(vocabularyText(original,false),hideReadings(original));
 }
});
test('all kanji example sentences have complete contextual readings',()=>{
 for(const example of Object.values(examples).flat()) {
  assert.doesNotMatch(uncovered(example.annotated),/\p{Script=Han}/u,example.annotated);
  assert.equal(hideReadings(example.annotated),example.japanese);
 }
 for(const [original,annotated]of Object.entries(sentences)) {
  assert.doesNotMatch(uncovered(annotated),/\p{Script=Han}/u,annotated);
  assert.equal(hideReadings(annotated),original);
 }
});
test('whole-word readings and grammar notes stay accurate',()=>{
 assert.ok(Object.values(sentences).some(s=>s.includes('四捨五入（ししゃごにゅう）')));
 assert.ok(vocabularyText('～に対(たい)して（対比）',true).includes('対比（たいひ）'));
});
