import fs from 'node:fs';
import { parseSync } from 'rolldown/utils';
import { awsAllChapters, awsServices, awsServiceCategories } from '../src/awsServiceCatalog.js';
import { awsBeginnerLessons, awsFoundationTopics, awsBeginnerSources } from '../src/awsBeginnerLessons.js';
import { awsStudySupplements } from '../src/awsStudySupplements.js';
import { awsLabs } from '../src/awsLabs.js';
import { awsArchitectures } from '../src/awsArchitectures.js';
import { awsReviewedAnswers } from '../src/awsReviewedAnswers.js';
import { awsQuestionIssues } from '../src/awsQuestionReview.js';
import { awsMockDomains } from '../src/awsMockExam.js';

export const componentFiles = ['AwsApp','AwsBeginnerGuide','AwsChapterBody','AwsExercises','AwsStudyGuide','AwsArchitectures','AwsLabs','AwsPracticeSession','AwsMockExam'];
const texts = new Set(), templates = new Set();
const protectedTerms = new Set(awsServices.map(service => service.name));
const add = value => {
  const text = value.trim();
  if(/^日本語(?:ノート|総まとめ)$/.test(text)) { texts.add('Note'); return; }
  if (/^[A-F] — /.test(text) && text.includes('\n\n')) {
    text.split('\n\n').forEach(part => add(part.replace(/^[A-F] — /,'')));
    return;
  }
  if (text.length > 1 && /[A-Za-z\u1000-\u109f\u3040-\u30ff\u4e00-\u9fff]/.test(text) && !/^https?:|^\.{1,2}\/|^[\w-]+\.(?:jsx?|css|json)$/.test(text)) texts.add(text);
};
const skip = new Set(['id','type','lang','en','my','url','src','category','services','examDomain','answerSource','reviewedKey','answerReviewedAt','rationaleLanguage']);
function collect(value) {
  if (typeof value === 'string') add(value);
  else if (Array.isArray(value)) value.forEach(collect);
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'name') { protectedTerms.add(item); continue; }
      if (!skip.has(key)) collect(item);
    }
  }
}
[awsAllChapters,awsServices,awsServiceCategories,awsBeginnerLessons,awsFoundationTopics,awsBeginnerSources,awsStudySupplements,awsLabs,awsArchitectures,awsReviewedAnswers,awsQuestionIssues,awsMockDomains].forEach(collect);
for (const file of componentFiles) {
  const source = parseSync(`${file}.jsx`, fs.readFileSync(`src/${file}.jsx`,'utf8')).program;
  function visit(node) {
    if (node.type === 'JSXText') add(node.value.replace(/\s+/g,' '));
    if (node.type === 'Literal' && typeof node.value === 'string' && (/[\u1000-\u109f\u3040-\u30ff\u4e00-\u9fff]/.test(node.value) || /[A-Z]|\s/.test(node.value))) add(node.value);
    if (node.type === 'TemplateLiteral' && node.expressions.length) {
      const text = node.quasis.map((part,index)=>(index ? `{${index-1}}` : '') + part.value.cooked).join('');
      if (/[\u1000-\u109f]|[A-Za-z]{3}\s/.test(text) && text.length < 1500 && !text.includes('className')) { templates.add(text.trim()); add(text); }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(item=>{if(item?.type)visit(item);});
      else if (value?.type) visit(value);
    }
  }
  visit(source);
}
// Native language names, product identities and internal tokens are never translated.
for (const term of [...protectedTerms,'AWS','AWS SAA-C03','English','မြန်မာ','日本語','A–F']) texts.delete(term);
const titles = Object.fromEntries(awsAllChapters.flatMap(chapter => [chapter.my,chapter.en,chapter.ja].map(source => [source,{my:chapter.my,en:chapter.en,ja:chapter.ja}])));
for (const source of Object.keys(titles)) texts.add(source);
fs.mkdirSync('.tmp-python',{recursive:true});
fs.writeFileSync('.tmp-python/aws-study-translation-source.json', JSON.stringify({texts:[...texts],templates:[...templates],protectedTerms:[...protectedTerms],titles},null,2)+'\n');
fs.writeFileSync('src/awsStudyTranslationSource.json', JSON.stringify({texts:[...texts],templates:[...templates],protectedTerms:[...protectedTerms],titles},null,2)+'\n');
fs.writeFileSync('src/awsStudyTranslationTemplates.json',JSON.stringify([...templates],null,2)+'\n');
console.log(`Collected ${texts.size} exact strings (${[...texts].reduce((n,s)=>n+s.length,0)} characters), ${templates.size} templates.`);
