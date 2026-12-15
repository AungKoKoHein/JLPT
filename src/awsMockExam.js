import { awsQuestions } from './awsPractice.js';
import { awsOriginalQuestions } from './awsOriginalQuestions.js';
import { questionReview } from './awsQuestionReview.js';

export const awsMockDomains = [
  { id: 'security', label: 'Secure architectures', count: 15 },
  { id: 'resilience', label: 'Resilient architectures', count: 13 },
  { id: 'performance', label: 'High-performing architectures', count: 12 },
  { id: 'cost', label: 'Cost-optimized architectures', count: 10 },
];
export const awsExamMinutes = { standard: 130, esl: 160 };
export function awsQuestionDomain(question) { return questionReview(question).domain; }
export function awsExamEligible(question) {
  return !question.sourceIssue && questionReview(question).domainReviewed && questionReview(question).answerReviewed
    && !questionReview(question).issue && Array.isArray(question.answers)
    && question.answers.length === question.selectCount;
}
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createAwsMockExam(random = Math.random, bank = [...awsQuestions, ...awsOriginalQuestions]) {
  const eligible = bank.filter(awsExamEligible);
  const scored = awsMockDomains.flatMap(domain => {
    const pool = eligible.filter(q => awsQuestionDomain(q) === domain.id);
    if (pool.length < domain.count) throw new Error(`Not enough reviewed-domain questions for ${domain.label}`);
    return shuffle(pool, random).slice(0, domain.count).map(q => ({ ...q, examDomain: domain.id, simulatedScored: true }));
  });
  const ids = new Set(scored.map(q => q.id));
  const remaining = shuffle(eligible.filter(q => !ids.has(q.id)), random);
  if (remaining.length < 15) throw new Error('Not enough unique questions for simulated unscored content');
  const unscored = remaining.slice(0, 15).map(q => ({ ...q, examDomain: awsQuestionDomain(q), simulatedScored: false }));
  return shuffle([...scored, ...unscored], random);
}
