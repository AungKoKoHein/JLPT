import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';
const require=createRequire(import.meta.url);const{createWorker}=require('../.tmp-python/ocr/node_modules/tesseract.js');
const pages=JSON.parse(fs.readFileSync('.tmp-python/n1/vocab-crops.json','utf8'));
const out='.tmp-python/n1/headwords';fs.mkdirSync(out,{recursive:true});let cursor=0,done=0;
await Promise.all(Array.from({length:3},async()=>{
 const worker=await createWorker('jpn',1,{gzip:false,langPath:path.resolve('.tmp-python/ocr'),cacheMethod:'none'});
 await worker.setParameters({tessedit_pageseg_mode:'7',preserve_interword_spaces:'0'});
 while(cursor<pages.length){const page=pages[cursor++];const file=`${out}/${page.page}.json`;
  if(!fs.existsSync(file)){const entries=[];for(const crop of page.crops){const{data}=await worker.recognize(page.image,{rectangle:crop.rectangle},{text:true});entries.push({...crop,text:data.text.trim().replace(/\s+/g,''),confidence:data.confidence});}fs.writeFileSync(file,JSON.stringify({...page,entries}));}
  if(++done%10===0)console.log(`${done}/${pages.length} vocabulary pages`);
 }await worker.terminate();
}));
