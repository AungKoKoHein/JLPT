import test from 'node:test';
import assert from 'node:assert/strict';
import { awsChapters } from '../src/awsChapters.js';
import { awsPart2Chapters } from '../src/awsPart2Chapters.js';
import { awsPart3Chapters, awsPart4Chapters } from '../src/awsPerformanceCostChapters.js';
import { awsBeginnerLessons, awsFoundationTopics } from '../src/awsBeginnerLessons.js';

const chapters = [...awsChapters, ...awsPart2Chapters, ...awsPart3Chapters, ...awsPart4Chapters];
test('every handbook chapter has a complete Myanmar introduction and an acyclic prerequisite path', () => {
  assert.deepEqual(Object.keys(awsBeginnerLessons).map(Number), chapters.map(chapter => chapter.id));
  const myanmar = /[\u1000-\u109f]/;
  for (const chapter of chapters) {
    const guide = awsBeginnerLessons[chapter.id];
    for (const value of [guide.goal, guide.mistake, guide.question, guide.answer, ...guide.steps, ...guide.terms.map(term => term[1])]) assert.match(value, myanmar, `Chapter ${chapter.id}`);
    assert.ok(guide.terms.length >= 3 && guide.steps.length >= 3);
    for (const id of guide.prerequisites) {
      assert.ok(chapters.some(item => item.id === id), `Chapter ${chapter.id} links to missing chapter ${id}`);
      assert.ok(id < chapter.id, 'Prerequisites cannot depend on later chapters');
    }
  }
  assert.ok(awsFoundationTopics.length >= 8);
  for (const [, explanation] of awsFoundationTopics) assert.match(explanation, myanmar);
});
