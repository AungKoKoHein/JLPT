import { repairReviewedFurigana } from '../src/reviewedFurigana.js';
// Offline contextual readings for grammar, exercises, headings and listening.
import fs from 'node:fs/promises';
import kuromoji from 'kuromoji';
import { hideReadings } from '../src/studyText.js';

const tokenizer=await new Promise((resolve,reject)=>kuromoji.builder({dicPath:'node_modules/kuromoji/dict'}).build((error,result)=>error?reject(error):resolve(result)));
const han=/[\p{Script=Han}々〆]/u;
const hiragana=value=>value.replace(/[ァ-ヶ]/g,char=>String.fromCharCode(char.charCodeAt(0)-0x60));
const unknown=new Set();
const output={};
const reviewed={'誘':'さそ','叩':'たた','悲':'かな','悩':'なや','忘':'わす','軟':'やわ','拭':'ふ','抜':'ぬ','救':'すく','対比':'たいひ','仮定':'かてい','引用':'いんよう','比喩':'ひゆ','様態':'ようたい','対象':'たいしょう','受身':'うけみ','動作主':'どうさしゅ','名詞化':'めいしか','語幹':'ごかん','接続':'せつぞく','話題':'わだい','焦点':'しょうてん'};

function annotate(text) {
  if(output[text]) return output[text];
  let cursor=0;
  const tokens=tokenizer.tokenize(text).map(token=> {
    const start=text.indexOf(token.surface_form,cursor);
    cursor=start+token.surface_form.length;
    return {...token,start,end:cursor};
  });
  // Preserve each authored reading, including a compound split by the tokenizer.
  // Do not protect an entire preceding Japanese clause just because it has ruby.
  const authored=[...text.matchAll(/[（(][ぁ-ゖァ-ヶー\s]+(?:[/／][ぁ-ゖァ-ヶー\s]+)*[）)]/gu)].map(match=> {
    const prior=tokens.findLast(token=>token.end===match.index);
    const stem=text.slice(0,match.index).match(/[\p{Script=Han}々〆]+[ぁ-ゖ]*$/u);
    const start=Math.min(prior?.start??match.index,stem?match.index-stem[0].length:match.index);
    return {start,end:match.index+match[0].length};
  });
  let result=''; cursor=0;
  for(const token of tokens) {
    const word=token.surface_form;
    result+=text.slice(cursor,token.start);
    if(!han.test(word) || authored.some(span=>token.start<span.end && token.end>span.start)) result+=word;
    else {
      const reading=reviewed[word] || (token.reading?hiragana(token.reading):null);
      if(!reading || han.test(reading)) { unknown.add(word); result+=word; }
      else {
        const suffix=word.match(/[ぁ-ゖ]+$/u)?.[0]||'';
        result+=suffix && reading.endsWith(suffix) && reading.length>suffix.length ? `${word.slice(0,-suffix.length)}（${reading.slice(0,-suffix.length)}）${suffix}` : `${word}（${reading}）`;
      }
    }
    cursor=token.end;
  }
  result+=text.slice(cursor);
  if(hideReadings(result)!==hideReadings(text)) throw Error(`Source text changed: ${text}`);
  output[text]=result;
  return result;
}


const fields=new Set(['title','term','exampleJapanese','japanese','question','answer','context','questionParts','options','directions']);
function visit(value,key='') {
 if(typeof value==='string') {if(fields.has(key)&&han.test(value)&&!/[\u1000-\u109f]/u.test(value))annotate(value);}
 else if(Array.isArray(value))for(const item of value)visit(item,key);
 else if(value&&typeof value==='object')for(const [name,item]of Object.entries(value))visit(item,name);
}
for(const file of ['migrations/n3-catalog.json','migrations/n2-soumatome-catalog.json','src/n3Listening201612.json','src/n3Listening201712.json','src/n3Listening201812.json'])visit(JSON.parse(await fs.readFile(file,'utf8')));
const {buildGrammarCatalog}=await import('../migrations/grammarCatalog.js');
visit(buildGrammarCatalog(await fs.readFile('source/n3-grammar.tsv','utf8')));
const {default:supplements}=await import('../src/grammarSupplementalExamples.js');visit(supplements);
for(const text of ['図を見て、番号を一つ選んでください。','選択肢は音声で流れます。聞いて、番号を一つ選んでください。','答えを一つ選んでください','全体の音声です。問題ごとに練習するには、左の番号を選んでください。','全体の音声','問題','説明・例','番'])annotate(text);
console.log(JSON.stringify({fields:Object.keys(output).length,unknown:[...unknown]}));
for (const key of Object.keys(output)) output[key] = repairReviewedFurigana(output[key]);
await fs.writeFile('src/studyFurigana.json',JSON.stringify(output,null,2)+'\n');
