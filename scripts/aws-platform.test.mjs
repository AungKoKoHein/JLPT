import test from 'node:test';
import assert from 'node:assert/strict';
import { awsServices, awsServiceCategories, awsAllChapters } from '../src/awsServiceCatalog.js';
import { awsStudySupplements } from '../src/awsStudySupplements.js';
import { awsArchitectures } from '../src/awsArchitectures.js';
import { awsLabs } from '../src/awsLabs.js';
import { awsQuestions } from '../src/awsPractice.js';
import { awsOriginalQuestions } from '../src/awsOriginalQuestions.js';
import { awsExamEligible, createAwsMockExam, awsExamMinutes } from '../src/awsMockExam.js';
import { localizeAwsQuestion } from '../src/awsPracticeLanguage.js';
import { matchesAwsPracticeFilter } from '../src/awsPracticeFilters.js';
import { canViewTab, canViewPath, validateTabAccess } from '../src/viewerTabAccess.js';
import { appendAwsHistory, readAwsHistory } from '../src/awsStudyHistory.js';
import { awsReviewedAnswers } from '../src/awsReviewedAnswers.js';
import { questionReview } from '../src/awsQuestionReview.js';
import { parseAwsPracticeProgress } from '../src/awsPracticeProgress.js';

test('shared catalogue covers twelve categories and links to all valid chapter identities',()=>{
  assert.equal(awsAllChapters.length,30);
  assert.ok(awsServices.length>=90);
  assert.equal(new Set(awsServices.map(s=>s.id)).size,awsServices.length);
  for(const category of awsServiceCategories) assert.ok(awsServices.some(s=>s.category===category),category);
  for(const service of awsServices){
    assert.ok(awsAllChapters.some(c=>c.id===service.chapter));
    assert.match(service.summary,/[\u1000-\u109f]/);
    assert.match(service.ja,/[\u3040-\u30ff\u4e00-\u9fff]/);
    assert.ok(service.references.every(url=>new URL(url).hostname==='docs.aws.amazon.com'));
  }
  for(const supplement of awsStudySupplements){
    for(const field of ['what','why','use','avoid','comparison','misunderstanding','limits','keywords','ja']) assert.ok(supplement[field]?.trim(),`${supplement.id} ${field}`);
    assert.ok(supplement.steps.length>=3);
  }
});
test('all original diagrams are connected, correctly referenced, and every lab has costs and cleanup',()=>{
  assert.equal(awsArchitectures.length,18);assert.equal(awsLabs.length,13);
  for(const diagram of awsArchitectures){
    const ids=new Set(diagram.nodes.map(n=>n.id));
    const touched=new Set();
    for(const edge of diagram.edges){assert.ok(ids.has(edge.from)&&ids.has(edge.to));assert.notEqual(edge.from,edge.to);touched.add(edge.from);touched.add(edge.to);}
    assert.equal(touched.size,ids.size,diagram.id);
    for(const field of ['why','failure','security','performance','cost']) assert.match(diagram[field],/[\u1000-\u109f]/);
  }
  for(const lab of awsLabs){
    assert.ok(awsArchitectures.some(d=>d.id===lab.diagram));
    assert.ok(lab.steps.length>=6 && lab.cleanup.length>=3 && lab.troubleshooting.length>=2);
    for(const field of ['cost','paper','objective','expected','prerequisites']) assert.match(lab[field],/[\u1000-\u109f]/);
  }
});
test('new tabs preserve selected-access denial and require explicit permission keys',()=>{
  for(const [label,path] of [['Service Guide','service-guide'],['Architecture Diagrams','architecture-diagrams'],['Hands-on Labs','hands-on-labs']]){
    assert.equal(canViewTab({mode:'all'},'aws',label),true);
    assert.equal(canViewPath({mode:'selected',tabs:{}},`/aws/${path}`),false);
    const policy=validateTabAccess({mode:'selected',tabs:{[`aws-${path}`]:true}});
    assert.equal(canViewPath(policy,`/aws/${path}`),true);
    assert.equal(canViewTab(policy,'aws','Part 1'),false);
  }
});
test('original questions preserve languages, answer cardinality, per-option rationales and source labels',()=>{
  assert.equal(awsQuestions.length,684);
  assert.equal(awsOriginalQuestions.length,20);
  for(const q of awsOriginalQuestions){
    assert.equal(q.original,true);assert.equal(q.optionRationales.length,q.choices.length);
    for(const language of ['en','my','ja']){
      const localized=localizeAwsQuestion(q,language);
      assert.equal(localized.choices.length,q.choices.length);
      assert.deepEqual(localized.answers,q.answers);
    }
  }
});
test('incorrect/bookmark filters use question identities and manually classified domains',()=>{
  const q=awsOriginalQuestions[0];
  assert.equal(matchesAwsPracticeFilter(q,{review:'incorrect'},{answers:{[q.id]:[]},submitted:{[q.id]:true}}),true);
  assert.equal(matchesAwsPracticeFilter(q,{review:'incorrect'},{answers:{[q.id]:q.answers},submitted:{[q.id]:true}}),false);
  assert.equal(matchesAwsPracticeFilter(q,{review:'bookmarked'},{bookmarks:{[q.id]:true}}),true);
  assert.equal(matchesAwsPracticeFilter(q,{domain:'security'}),false);
  assert.equal(matchesAwsPracticeFilter(awsQuestions[100],{domain:'security'}),false);
});
test('exam excludes flagged legacy questions and unclassified items; insufficient pools fail explicitly',()=>{
  assert.deepEqual(awsExamMinutes,{standard:130,esl:160});
  assert.equal(awsExamEligible(awsQuestions[66]),false);
  assert.equal(awsExamEligible(awsQuestions[100]),false);
  assert.throws(()=>createAwsMockExam(Math.random,[]),/Not enough/);
});
test('mock eligibility requires a checked answer and complete distractor explanations, independently of domain review',()=>{
  for (const question of awsQuestions) {
    const review = awsReviewedAnswers[question.number];
    if (review) {
      assert.deepEqual(review.reviewedKey, question.answers, question.id);
      assert.equal(review.optionRationales.length, question.choices.length, question.id);
      assert.ok(review.optionRationales.every(text => text.length > 30));
      for (const language of ['en', 'my', 'ja']) {
        const localized = localizeAwsQuestion(question, language);
        assert.equal(localized.reviewExplanation, review.reviewExplanation);
        assert.ok(localized.explanation);
      }
    }
    if (awsExamEligible(question)) assert.equal(questionReview(question).answerReviewed, true);
  }
  const changedKey = { ...awsQuestions[0], answers: ['D'] };
  assert.equal(questionReview(changedKey).answerReviewed, false);
  assert.equal(awsExamEligible(changedKey), false);
  for (const number of [19,27,50,52]) {
    assert.equal(questionReview(awsQuestions[number - 1]).status, 'revision-needed');
    assert.equal(awsExamEligible(awsQuestions[number - 1]), false);
  }
  assert.equal(matchesAwsPracticeFilter(awsQuestions[0], {review:'needs-review'}), false);
  assert.equal(matchesAwsPracticeFilter(awsQuestions[51], {review:'needs-review'}), true);
  assert.match(localizeAwsQuestion(awsQuestions[17], 'my').explanation, /[\u1000-\u109f]/);
  assert.equal(localizeAwsQuestion(awsQuestions[17], 'my').rationaleLanguage, 'my');
});
test('AWS history is isolated by account and preserves previous results without duplicate attempts',()=>{
  const values=new Map([['jlpt:old-record','unchanged']]);
  const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
  const record={id:'attempt-1',completedAt:1,total:65,scoredTotal:50,scoredCorrect:35};
  appendAwsHistory(storage,'alice',record);appendAwsHistory(storage,'alice',record);
  assert.equal(readAwsHistory(storage,'alice').length,1);
  assert.equal(readAwsHistory(storage,'bob').length,0);
  assert.equal(values.get('jlpt:old-record'),'unchanged');
  appendAwsHistory(storage,'alice',{...record,id:'attempt-2',completedAt:2});
  assert.deepEqual(readAwsHistory(storage,'alice').map(r=>r.id),['attempt-2','attempt-1']);
});
test('saved practice answers recover from malformed data without marking invalid selections submitted', () => {
  const question = awsQuestions[0];
  for (const raw of ['{', 'null', '[]', '42', '{"answers":"bad","submitted":true}']) {
    assert.deepEqual(parseAwsPracticeProgress(raw, awsQuestions), {answers:{}, submitted:{}});
  }
  for (const answers of [['Z'], ['A','A'], 'A', [null], ['AA']]) {
    const state = parseAwsPracticeProgress(JSON.stringify({answers:{[question.id]:answers},submitted:{[question.id]:true}}), awsQuestions);
    assert.equal(state.answers[question.id], undefined);
    assert.equal(state.submitted[question.id], undefined);
  }
  const valid = parseAwsPracticeProgress(JSON.stringify({answers:{[question.id]:['A'],unknown:['B']},submitted:{[question.id]:true}}), awsQuestions);
  assert.deepEqual(valid, {answers:{[question.id]:['A']},submitted:{[question.id]:true}});
});
