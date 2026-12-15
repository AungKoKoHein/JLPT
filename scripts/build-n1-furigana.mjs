// Generate contextual N1 readings offline, keeping the source Japanese intact.
import fs from 'node:fs/promises';
import kuromoji from 'kuromoji';
import {hideReadings} from '../src/studyText.js';
const tokenizer=await new Promise((resolve,reject)=>kuromoji.builder({dicPath:'node_modules/kuromoji/dict'}).build((error,result)=>error?reject(error):resolve(result)));
const reviewed=JSON.parse(await fs.readFile('source/n1-reading-overrides.json','utf8'));
const han=/[\p{Script=Han}々〆]/u;
const hiragana=value=>value.replace(/[ァ-ヶ]/g,char=>String.fromCharCode(char.charCodeAt(0)-0x60));
const output={}, unknown=new Set();
function annotate(source){
  const text=hideReadings(source);
  if(output[text])return output[text];
  let cursor=0, result='';
  for(const token of tokenizer.tokenize(text)){
    const word=token.surface_form, start=text.indexOf(word,cursor);
    result+=text.slice(cursor,start);
    if(!han.test(word))result+=word;
    else {
      const reading=reviewed[word] || (token.reading?hiragana(token.reading):null);
      if(!reading || han.test(reading)){unknown.add(word);result+=word;}
      else {
        const suffix=word.match(/[ぁ-ゖァ-ヶー]+$/u)?.[0] || '';
        result+=suffix && reading.endsWith(hiragana(suffix)) && reading.length>suffix.length
          ? `${word.slice(0,-suffix.length)}（${reading.slice(0,-suffix.length)}）${suffix}`
          : `${word}（${reading}）`;
      }
    }
    cursor=start+word.length;
  }
  result+=text.slice(cursor);
  if(hideReadings(result)!==text)throw Error(`Source changed: ${text}`);
  output[text]=result;
  return result;
}
const fields=new Set(['term','sourceTerm','titleJapanese','japanese','exampleJapanese','completedSentence','question','answer','questionParts','options','directions']);
function visit(value,key=''){
  if(typeof value==='string'){if(fields.has(key)&&han.test(value)&&!/[\u1000-\u109f]/u.test(value))annotate(value);}
  else if(Array.isArray(value))for(const item of value)visit(item,key);
  else if(value&&typeof value==='object')for(const [name,item]of Object.entries(value))visit(item,name);
}
visit(JSON.parse(await fs.readFile('src/n1Catalog.json','utf8')));
await fs.writeFile('src/n1Furigana.json',JSON.stringify(output,null,2)+'\n');
await fs.writeFile('docs/n1-furigana-review.json',JSON.stringify({fields:Object.keys(output).length,unknown:[...unknown]},null,2)+'\n');
console.log(JSON.stringify({fields:Object.keys(output).length,unknown:[...unknown]}));
if(unknown.size) throw Error('Review unknown N1 readings before accepting this build.');
