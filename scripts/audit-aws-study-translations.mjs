import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { normalizeAwsTranslation } from '../src/awsStudyLanguage.js';
import { preserveAwsTechnicalTerms, awsTechnicalTerms } from '../src/awsTechnicalTerms.js';
const source = JSON.parse(fs.readFileSync('src/awsStudyTranslationSource.json','utf8'));
const overrides = JSON.parse(fs.readFileSync('src/awsStudyTranslationOverrides.json','utf8'));
const reviewedPath = 'src/awsStudyTranslationReviewed.json';
const reviewed = fs.existsSync(reviewedPath) ? JSON.parse(fs.readFileSync(reviewedPath,'utf8')) : {};
const sourceLanguage = text => /[\u1000-\u109f]/.test(text) ? 'my' : /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? 'ja' : 'en';
const numbers = text => text.match(/(?<![A-Za-z])\b\d+(?:[.,:/-]\d+)*(?:%|[A-Za-z]+)?/g) || [];
const count = values => { const result=new Map();for(const value of values)result.set(value,(result.get(value)||0)+1);return result; };
const missingNumbers = (original,translated) => [...count(numbers(original))].filter(([number,total])=>(count(numbers(translated)).get(number)||0)<total).map(([number])=>number);
const negative = text => /မဟုတ်|မ[^။]{0,35}ပါနှင့်|ない|なく|禁止|不要|\b(?:not|cannot|never|without|avoid|neither|nor)\b/i.test(text.replaceAll('သို့မဟုတ်',''));
const negativeTarget = {
  en:/\bnot\b|\bno\b|cannot|can.t|don.t|doesn.t|avoid|never|without|rather|instead|different|separate|inappropriate|unnecessary|prevent|won.t|isn.t|unable|shouldn.t|unavailable|neither|\bnor\b|lack|absence|distinct|remain|retain|only/i,
  ja:/ない|なく|なし|ません|ず|不要|避|異な|別|区別|禁止|不可|未|限り|違|だけ|のみ|注意|必要/,
  my:/မ|ရှောင်|သီးခြား|အစား|ကွဲ|သာ/,
};
const report = { checkedAt:new Date().toISOString(), sourceHash:createHash('sha256').update(JSON.stringify(source.texts)).digest('hex'), technicalTermCount:awsTechnicalTerms.length,technicalTermHash:createHash('sha256').update(JSON.stringify(awsTechnicalTerms)).digest('hex'),sourceStrings:source.texts.length, languages:{}, blockingIssues:[], semanticReviewCandidates:[] };
for (const language of ['my','en','ja']) {
  const generated=JSON.parse(fs.readFileSync(`src/awsStudyTranslations.${language}.json`,'utf8'));
  const dictionary=Object.fromEntries(Object.entries({...generated,...overrides[language]}).map(([key,text])=>[key,preserveAwsTechnicalTerms(normalizeAwsTranslation(text,language))]));
  const required=source.texts.filter(text=>sourceLanguage(text)!==language);
  report.languages[language]={required:required.length,available:required.filter(text=>typeof dictionary[text]==='string'&&dictionary[text].trim()).length,manualCorrections:Object.keys(overrides[language]).length,reviewedCandidates:(reviewed[language]||[]).length};
  for (const text of required) {
    const translated=dictionary[text];
    const item={language,source:text,translation:translated||''};
    if (!translated?.trim()) {report.blockingIssues.push({...item,issue:'missing-translation'});continue;}
    if (/ZX[QF]\s*\d|QXZ|FXZ/.test(translated)) report.blockingIssues.push({...item,issue:'unrestored-placeholder'});
    if (language!=='my' && /[\u1000-\u109f]/.test(translated)) report.blockingIssues.push({...item,issue:'untranslated-myanmar'});
    if (language!=='ja' && /[\u3040-\u30ff\u4e00-\u9fff]/.test(translated)) report.blockingIssues.push({...item,issue:'untranslated-japanese'});
    const authored=Object.hasOwn(source.titles,text)||Object.hasOwn(overrides[language],text);
    if (!authored) {
      const missing=missingNumbers(text,translated);
      if(missing.length)report.blockingIssues.push({...item,issue:'missing-quantity',missing});
      const missingTerms=source.protectedTerms.filter(term=>term.length>2&&text.includes(term)&&!translated.includes(term));
      if(missingTerms.length)report.blockingIssues.push({...item,issue:'missing-protected-term',missing:missingTerms});
    }
    if (!authored && negative(text) && !negativeTarget[language].test(translated) && !(reviewed[language]||[]).includes(text)) report.semanticReviewCandidates.push(item);
    if (!authored && language!=='en' && !(reviewed[language]||[]).includes(text)) {
      let ordinary=translated;
      for(const [term] of awsTechnicalTerms)ordinary=ordinary.replaceAll(term,'');
      const prose=ordinary.match(/\b(?:the|and|is|are|not|this|that|with|must|should|can|will|have|does|to|from|for|of|in|an)\b/gi)||[];
      if(prose.length>=3)report.semanticReviewCandidates.push({...item,issue:'english-prose-in-translation'});
    }
    if(!authored && language==='my' && !(reviewed.my||[]).includes(text)) {
      const sentences=text.split(/(?<=[.!?])\s+/);
      const targets=translated.split(/(?<=။)\s*|(?<=[.!?])\s+/).filter(Boolean);
      if(sentences.length===targets.length) {
        sentences.forEach((sentence,index)=>{
          if(/\bnot\b|cannot|without|never|doesn.t|can.t/i.test(sentence) && !/မ(?![\u102b-\u103e])|ကင်း|လွတ်|ရှောင်|သီးခြား|အစား|ကွဲ|သာ/.test(targets[index]))report.semanticReviewCandidates.push({...item,issue:'check-myanmar-negation',sentence,targetSentence:targets[index]});
        });
      }
    }
  }
}
fs.mkdirSync('docs',{recursive:true});
if(!process.argv.includes('--check'))fs.writeFileSync('docs/aws-language-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({sourceStrings:report.sourceStrings,languages:report.languages,blockingIssues:report.blockingIssues.length,semanticReviewCandidates:report.semanticReviewCandidates.length,sample:report.blockingIssues.slice(0,3)},null,2));
if(report.blockingIssues.length||report.semanticReviewCandidates.length)process.exitCode=1;
