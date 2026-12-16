import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainAwsMyanmar } from '../src/awsPlainMyanmar.js';
import { localizeAwsQuestion } from '../src/awsPracticeLanguage.js';

test('Myanmar prose keeps negation, service names, code and quantities', () => {
  const input = 'သို့သော် Multi-AZ သည် backup မဟုတ်ပါ။ S3 ကို 30 days အသုံးပြုနိုင်သည်။ `အသုံးပြုသည်` https://example.com/path';
  const output = plainAwsMyanmar(input);
  assert.equal(output, 'ဒါပေမယ့် Multi-AZ က backup မဟုတ်ဘူး။ S3 ကို 30 days သုံးနိုင်တယ်။ `အသုံးပြုသည်` https://example.com/path');
  assert.equal(plainAwsMyanmar(output), output);
  assert.equal(plainAwsMyanmar('မရှိပါဘူး။'), 'မရှိဘူး။');
});

test('question localization preserves answers, options and non-Myanmar copy', () => {
  const question = { id: 'plain-language-check', answers: ['B'], options: [{id:'B',text:'Amazon S3'}],
    localized: { my: {prompt:['S3 ကို အသုံးပြုနိုင်သည်။'], explanation:'backup မဟုတ်ပါ။'},
      en: {prompt:['Use Amazon S3.'], explanation:'Not a backup.'} } };
  const result = localizeAwsQuestion(question, 'my');
  assert.deepEqual(result.prompt, ['S3 ကို သုံးနိုင်တယ်။']);
  assert.equal(result.explanation, 'backup မဟုတ်ဘူး။');
  assert.deepEqual(result.answers, question.answers);
  assert.deepEqual(result.options, question.options);
  assert.equal(localizeAwsQuestion(question, 'en').explanation, 'Not a backup.');
});
