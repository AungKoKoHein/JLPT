import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { awsQuestions, awsPracticeTitle, toggleAwsAnswer, awsAnswerStatus } from '../src/awsPractice.js';
import { awsPracticeLanguages, awsPracticeLabels, hasAwsPracticeTranslation, localizeAwsQuestion } from '../src/awsPracticeLanguage.js';
import translationGlossary from '../src/awsPracticeTranslationGlossary.json' with { type: 'json' };
import { japaneseAwsTechnicalTerms } from '../src/awsTechnicalTerms.js';

test('practice languages preserve question identities, answer order, and grading', () => {
  assert.deepEqual(awsPracticeLanguages, ['my', 'en', 'ja']);
  for (const labels of Object.values(awsPracticeLabels)) {
    for (const language of awsPracticeLanguages) assert.ok(labels[language]?.trim());
  }
  for (const question of awsQuestions) {
    for (const language of awsPracticeLanguages) {
      const localized = localizeAwsQuestion(question, language);
      assert.equal(localized.id, question.id);
      assert.equal(localized.choices.length, question.choices.length);
      assert.equal(localized.prompt.length, question.prompt.length);
      assert.deepEqual(localized.answers, question.answers);
      assert.equal(localized.promptImages, question.promptImages);
      assert.equal(localized.choiceImages, question.choiceImages);
      assert.equal(awsAnswerStatus(localized, question.answers, true), 'Correct');
    }
    assert.equal(localizeAwsQuestion(question, 'en'), question);
  }
});

test('all 684 practice questions have complete Myanmar and Japanese text', () => {
  const bank = JSON.parse(fs.readFileSync(new URL('../src/awsPracticeTranslations.json', import.meta.url), 'utf8'));
  assert.equal(Object.keys(bank).length, 684);
  const numbers = value => value.normalize('NFKC').match(/(?<!\w)\d+(?:[.,:/-]\d+)*/g) || [];
  const ordinary = new Set(['MOST', 'LEAST', 'NOT', 'COST', 'EFFECTIVE', 'LOWEST', 'BEST', 'HIGHEST', 'MINIMUM', 'MAXIMUM', 'ONLY', 'ALL', 'ANY', 'AND', 'OR', 'THE', 'NO', 'NEW', 'EXCEPT', 'SMALLEST', 'NONE', 'FEWEST', 'CRITICAL']);
  const timeUnits = [
    [/\b\d+(?:\.\d+)?\s+seconds?\b/i, { my: /စက္ကန့်|စက္ကန့်|seconds?/i, ja: /秒|seconds?/i }],
    [/\b\d+(?:\.\d+)?\s+minutes?\b/i, { my: /မိနစ်|minutes?/i, ja: /分|minutes?/i }],
    [/\b\d+(?:\.\d+)?\s+hours?\b/i, { my: /နာရီ|hours?/i, ja: /時間|時|hours?/i }],
    [/\b\d+(?:\.\d+)?\s+days?\b/i, { my: /ရက်|နေ့|days?/i, ja: /日|days?/i }],
    [/\b\d+(?:\.\d+)?\s+weeks?\b/i, { my: /ပတ်|weeks?/i, ja: /週|weeks?/i }],
    [/\b\d+(?:\.\d+)?\s+months?\b/i, { my: /လ|months?/i, ja: /月|months?/i }],
    [/\b\d+(?:\.\d+)?\s+years?\b/i, { my: /နှစ်|years?/i, ja: /年|years?/i }],
  ];
  for (const question of awsQuestions) {
    assert.deepEqual(Object.keys(bank[question.id]).sort(), ['ja', 'my']);
    for (const language of ['my', 'ja']) {
      const context = `${question.id} ${language}`;
      assert.ok(hasAwsPracticeTranslation(question, language), context);
      const localized = localizeAwsQuestion(question, language);
      assert.match(localized.prompt.join(' '), language === 'my' ? /[\u1000-\u109f]/ : /[\u3040-\u30ff\u4e00-\u9fff]/, context);
      if (question.selectCount > 1) {
        const instructions = localized.prompt.join(' ').slice(-180);
        const countPattern = language === 'ja'
          ? question.selectCount === 2 ? /2|２|二/ : /3|３|三/
          : question.selectCount === 2 ? /နှစ်|၂|2/ : /သုံး|၃|3/;
        assert.match(instructions, countPattern, `${context} multiple-answer instruction`);
      }
      const originalFields = [...question.prompt, ...question.choices, question.explanation || '', question.sourceIssue || ''];
      const translatedFields = [...localized.prompt, ...localized.choices, localized.explanation, localized.sourceIssue];
      assert.equal(translatedFields.length, originalFields.length, context);
      originalFields.forEach((source, index) => {
        const target = translatedFields[index];
        assert.equal(typeof target, 'string', `${context} field ${index}`);
        assert.equal(Boolean(target.trim()), Boolean(source.trim()), `${context} field ${index} empty text`);
        assert.doesNotMatch(target, /ZX(?:Q\d+QXZ|F\d+FXZ)|\ufffd/, `${context} unresolved translation token`);
        const remaining = numbers(target);
        for (const number of numbers(source)) {
          const position = remaining.indexOf(number);
          assert.ok(position >= 0, `${context} field ${index} missing numeric value ${number}`);
          remaining.splice(position, 1);
        }
        for (const [sourceUnit, translatedUnit] of timeUnits) {
          if (sourceUnit.test(source)) assert.match(target, translatedUnit[language], `${context} field ${index} missing time unit ${sourceUnit}`);
        }
        for (const acronym of source.match(/\b[A-Z][A-Z0-9]*(?:[-_][A-Z0-9]+)*\b/g) || []) {
          if (acronym.length === 1) continue;
          if (!ordinary.has(acronym)) assert.ok(target.includes(acronym), `${context} field ${index} missing ${acronym}`);
        }
        for (const service of [...translationGlossary.serviceNames, ...(language === 'my' ? translationGlossary.myanmarTerms : [])]) {
          if (source.includes(service)) assert.ok(target.includes(service) || (language === 'ja' && target.includes(japaneseAwsTechnicalTerms(service))), `${context} field ${index} missing ${service}`);
        }
        if (language === 'my') {
          for (const correction of translationGlossary.myanmarCorrections) {
            if (source.toLowerCase().includes(correction.source) && !(correction.unlessSource && source.toLowerCase().includes(correction.unlessSource))) assert.ok(!target.includes(correction.from), `${context} incorrect technical meaning: ${correction.source}`);
          }
        }
      });
    }
  }
});

test('AWS PDF import includes all 684 numbered questions, choices, and policy images', () => {
  assert.equal(awsPracticeTitle, 'AWS Certified Solutions Architect Associate SAA-C03 (1).pdf');
  assert.deepEqual(awsQuestions.map(q => q.number), Array.from({ length: 684 }, (_, i) => i + 1));
  const images = [];
  const counts = { 1: 0, 2: 0, 3: 0 };
  for (const q of awsQuestions) {
    counts[q.selectCount]++;
    assert.ok(q.prompt.join('').length > 20);
    assert.ok(q.choices.length >= 4 && q.choices.length <= 6);
    assert.ok(q.sourcePage >= 2 && q.sourcePage <= 248);
    q.choices.forEach((choice, index) => assert.ok(choice || q.choiceImages[String.fromCharCode(65 + index)]));
    images.push(...q.promptImages, ...Object.values(q.choiceImages));
  }
  assert.deepEqual(counts, { 1: 598, 2: 76, 3: 10 });
  assert.equal(images.length, 11);
  images.forEach(asset => assert.ok(fs.existsSync(new URL(`../public${asset.src}`, import.meta.url))));
  assert.equal(Object.keys(awsQuestions[476].choiceImages).length, 4);
  assert.ok(awsQuestions[124].sourceIssue);
});

test('single selections replace the prior answer and multiple selections stop at the requested count', () => {
  assert.deepEqual(toggleAwsAnswer(['A'], 'D', 1), ['D']);
  assert.deepEqual(toggleAwsAnswer(['D'], 'D', 1), []);
  assert.deepEqual(toggleAwsAnswer(['A'], 'B', 2), ['A', 'B']);
  assert.deepEqual(toggleAwsAnswer(['A', 'B'], 'C', 2), ['A', 'B']);
  assert.deepEqual(toggleAwsAnswer(['A', 'B'], 'B', 2), ['A']);
  assert.deepEqual(toggleAwsAnswer(['A', 'B'], 'F', 3), ['A', 'B', 'F']);
});

test('every question has a valid answer key with exactly the required number of choices', () => {
  assert.equal(awsQuestions.filter(q => Array.isArray(q.answers)).length, 684);
  for (const question of awsQuestions) {
    assert.equal(question.answers.length, question.selectCount, `Question ${question.number}`);
    assert.equal(new Set(question.answers).size, question.answers.length);
    for (const letter of question.answers) assert.ok('ABCDEF'.slice(0, question.choices.length).includes(letter));
    assert.ok(question.answerSource);
    assert.equal(awsAnswerStatus(question, question.answers, true), 'Correct');
  }
  assert.equal(awsAnswerStatus(awsQuestions[0], ['A'], false), 'Unchecked');
  assert.equal(awsAnswerStatus(awsQuestions[0], ['A'], true), 'Correct');
  assert.equal(awsAnswerStatus(awsQuestions[0], ['D'], true), 'Review');
  assert.equal(awsAnswerStatus(awsQuestions[17], ['B', 'A'], true), 'Correct');
  assert.equal(awsAnswerStatus(awsQuestions[17], ['A'], true), 'Review');
  assert.equal(awsAnswerStatus(awsQuestions[17], ['A', 'C'], true), 'Review');
});

test('supplemented answers keep explanations and primary-source references', () => {
  const supplemented = awsQuestions.filter(q => q.answerSource === 'aws-documentation-inference');
  assert.equal(supplemented.length, 49);
  for (const question of supplemented) {
    assert.ok(question.explanation);
    assert.ok(question.references.length > 0);
    question.references.forEach(reference => assert.ok(new URL(reference.url).hostname.endsWith('aws.amazon.com')));
  }
  assert.deepEqual(awsQuestions[124].answers, ['A', 'E']);
  assert.deepEqual(awsQuestions[156].answers, ['D', 'E']);
  assert.deepEqual(awsQuestions[231].answers, ['C']);
  assert.deepEqual(awsQuestions[314].answers, ['D']);
  assert.deepEqual(awsQuestions[422].answers, ['A', 'B']);
  assert.deepEqual(awsQuestions[476].answers, ['D']);
  assert.deepEqual(awsQuestions[678].answers, ['A', 'C', 'E']);
  assert.deepEqual(awsQuestions[678].providedAnswers, ['B', 'C', 'E']);
});
