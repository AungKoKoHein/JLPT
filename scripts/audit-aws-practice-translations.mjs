import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { awsQuestions } from '../src/awsPractice.js';
import translations from '../src/awsPracticeTranslations.json' with { type: 'json' };
import glossary from '../src/awsPracticeTranslationGlossary.json' with { type: 'json' };

const report = {
  providers: ['Google Translate', 'Microsoft Translator (temporary anonymous guest session)'],
  qualityScope: 'Machine translation with automated checks, terminology corrections, and sample review. This is not a complete human linguistic review.',
  sampleReview: {
    questionNumbers: [1, 4, 18, 20, 40, 66, 71, 125, 127, 157, 232, 258, 279, 315, 390, 400, 410, 416, 420, 430, 477, 622, 651, 679, 684],
    scope: 'Prompts and selected choices/explanations, including private connectivity, retention, multi-answer instructions, storage, quantities, stateless processing, and idempotency.',
    corrections: 'Source-controlled terminology normalizations and explicit translation overrides are applied by the generator review pass.'
  },
  sourceFingerprint: createHash('sha256').update(JSON.stringify(awsQuestions)).digest('hex'),
  questionCount: awsQuestions.length,
  translated: { my: 0, ja: 0 },
  missing: [],
  issues: [],
};
const numbers = value => value.normalize('NFKC').match(/(?<!\w)\d+(?:[.,:/-]\d+)*/g) || [];
for (const question of awsQuestions) {
  for (const language of ['my', 'ja']) {
    const localized = translations[question.id]?.[language];
    if (!localized) {
      report.missing.push({ number: question.number, language });
      continue;
    }
    report.translated[language]++;
    if (localized.prompt.length !== question.prompt.length || localized.choices.length !== question.choices.length) {
      report.issues.push({ number: question.number, language, check: 'field alignment' });
      continue;
    }
    const sourceFields = [...question.prompt, ...question.choices, question.explanation || '', question.sourceIssue || ''];
    const targetFields = [...localized.prompt, ...localized.choices, localized.explanation, localized.sourceIssue];
    sourceFields.forEach((source, field) => {
      const target = targetFields[field];
      const add = (check, detail) => report.issues.push({ number: question.number, language, field, check, detail });
      if (typeof target !== 'string' || Boolean(source.trim()) !== Boolean(target.trim())) {
        add('missing text');
        return;
      }
      if (/ZX(?:Q\d+QXZ|F\d+FXZ)|\ufffd/.test(target)) add('unresolved placeholder');
      const remaining = numbers(target);
      for (const number of numbers(source)) {
        const index = remaining.indexOf(number);
        if (index < 0) add('missing numeric value', number);
        else remaining.splice(index, 1);
      }
      const terms = [...glossary.serviceNames, ...(language === 'my' ? glossary.myanmarTerms : [])];
      for (const term of terms) if (source.includes(term) && !target.includes(term)) add('technical term', term);
    });
  }
}
report.complete = report.missing.length === 0 && report.issues.length === 0;
fs.writeFileSync(new URL('../docs/aws-practice-translation-review.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ complete: report.complete, translated: report.translated, missing: report.missing.length, issues: report.issues.length }));
if (!report.complete) process.exitCode = 1;
