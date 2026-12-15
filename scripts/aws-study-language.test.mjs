import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { awsTechnicalTerms, preserveAwsTechnicalTerms, isAwsTechnicalTerm } from '../src/awsTechnicalTerms.js';
import { readAwsStudyLanguage, awsStudyLanguageKey, translateAwsStudyText, compileAwsStudyTemplates, normalizeAwsTranslation } from '../src/awsStudyLanguage.js';

test('AWS language preference is validated, defaults to Myanmar and tolerates unavailable storage', () => {
  for (const language of ['my','en','ja']) assert.equal(readAwsStudyLanguage({getItem:key=>key===awsStudyLanguageKey ? language : null}), language);
  for (const language of [null,'','de','__proto__']) assert.equal(readAwsStudyLanguage({getItem:()=>language}), 'my');
  assert.equal(readAwsStudyLanguage({getItem:()=>{throw Error('storage disabled');}}),'my');
});
test('all collected AWS study strings have bundled target languages and reviewed corrections survive regeneration', () => {
  const source=JSON.parse(fs.readFileSync(new URL('../src/awsStudyTranslationSource.json',import.meta.url),'utf8'));
  const overrides=JSON.parse(fs.readFileSync(new URL('../src/awsStudyTranslationOverrides.json',import.meta.url),'utf8'));
  assert.equal(new Set(source.texts).size, source.texts.length);
  assert.equal(Object.keys(source.titles).length,90);
  for(const language of ['my','en','ja']) {
    const dictionary={...JSON.parse(fs.readFileSync(new URL(`../src/awsStudyTranslations.${language}.json`,import.meta.url),'utf8')),...overrides[language]};
    for(const text of source.texts) {
      const native=/[\u1000-\u109f]/.test(text)?'my':/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)?'ja':'en';
      if(native===language)continue;
      assert.equal(typeof dictionary[text], 'string', `${language}: ${text.slice(0,80)}`);
      assert.ok(dictionary[text].trim());
      assert.doesNotMatch(dictionary[text],/ZX[QF]\s*\d|QXZ|FXZ/);
      if(language!=='my')assert.doesNotMatch(normalizeAwsTranslation(dictionary[text],language),/[\u1000-\u109f]/);
    }
  }
  assert.match(overrides.ja['Encryption protects confidentiality, not accidental deletion.'],/誤削除.*ではありません/);
  assert.match(overrides.en['Multi-AZ ဟုသာ မပြောပါနှင့်'],/deployment type/);
  assert.equal(normalizeAwsTranslation('၈၊ ၁။','en'),'8, 1.');
  assert.equal(normalizeAwsTranslation('၈၊ ၁။','my'),'၈၊ ၁။');
});
test('technical terminology stays English, including native Japanese notes and Myanmar explanations', () => {
  for(const [english,aliases] of awsTechnicalTerms) {
    assert.equal(isAwsTechnicalTerm(english),true);
    assert.equal(preserveAwsTechnicalTerms(english),english);
    for(const alias of aliases)assert.equal(preserveAwsTechnicalTerms(alias),english,alias);
  }
  assert.equal(preserveAwsTechnicalTerms('暗号化と認証、データベースのバックアップ'),'EncryptionとAuthentication、DatabaseのBackup');
  assert.equal(preserveAwsTechnicalTerms('ログイン、カタログ、ロールバック'),'Sign-in、Catalog、Rollback');
  assert.equal(preserveAwsTechnicalTerms('マルチリージョンとグローバルテーブル'),'Multi-RegionとGlobal Tables');
  assert.equal(preserveAwsTechnicalTerms('ကုဒ်ဝှက်ခြင်းနှင့် ဒေတာဘေ့စ်'),'Encryptionနှင့် Database');
  const sample='IAM RoleでS3 BucketをReadする';
  assert.equal(preserveAwsTechnicalTerms(preserveAwsTechnicalTerms(sample)),sample);
});
test('translations preserve whitespace, unknown technical text and formatted quantities', () => {
  const templates = compileAwsStudyTemplates(['Question {0} / {1}', 'Cost ({0})']);
  const dictionary = { Next:'次へ', 'Question {0} / {1}':'問題 {0} / {1}', 'Cost ({0})':'費用（{0}）' };
  assert.equal(translateAwsStudyText(' Next ',dictionary,templates),' 次へ ');
  assert.equal(translateAwsStudyText('Question 12 / 65',dictionary,templates),'問題 12 / 65');
  assert.equal(translateAwsStudyText('Cost ($1.20)',dictionary,templates),'費用（$1.20）');
  assert.equal(translateAwsStudyText('Cost [$1.20]',dictionary,templates),'Cost [$1.20]');
  assert.equal(translateAwsStudyText('arn:aws:s3:::example',dictionary,templates),'arn:aws:s3:::example');
  assert.equal(translateAwsStudyText('__proto__',dictionary,templates),'__proto__');
  assert.equal(translateAwsStudyText('   ',dictionary,templates),'   ');
});
