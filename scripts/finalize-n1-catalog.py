"""Build N1 native text presentation using reviewed corrections and cached Myanmar text."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(name,default=None):
 p=ROOT/name
 return json.loads(p.read_text(encoding='utf-8')) if p.exists() else default
catalog=read('src/n1Catalog.json')
corrections=read('source/n1-text-corrections.json',{})
translations={**read('src/n1Myanmar.json',{}),**read('src/n1MyanmarOverrides.json',{})}
source_examples=read('source/n1-examples.json',{})
for addition in read('source/n1-additional-vocabulary.json',[]):
 chapter=next(ch for ch in catalog['baselineChapters'] if ch['id']==addition['chapterId'])
 if not any(card['id']==addition['card']['id'] for card in chapter['cards']):chapter['cards'].append(addition['card'])
structure=read('source/n1-book-structure.json')
furigana=read('src/n1Furigana.json',{})
missing=set();removed=[]
drop={'手*足','その他人','その他','との他0','その他が','その他{|','その他{','そそその他','顧','審','お人金','経営・利益','サービス','制度・待遇','産業','科学・技術','体調・症状','病院・治療','人に対する働きがけ','プラスの気持ち・行動','マイナスの気持ち・行動','意見・考え','気持ち','読む・書く','スピーチ・表現','文法・言語','本・文書・文章','ほ居『','ブラスの評価','イナスの評価','の他リ','数量・データ','国・政治','法律・ルール・行政','事件・人犯罪','災害・公害ニニ','動物・植物・生命','月・大きさ・量','時期','頻度','時期・時間の長さ','強調。','と)出る','がする。','プレゼンテーション)','アポイントメン','セクシャル・ハ','ている[心得る1','う[率先する','させる[おだてる]','①あの二人は始','終けんかをしてい','終を話す','3紀運休','なんだかんだと金','大人でもできない','んだから、まして','子供には無理だ。','ろくな人間ではな','見込。彼にはこれまで','錯誤を経て完成','失敗を()','へりくだる]】','映画にする','り返す'}
drop.update(read('source/n1-excluded-terms.json',[]))
def plain(text):return re.sub(r'（[ぁ-ゖァ-ヶー]+）','',text)
def canonical(text):
 value=plain(text)
 if value in corrections:value=corrections[value]
 value=value.strip(' |「」『』【】[]\\_.。!！:：,、"“”’')
 value=re.sub(r'(?<=[ぁ-ゖァ-ヶ一-鿿])[0-9]+$','',value)
 return value

def my(text):
 value=translations.get(text,'')
 if not re.search('[\u1000-\u109f]',value):missing.add(text);return ''
 return value
for group in ['baselineChapters','baselineKanjiChapters']:
 for ch in catalog[group]:
  title=structure['vocab' if group=='baselineChapters' else 'kanji'][int(ch['number'])-1]['title']
  ch['titleJapanese']=title;ch['titleMyanmar']=my(title);ch['title']=furigana.get(title,title)+(' / '+ch['titleMyanmar'] if ch['titleMyanmar'] else '')
  ch.pop('sourcePages',None);ch.pop('sourceExercisePages',None);ch.pop('sourceBook',None)
  ch['subchapters']=[]
  if group=='baselineKanjiChapters':ch['groupCardsByLesson']=False;ch['sections']=[]
  cards=[];seen=set()
  for card in ch['cards']:
   if card['id'] in source_examples:
    card['examples']=source_examples[card['id']]
    if group=='baselineChapters' and card['examples']:
     card['exampleJapanese']=card['examples'][0]['japanese']
     card['exampleMyanmar']=card['examples'][0]['myanmar']
   if group=='baselineChapters':
    raw=card.get('sourceTerm',plain(card['term']))
    term=canonical(raw)
    if raw in drop or term in drop or not term or term in seen or re.search(r'つぎの|一つ選び|中から|^\W+$|\(\)|^顎つぎ|^り中から|^リもない|^行くのは',term):
     removed.append({'id':card['id'],'text':raw});continue
    seen.add(term);card['sourceTerm']=term;card['term']=furigana.get(term,term);card['meaning']=my(term)
    for key in ['sourceSubchapterId','sourcePageOnly','sourceExcerpt','ocrConfidence']:card.pop(key,None)
   else:
    source=card.get('meaningSource',card['meaning']);card['meaningSource']=source
    if card.get('meaningLanguage')=='en' or not re.search('[\u1000-\u109f]',source):card['meaning']=my(source)
    card['meaningLanguage']='my';card.pop('sourceExcerpt',None);card.pop('lesson',None)
   cards.append(card)
  ch['cards']=cards
exercises=read('source/n1-exercises.json',[])
for item in exercises:
 question=item['question'];answer=item['answer']
 if item.get('questionParts'):
  before,target,after=item['questionParts'];completed=before+(answer if item['section']=='Write the kanji' else target)+after
 else:
  completed=re.sub(r'[（(]a[.．]?[^）)]+[）)]',lambda m:answer,question)
 item['completedSentence']=completed
 item['questionMyanmar']=''
 translated=my(completed)
 item['answerMyanmar']=translated
 item.pop('imageSrc',None)
catalog['baselineExercises']=exercises
(ROOT/'src/n1Catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
report=read('docs/n1-import-report.json',{})
report.update({'presentation':'Native N3 text layout; no source-page panels, page captions or scanned entry images','vocabularyUnits':len(catalog['baselineChapters']),'searchableVocabularyEntries':sum(len(c['cards']) for c in catalog['baselineChapters']),'kanjiChapters':len(catalog['baselineKanjiChapters']),'kanjiEntries':sum(len(c['cards']) for c in catalog['baselineKanjiChapters']),'vocabularyExercises':sum(e['studyTab']=='Vocab' for e in exercises),'kanjiExercises':sum(e['studyTab']=='Kanji' for e in exercises),'authoredMyanmarCorrections':len(read('src/n1MyanmarOverrides.json',{})),'correctedJapaneseTranscriptions':len(corrections),'removedOcrFragments':len(removed),'missingMyanmarTexts':len(missing),'notes':['Source references remain in data for traceability, not in the study interface.','Translations are generated offline with user permission and reviewed contextual overrides.','Exercises retain PDF question and answer-key references; unclear OCR is excluded for review.','KANJIDIC2 readings and KanjiVG writing paths retain their source attribution.']})
(ROOT/'docs/n1-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'.tmp-python/n1-fix/native-missing-translations.json').write_text(json.dumps(sorted(missing),ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'docs/n1-removed-ocr-fragments.json').write_text(json.dumps(removed,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:report[k] for k in ['searchableVocabularyEntries','kanjiEntries','vocabularyExercises','kanjiExercises','missingMyanmarTexts']}))

# Supplements are kept separate from the source-linked textbook example import.
# Reapply after compilation so rebuilding cannot silently drop vocabulary coverage.
import subprocess
subprocess.run(['node', str(ROOT/'scripts/build-n1-vocabulary-examples.mjs')], cwd=ROOT, check=True)
