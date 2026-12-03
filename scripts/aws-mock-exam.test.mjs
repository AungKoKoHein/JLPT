import test from 'node:test';
import assert from 'node:assert/strict';
import { createAwsMockExam, awsMockDomains } from '../src/awsMockExam.js';
import { awsAnswerStatus } from '../src/awsPractice.js';
import { routesForLevel, studyTabFromPath } from '../src/studyRoutes.js';
import { canViewTab } from '../src/viewerTabAccess.js';

test('mock attempts contain 60 unique, gradable questions with fixed domain quotas', () => {
  const signatures = new Set();
  for (let i = 0; i < 30; i++) {
    const questions = createAwsMockExam();
    assert.equal(questions.length, 60);
    assert.equal(new Set(questions.map(q => q.id)).size, 60);
    for (const domain of awsMockDomains) assert.equal(questions.filter(q => q.examDomain === domain.id).length, domain.count);
    for (const q of questions) {
      assert.equal(q.answers.length, q.selectCount);
      assert.equal(awsAnswerStatus(q, q.answers, true), 'Correct');
      assert.equal(awsAnswerStatus(q, [], true), 'Review');
      assert.ok(!q.sourceIssue);
    }
    signatures.add(questions.map(q => q.id).join(','));
  }
  assert.equal(signatures.size, 30);
});

test('AWS mock route participates in viewer permissions', () => {
  assert.equal(routesForLevel('aws')['Mock exam'], '/aws/mock-exam');
  assert.equal(studyTabFromPath('/aws/mock-exam'), 'Mock exam');
  assert.equal(canViewTab({mode:'all'}, 'aws', 'Mock exam'), true);
  assert.equal(canViewTab({mode:'selected',tabs:{}}, 'aws', 'Mock exam'), false);
  assert.equal(canViewTab({mode:'selected',tabs:{'aws-mock-exam':true}}, 'aws', 'Mock exam'), true);
});
