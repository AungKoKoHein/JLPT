// Resumable offline OCR; no source content leaves the workspace.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createWorker}=require('../.tmp-python/ocr/node_modules/tesseract.js');
const allTasks=JSON.parse(fs.readFileSync('.tmp-python/n1-examples/tasks.json','utf8'));
const tasks=process.argv.includes('--sample') ? [...allTasks.filter(t=>t.book==='vocab').slice(0,12),...allTasks.filter(t=>t.book==='kanji').slice(0,8)] : allTasks;
const out='.tmp-python/n1-examples/ocr-best';
fs.mkdirSync(out,{recursive:true});
let cursor=0, done=0;
await Promise.all(Array.from({length:4},async()=>{
  const worker=await createWorker('jpn',1,{workerPath:path.resolve('scripts/n1-ocr-worker.cjs'),gzip:false,langPath:path.resolve('.tmp-python/n1-examples/tessdata'),cacheMethod:'none'});
  await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
  while(cursor<tasks.length){
    const task=tasks[cursor++], target=`${out}/${task.id}.json`;
    if(!fs.existsSync(target)){
      const {data}=await worker.recognize(task.image,{}, {text:true,blocks:true});
      fs.writeFileSync(target,JSON.stringify({...task,text:data.text,confidence:data.confidence,blocks:data.blocks}));
    }
    if(++done%100===0)console.log(`${done}/${tasks.length} example regions`);
  }
  await worker.terminate();
}));
