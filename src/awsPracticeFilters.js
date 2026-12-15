import { awsReviewedDomains, awsReviewedServices, questionReview } from './awsQuestionReview.js';
import { awsServices } from './awsServiceCatalog.js';

export function practiceQuestionTopic(question) {
  const service = question.services?.[0] || awsReviewedServices[question.id];
  return { service, chapter:question.chapter || awsServices.find(item=>item.id===service)?.chapter, domain:question.examDomain || awsReviewedDomains[question.id] };
}
export function matchesAwsPracticeFilter(question, filters, { answers = {}, submitted = {}, bookmarks = {} } = {}) {
  const topic = practiceQuestionTopic(question);
  if (filters.service && topic.service !== filters.service) return false;
  if (filters.chapter && topic.chapter !== Number(filters.chapter)) return false;
  if (filters.domain && topic.domain !== filters.domain) return false;
  if (filters.review === 'bookmarked' && !bookmarks[question.id]) return false;
  if (filters.review === 'incorrect' && (!submitted[question.id] || question.answers.length === (answers[question.id] || []).length && question.answers.every(answer=>(answers[question.id]||[]).includes(answer)))) return false;
  if (filters.review === 'needs-review' && questionReview(question).answerReviewed && !questionReview(question).issue) return false;
  return true;
}
