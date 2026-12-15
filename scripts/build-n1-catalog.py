"""Compile the N1 study catalog from local OCR checkpoints and source manifests.
No network calls. Source excerpts retain text that OCR cannot safely reconstruct.
"""
import json,re,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(name):return json.loads((ROOT/name).read_text(encoding='utf-8'))
structure=read('source/n1-book-structure.json')
order=read('source/n1-kanji-order.json')
dictionary=read('src/n1KanjiDictionary.json')
pages=read('source/n1-lesson-pages.json')
heads=read('source/n1-vocab-headwords.json')
head_by_page={p['page']:p['entries'] for p in heads}
page_map={ (p['book'],p['printedPage']):p for p in pages }
meanings={}
for file in ['migrations/n3-catalog.json','migrations/n2-soumatome-catalog.json']:
 for ch in read(file).get('baselineKanjiChapters',[]):
  for card in ch['cards']:
   if re.search('[\u1000-\u109f]',card.get('meaning','')):meanings.setdefault(card['kanji'],card['meaning'])
word_meanings={}
for line in (ROOT/'source/n3-vocab.txt').read_text(encoding='utf-8').splitlines():
 if ' – ' in line:
  term,meaning=line.split(' – ',1);term=re.sub(r'（[^）]*）|\([^)]*\)','',term).strip()
  if re.search('[\u1000-\u109f]',meaning):word_meanings.setdefault(term,meaning)
def ref(page):return {'number':page['printedPage'],'pdfPage':page['page'],'src':'/'+page['image'].removeprefix('public/')}
def excerpt(page,x,y,width,height):
 return {'src':'/'+page['image'].removeprefix('public/'),'page':page['printedPage'],'pdfPage':page['page'],'x':x,'y':y,'width':width,'height':height,'pageWidth':page['width'],'pageHeight':page['height']}
result={'baselineChapters':[],'baselineKanjiChapters':[]}
review=[];accepted=0
for chapter in structure['vocab']:
 cid=f"n1-speed-master-{chapter['number']:02}"
 pp=[page_map['vocab',n] for n in range(chapter['first'],chapter['last']+1)]
 ch={'id':cid,'number':str(chapter['number']),'title':chapter['title'],'studyTab':'Vocab','groupTitle':'N1 Speed Master · 新しい言葉を覚えよう','sourceBook':'N1 Speed Master Vocab','sourcePages':[ref(p) for p in pp],'sourceExercisePages':[ref(pp[-1])],'subchapters':[],'cards':[]}
 for page in pp:
  section=f"{cid}-page-{page['printedPage']}"
  ch['subchapters'].append({'id':section,'number':str(page['printedPage']),'title':f"p. {page['printedPage']}",'parentChapterId':cid,'studyTab':'Vocab'})
  entries=head_by_page.get(page['page'],[])
  for idx,entry in enumerate(entries):
   term=entry['text'].strip(' |「」“”\"\'_*~ー—')
   term=re.sub(r'^[^\w\u3040-\u30ff\u4e00-\u9fff]+','',term)
   term=term.replace('顕を抱える','頭を抱える').replace('顕を冷やす','頭を冷やす')
   if not re.search('[\u3040-\u30ff\u4e00-\u9fff]',term) or re.search('[A-Za-z?<>_=]',term) or entry['confidence']<55:
    review.append({'unit':chapter['number'],'page':page['printedPage'],'text':term,'confidence':entry['confidence']});continue
   # OCR text is a searchable transcription; the adjacent source crop is authoritative.
   later=[e['y'] for e in entries if e['col']==entry['col'] and e['y']>entry['y']+5]
   end=min(later) if later else min(entry['y']+100,page['height']-60)
   x=100 if entry['col']==0 else 620
   card={'id':f"{cid}-p{page['printedPage']}-{idx+1}",'term':term,'meaning':word_meanings.get(term,''),'exampleJapanese':'','exampleMyanmar':'','sourceSubchapterId':section,'generated':True,'sourceNumber':idx+1,'sourceReferences':[{'book':ch['sourceBook'],'page':page['printedPage'],'pdfPage':page['page']}],'sourceExcerpt':excerpt(page,x,max(0,entry['y']-17),min(480,page['width']-x),max(35,end-entry['y']+12)),'ocrConfidence':entry['confidence']}
   ch['cards'].append(card);accepted+=1
 ch['subchapters']=[section for section in ch['subchapters'] if any(card['sourceSubchapterId']==section['id'] for card in ch['cards'])]
 result['baselineChapters'].append(ch)
for chapter in structure['kanji']:
 cid=f"n1-kanji-master-{chapter['number']:02}"
 pp=[page_map['kanji',n] for n in range(chapter['first'],chapter['last']+1)]
 ch={'id':cid,'number':str(chapter['number']),'title':chapter['title'],'studyTab':'Kanji','groupCardsByLesson':True,'groupTitle':'N1 Kanji Master','sourceBook':'N1 Kanji Master','sourcePages':[ref(p) for p in pp],'sections':[],'cards':[]}
 for page in pp:
  chars=order.get(str(page['printedPage']),'')
  if not chars:continue
  ch['sections'].append({'page':page['printedPage'],'title':f"p. {page['printedPage']}"})
  for i,char in enumerate(chars):
   data=dictionary[char];row,col=divmod(i,2)
   ch['cards'].append({'id':f"{cid}-p{page['printedPage']}-{i+1}",'kanji':char,'meaning':meanings.get(char,data['meaning']),'meaningLanguage':'my' if char in meanings else 'en','strokes':data['strokes'],'page':page['printedPage'],'lesson':f"p. {page['printedPage']}",'readings':[{'kanji':char,'on':data['on'],'kun':data['kun']}],'examples':[],'readingSource':'KANJIDIC2','sourceReferences':[{'book':ch['sourceBook'],'page':page['printedPage'],'pdfPage':page['page']}],'sourceExcerpt':excerpt(page,95+430*col,270+276*row,420,min(270,page['height']-(270+276*row)))})
 review_page=chapter['last']+1 if chapter['number']<=14 else {15:136,16:136,17:146,18:146,19:162,20:162,21:170,22:170,23:186,24:186,25:196,26:196,27:208,28:208,29:208}.get(chapter['number'])
 if review_page:
  pdf_page=read('source/n1-kanji-page-map.json')[str(review_page)]
  ch['sourceExercisePages']=[{'number':review_page,'pdfPage':pdf_page,'src':f'/n1-books/kanji-{pdf_page:03}.jpg'}]
 result['baselineKanjiChapters'].append(ch)
(ROOT/'src/n1Catalog.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
report={'vocabularyUnits':len(result['baselineChapters']),'searchableVocabularyEntries':accepted,'sourcePageFallbacks':sum(c.get('sourcePageOnly',False) for ch in result['baselineChapters'] for c in ch['cards']),'kanjiChapters':len(result['baselineKanjiChapters']),'kanjiEntries':sum(len(ch['cards']) for ch in result['baselineKanjiChapters']),'lessonPages':len(pages),'excludedLowConfidenceLines':len(review),'reviewRequired':True,'sourceHashes':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'source').glob('N1*.pdf')},'notes':['Search text is an OCR transcription, not a claim of linguistic verification.','Source excerpts and full lesson pages preserve the original text, glosses and drills.','No answer keys or new machine translations were invented.','Kanji dictionary data includes readings beyond those printed in the book.']}
(ROOT/'docs/n1-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'docs/n1-ocr-review.json').write_text(json.dumps(review,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=True,indent=2))

import runpy
runpy.run_path(str(ROOT / "scripts/finalize-n1-catalog.py"), run_name="__main__")
