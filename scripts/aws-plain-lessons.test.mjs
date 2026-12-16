import test from 'node:test';
import assert from 'node:assert/strict';
import { awsPlainLessons } from '../src/awsPlainLessons.js';
import { awsPlainWalkthroughs } from '../src/awsPlainWalkthroughs.js';
import { awsPlainLabNotes } from '../src/awsPlainLabNotes.js';
import { awsAllChapters, awsServices } from '../src/awsServiceCatalog.js';
import { awsArchitectures } from '../src/awsArchitectures.js';
import { awsLabs } from '../src/awsLabs.js';
import { studyNotesForQuestion } from '../src/awsQuestionStudyNotes.js';
import { awsPlainEnglishLessons } from '../src/awsPlainEnglishLessons.js';
import { awsPlainEnglishWalkthroughs, awsPlainEnglishLabNotes } from '../src/awsPlainEnglishWalkthroughs.js';
import { awsPlainEnglishTerms, awsPlainEnglishFoundations } from '../src/awsPlainEnglishTerms.js';
import { awsBeginnerLessons } from '../src/awsBeginnerLessons.js';

test('all chapters and service-guide topic links have authored Myanmar examples and checks', () => {
  assert.equal(awsAllChapters.length, 30);
  for (const chapter of awsAllChapters) {
    const lesson = awsPlainLessons[chapter.id];
    assert.equal(lesson.length, 5, `Chapter ${chapter.id}`);
    assert.ok(lesson.every(text => typeof text === 'string' && /[\u1000-\u109f]/.test(text) && text.trim()));
  }
  for (const service of awsServices) assert.ok(awsPlainLessons[service.chapter], service.name);
});

test('every diagram and lab has its own walkthrough', () => {
  for (const diagram of awsArchitectures) assert.equal(awsPlainWalkthroughs[diagram.id]?.length, 2, diagram.id);
  for (const lab of awsLabs) assert.equal(awsPlainLabNotes[lab.id]?.length, 2, lab.id);
});

test('question reminders follow the mentioned concept and never modify the answer', () => {
  const question = {prompt:['An SQS queue can deliver a message more than once.'], answers:['C']};
  const before = structuredClone(question);
  const notes = studyNotesForQuestion(question);
  assert.equal(notes.length, 1);
  assert.match(notes[0].text, /idempotency/);
  assert.deepEqual(question, before);
  assert.deepEqual(studyNotesForQuestion({prompt:['An unrelated topic.']}), []);
});

test('English explanations cover every lesson, term, diagram and lab', () => {
  const english = text => typeof text === 'string' && text.trim() && !/[\u1000-\u109f\u3040-\u30ff]/.test(text);
  for (const chapter of awsAllChapters) {
    assert.equal(awsPlainEnglishLessons[chapter.id]?.length, 5, `Chapter ${chapter.id}`);
    assert.ok(awsPlainEnglishLessons[chapter.id].every(english));
    for (const [term] of awsBeginnerLessons[chapter.id].terms) assert.ok(english(awsPlainEnglishTerms[term]), term);
  }
  assert.equal(awsPlainEnglishFoundations.length, 8);
  for (const topic of awsPlainEnglishFoundations) assert.ok(topic.every(english));
  for (const diagram of awsArchitectures) assert.ok(awsPlainEnglishWalkthroughs[diagram.id]?.every(english), diagram.id);
  for (const lab of awsLabs) assert.ok(awsPlainEnglishLabNotes[lab.id]?.every(english), lab.id);
  const notes = studyNotesForQuestion({prompt:['An SQS queue can repeat a message.']}, 'en');
  assert.equal(notes.length, 1);
  assert.ok(english(notes[0].text));
  assert.match(notes[0].text, /idempotency/);
});
