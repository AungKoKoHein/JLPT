import test from 'node:test';
import assert from 'node:assert/strict';
import { japaneseAwsTechnicalTerms as japanese, preserveAwsTechnicalTerms } from '../src/awsTechnicalTerms.js';
import { localizeAwsQuestion } from '../src/awsPracticeLanguage.js';

test('Japanese mode uses Japanese technical vocabulary, including plural English terms', () => {
  assert.equal(japanese('Encryption、High Availability、IAM Role、S3 buckets、policies'), '暗号化、高可用性、IAM ロール、S3 バケット、ポリシー');
  assert.equal(japanese('暗号化と認証、データベースのバックアップ'), '暗号化と認証、データベースのバックアップ');
  assert.equal(japanese(japanese('Bucket and Encryption')), japanese('Bucket and Encryption'));
  assert.equal(preserveAwsTechnicalTerms('暗号化'), 'Encryption');
});

test('official service names, API actions, links and code remain usable', () => {
  const text = 'AWS Backup / Amazon CloudWatch Logs / Amazon S3 / s3:GetObject / `Bucket` / https://example.com/Backup / arn:aws:s3:::my-bucket / {0}';
  assert.equal(japanese(text), text);
  assert.equal(japanese('GetObject AssumeRole CloudFormation ResourceName'), 'GetObject AssumeRole CloudFormation ResourceName');
});

test('Japanese questions, choices and explanations use the same terms without altering grading', () => {
  const question = {id:'japanese-terms-check', answers:['B'], localized:{ja:{prompt:['S3 Bucket の Encryption'], choices:['Backup','IAM Role'], explanation:'High Availability'}}};
  const result = localizeAwsQuestion(question, 'ja');
  assert.deepEqual(result.prompt,['S3 バケット の 暗号化']);
  assert.deepEqual(result.choices,['バックアップ','IAM ロール']);
  assert.equal(result.explanation,'高可用性');
  assert.deepEqual(result.answers,['B']);
  assert.deepEqual(question.localized.ja.choices,['Backup','IAM Role']);
});
