import { awsQuestions } from './awsPractice.js';

export const awsMockDomains = [
  { id: 'security', label: 'Secure architectures', count: 18 },
  { id: 'resilience', label: 'Resilient architectures', count: 16 },
  { id: 'performance', label: 'High-performing architectures', count: 14 },
  { id: 'cost', label: 'Cost-optimized architectures', count: 12 },
];
// Infer the primary domain from the scenario's requirements, not its answer key.
export function awsQuestionDomain(question) {
  const text = question.prompt.join(' ').toLowerCase();
  const rules = [
    ['cost', /cost|cheapest|least expensive|budget|economical|pricing/g],
    ['security', /secur|encrypt|permission|unauthorized|authentication|authorization|compliance|sensitive|iam|credentials|private access/g],
    ['resilience', /availab|resilien|disaster|recovery|failover|fault|durab|backup|recover|rpo|rto|decoupl/g],
    ['performance', /performance|latency|throughput|iops|fast|scal|cache|real.time/g],
  ];
  const ranked = rules.map(([id, pattern]) => ({ id, score: [...text.matchAll(pattern)].length }))
    .sort((a, b) => b.score - a.score);
  return ranked[0].score ? ranked[0].id : 'performance';
}
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createAwsMockExam(random = Math.random, bank = awsQuestions) {
  const selected = awsMockDomains.flatMap(domain => {
    const pool = bank.filter(q => !q.sourceIssue && Array.isArray(q.answers) && q.answers.length === q.selectCount && awsQuestionDomain(q) === domain.id);
    if (pool.length < domain.count) throw new Error(`Not enough questions for ${domain.label}`);
    return shuffle(pool, random).slice(0, domain.count).map(q => ({ ...q, examDomain: domain.id }));
  });
  return shuffle(selected, random);
}
