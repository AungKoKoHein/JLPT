import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const{createWorker}=require('../.tmp-python/ocr/node_modules/tesseract.js');
const pages=JSON.parse(fs.readFileSync('.tmp-python/n1/pages.json','utf8')).filter(p=>p.book==='kanji'&&p.chapter<30);
const out='.tmp-python/n1/characters';fs.mkdirSync(out,{recursive:true});
let index=0,done=0;
await Promise.all(Array.from({length:2},async()=>{
 const worker=await createWorker('jpn',1,{gzip:false,langPath:path.resolve('.tmp-python/ocr'),cacheMethod:'none'});
 await worker.setParameters({tessedit_pageseg_mode:'10'});
 while(index<pages.length){const page=pages[index++];const file=`${out}/${page.page}.json`;if(!fs.existsSync(file)){
  const cells=[];
  for(let row=0;row<4;row++)for(let col=0;col<2;col++){
   const rect={left:col?530:100,top:270+row*276,width:95,height:85};
   const {data}=await worker.recognize(page.image,{rectangle:rect},{text:true});
   cells.push({row,col,text:data.text.trim(),confidence:data.confidence});
  }
  fs.writeFileSync(file,JSON.stringify({...page,cells}));
 }if(++done%10===0)console.log(`${done}/${pages.length} kanji pages`);
 }await worker.terminate();
}));
