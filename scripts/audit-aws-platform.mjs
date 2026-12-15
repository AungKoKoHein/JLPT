// Read-only source/link audit. No AWS credentials or provisioning.
import fs from 'node:fs/promises';
import { awsServices, awsAllChapters } from '../src/awsServiceCatalog.js';
import { awsQuestions } from '../src/awsPractice.js';
import { questionReview } from '../src/awsQuestionReview.js';
import { awsStudySupplements } from '../src/awsStudySupplements.js';
import { awsOriginalQuestions } from '../src/awsOriginalQuestions.js';
import { awsArchitectures } from '../src/awsArchitectures.js';
import { awsLabs } from '../src/awsLabs.js';
const source='https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.md';
const response=await fetch(source,{signal:AbortSignal.timeout(30000)});
if(!response.ok)throw Error(`Official inventory failed: ${response.status}`);
const markdown=await response.text();
const names=[...new Set([...markdown.matchAll(/^\+ ([^\[\n].+)$/gm)].map(match=>match[1].trim()))];
if (!names.length || !names.includes('Amazon S3')) throw Error('Official service list could not be parsed; refusing to report complete coverage');
const missing=names.filter(name=>!awsServices.some(service=>service.name===name));
const references=[...new Set([
  ...[...awsServices,...awsStudySupplements,...awsArchitectures,...awsLabs].flatMap(item=>item.references),
  ...[...awsQuestions,...awsOriginalQuestions].flatMap(item=>(item.references || []).map(reference=>reference.url)),
  ...awsQuestions.map(question=>questionReview(question).reference).filter(Boolean),
])];
const checks=[];
let cursor=0;
await Promise.all(Array.from({length:6},async()=>{
  while(cursor<references.length){
    const url=references[cursor++];
    try{
      const res=await fetch(url,{signal:AbortSignal.timeout(25000)});
      const body=await res.text();
      const title=body.match(/<title>([^<]+)/i)?.[1]||'';
      checks.push({url,status:res.status,finalUrl:res.url,title,needsReview:!res.ok||res.url==='https://docs.aws.amazon.com/'||/Page Not Found/i.test(title)});
    }catch(error){checks.push({url,error:error.name,needsReview:true});}
  }
}));
const questionInventory=awsQuestions.map(question=>({id:question.id,number:question.number,...questionReview(question),hasExplanation:Boolean(question.explanation),hasReferences:Boolean(question.references?.length)}));
const report={checkedAt:new Date().toISOString(),source,officialServiceCount:names.length,catalogueCount:awsServices.length,missingServices:missing,chapterCount:awsAllChapters.length,supplementCount:awsStudySupplements.length,architectureCount:awsArchitectures.length,labCount:awsLabs.length,originalQuestionCount:awsOriginalQuestions.length,linkChecks:checks.sort((a,b)=>a.url.localeCompare(b.url)),questions:questionInventory};
await fs.writeFile('docs/aws-audit-inventory.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({services:awsServices.length,officialServices:names.length,missing,linksNeedingReview:checks.filter(check=>check.needsReview),questions:questionInventory.length,manuallyClassified:questionInventory.filter(q=>q.domainReviewed).length,answersReviewed:questionInventory.filter(q=>q.answerReviewed).length,knownIssues:questionInventory.filter(q=>q.issue).length},null,2));
