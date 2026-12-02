import test from 'node:test';
import assert from 'node:assert/strict';
import bank from '../src/n3PracticeBank.json' with {type:'json'};
import { practiceChoiceExplanation } from '../src/practiceChoiceExplanations.js';
import { n3PracticeChoiceMyanmar } from '../src/n3PracticeMyanmar.js';
import { loadPracticeExplanation } from '../src/practiceExplanations.js';
const questions=bank.flatMap(set=>set.questions);
const example=questions.find(question=>question.id==='n3-5-vocabulary-1');
test('自由な explains full-size ゆ, missing sounds and the sentence meaning',async()=>{
 const result=practiceChoiceExplanation(example);
 assert.equal(result.choices.length,4);
 const texts=result.choices.map(choice=>choice.explanation);
 assert.equal(new Set(texts).size,4);
 assert.match(texts[0],/「ゅ」/u);
 assert.match(texts[0],/「ゆ」/u);
 assert.match(texts[1],/「う」/u);
 assert.match(texts[2],/「由」/u);
 assert.match(texts[3],/အားလပ်ချိန်/u);
 assert.match(texts[3],/PDF/u);
 for(let index=0;index<4;index++)assert.equal(n3PracticeChoiceMyanmar(example,index),texts[index]);
 assert.deepEqual(await loadPracticeExplanation(example),result);
});
test('all reading/spelling comparisons use their own prompt and answer',()=>{
 let covered=0;
 for(const question of questions) {
  const result=practiceChoiceExplanation(question);
  if(result?.source!=='reading-comparison')continue;
  covered++;
  assert.equal(result.choices.length,question.choices.length,question.id);
  for(const choice of result.choices){
   assert.ok(choice.explanation.length>20,question.id);
   assert.match(choice.explanation, /[「（][^」）]+[」）]/u, question.id);
   assert.doesNotMatch(choice.explanation,/ဖတ်ပုံရွေးချယ်မှု|ကန်ဂျီရွေးချယ်မှု/u,question.id);
   assert.match(choice.explanation,/\p{Script=Myanmar}/u,question.id);
  }
 }
 assert.ok(covered>300,covered);
});
test('wrong reading choices omit the repeated correct-reading summary',()=>{
 const question=questions.find(question=>question.prompt.includes('品物')&&question.choices.includes('しなもの'));
 assert.ok(question);
 const result=practiceChoiceExplanation(question);
 assert.equal(result.source,'reading-comparison');
 for(const choice of result.choices) {
  if(choice.index===question.answer)assert.ok(choice.explanation.includes(result.summary));
  else {
   assert.ok(!choice.explanation.includes(result.summary));
   assert.match(choice.explanation,/「[^」]+」/u);
  }
 }
});
test('edits cannot reuse a saved explanation and unscored questions do not invent an answer',()=>{
 const saved=questions[0];
 assert.equal(practiceChoiceExplanation({...saved,prompt:'edited'}),null);
 assert.equal(practiceChoiceExplanation({...example,answer:null}),null);
 assert.equal(practiceChoiceExplanation({...example,sourceIssue:'ambiguous key'}),null);
});
test('spacing changes do not mark equivalent pronunciations as wrong',()=>{
 // Both spellings normalize to the same reading; the source needs review.
 const generic=practiceChoiceExplanation({...example,id:'custom-2',prompt:'［1］ 余裕',target:'余裕',choices:['よゆう','よ ゆう','よゆ','よよう'],answer:0});
 assert.match(generic.choices[1].explanation,/ပြန်စစ်/u);
 assert.doesNotMatch(generic.choices[1].explanation,/မှားပါသည်/u);
});
