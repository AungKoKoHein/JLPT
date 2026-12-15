import test from 'node:test';
import assert from 'node:assert/strict';
import readings from '../src/n1Furigana.json' with {type:'json'};
import {authoredReadingAt, hideReadings} from '../src/studyText.js';
import {vocabularyText} from '../src/vocabularyText.js';

test('all N1 Japanese fields retain their text and every kanji has a reading',()=>{
  assert.ok(Object.keys(readings).length>4000);
  const uncovered=[];
  for(const [source,text] of Object.entries(readings)){
    assert.equal(hideReadings(text),source);
    for(let index=0;index<text.length;){
      const authored=authoredReadingAt(text,index);
      if(authored){index+=authored.text.length;continue;}
      const char=String.fromCodePoint(text.codePointAt(index));
      if(/[\p{Script=Han}々〆]/u.test(char))uncovered.push({source,char});
      index+=char.length;
    }
  }
  assert.deepEqual(uncovered,[]);
});

test('the reported N1 vocabulary phrase shows both contextual readings',()=>{
  assert.equal(readings['勇敢な兵士'],'勇敢（ゆうかん）な兵士（へいし）');
  assert.equal(vocabularyText(readings['勇敢な兵士'],true,true),readings['勇敢な兵士']);
  assert.equal(vocabularyText(readings['勇敢な兵士'],false,true),'勇敢な兵士');
  assert.equal(vocabularyText(readings['勇敢な兵士'],false,false),'ゆうかんなへいし');
  assert.equal(vocabularyText(readings['八ヶ岳'],false,false),'やつがたけ');
});
