import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createWorker}=require('../.tmp-python/ocr/node_modules/tesseract.js');
const pages=JSON.parse(fs.readFileSync('.tmp-python/n1-fix/pages.json','utf8'));
const out='.tmp-python/n1-fix/ocr';fs.mkdirSync(out,{recursive:true});
let cursor=0,done=0;
await Promise.all(Array.from({length:3},async()=>{
 const worker=await createWorker('jpn',1,{gzip:false,langPath:path.resolve('.tmp-python/ocr'),cacheMethod:'none'});
 await worker.setParameters({preserve_interword_spaces:'1'});
 while(cursor<pages.length){
  const page=pages[cursor++];const target=`${out}/${page.book}-${String(page.page).padStart(3,'0')}.json`;
  if(!fs.existsSync(target)){
   const {data}=await worker.recognize(page.image,{}, {text:true,blocks:true});
   fs.writeFileSync(target,JSON.stringify({...page,text:data.text,confidence:data.confidence,blocks:data.blocks}));
  }
  if(++done%10===0)console.log(`${done}/${pages.length} pages`);
 }
 await worker.terminate();
}));


