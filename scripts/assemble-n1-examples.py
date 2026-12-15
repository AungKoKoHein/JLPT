"""Attach source-linked PDF examples without replacing them with supplements."""
import json
import re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(name, default=None):
    path=ROOT/name
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else default
catalog=read('src/n1Catalog.json')
overrides=read('source/n1-example-overrides.json',{})
overrides.update({key:[{'japanese':text} for text in texts] for key,texts in read('source/n1-reviewed-example-texts.json',{}).items()})
for addition in read('source/n1-additional-vocabulary.json',[]):
    chapter=next(ch for ch in catalog['baselineChapters'] if ch['id']==addition['chapterId'])
    if not any(card['id']==addition['card']['id'] for card in chapter['cards']):
        chapter['cards'].append(addition['card'])
translations={**read('src/n1Myanmar.json',{}),**read('src/n1ExampleMyanmar.json',{}),**read('src/n1MyanmarOverrides.json',{}),**read('src/n1ExampleMyanmarOverrides.json',{})}
corrections=read('source/n1-text-corrections.json',{})
labels=read('.tmp-python/n1-examples/labels.json',{})
tasks=read('.tmp-python/n1-examples/tasks.json',[])
tasks_by_id={task['id']:task for task in tasks}
examples={};review=[];missing_ocr=[]

def clean(text):
    text=re.sub(r'\s+','',text).strip('|[]_~')
    text=text.replace('揭','掲').replace('鍊','錬').replace('举','挙').replace('谜','謎').replace('换','換').replace('贿','賄').replace('铺','舗').replace('键','鍵').replace('变','変').replace('羞职','羞恥').replace('喻','喩').replace('塡','填').replace('隱','隠').replace('净','浄')
    for old,new in {'產':'産','增':'増','对':'対','查':'査','涉':'渉','默':'黙','聽':'聴','摇':'揺','齡':'齢','碎':'砕','强':'強','剂':'剤','值':'値','剩':'剰','懷':'懐','獵':'猟','带':'帯','圈':'圏','娛':'娯','醉':'酔','臟':'臓','獎':'奨','渴':'渇','犧':'犠','說':'説','减':'減','单':'単','污':'汚','讓':'譲','肃':'粛','閱':'閲','腾':'騰','壳':'殻','戲':'戯','歷':'歴','榨':'搾','擊':'撃','霸':'覇','弹':'弾','铁':'鉄','栅':'柵','薰':'薫','殼':'殻','剝':'剥','陷':'陥','竞':'競','壤':'壌','瘦':'痩','髓':'髄'}.items():
        text=text.replace(old,new)
    return corrections.get(text,text)

def lines(data):
    result=[]
    for line in data['text'].splitlines():
        line=line.strip()
        if not re.search('[\u4e00-\u9fff\u3040-\u30ff]',line):continue
        result.append(line)
    return result

for key in ['baselineChapters','baselineKanjiChapters']:
    for chapter in catalog[key]:
        for card in chapter['cards']:
            cid=card['id'];task=tasks_by_id.get(cid)
            items=[];data=None
            if cid in overrides:
                items=overrides[cid]
            elif task:
                data=read(f'.tmp-python/n1-examples/rapid-segments/{cid}.json')
                if data is None:
                    missing_ocr.append(cid);continue
                raw=data['texts']
                if task['book']=='vocab':
                    label=labels.get(cid,{'label':'unknown'})
                    scores=label.get('scores',{})
                    is_example=label['label']=='example' or (scores.get('example',1)<0.25 and scores.get('example',1)<=scores.get('related',1)+0.025)
                    if not is_example:
                        if label['label']=='unknown':review.append({'id':cid,'reason':'Unrecognized printed label','text':data['texts']})
                        card['examples']=[]
                        card['exampleJapanese']=''
                        card['exampleMyanmar']=''
                        continue
                    # The boxed 例 was removed from the image before recognition.
                    text=clean(re.split('[圆囫圓國]', ''.join(raw))[-1])
                    if text:items=[{'japanese':text}]
                else:
                    for line in raw:
                        # Preserve separate printed phrases; wrapping lines are
                        # retained in source order rather than capped at two.
                        for phrase in re.split(r'\s+',line):
                            text=clean(phrase)
                            if re.search('[\u4e00-\u9fff\u3040-\u30ff]',text):items.append({'japanese':text})
                if data['scores'] and min(data['scores'])<0.90:
                    review.append({'id':cid,'reason':'OCR confidence below 90%','confidence':min(data['scores']),'text':data['texts']})
            seen=set();final=[]
            for item in items:
                text=item['japanese']
                if text in seen:continue
                seen.add(text)
                final.append({**item,'myanmar':item.get('myanmar') or translations.get(text,''),'sourceReferences':card['sourceReferences'],'sourceVerified':cid in overrides})
            card['examples']=final
            if key=='baselineChapters':
                card['exampleJapanese']=final[0]['japanese'] if final else ''
                card['exampleMyanmar']=final[0]['myanmar'] if final else ''
            if final:examples[cid]=final

report={
    'vocabularyCardsWithExamples':sum(bool(card.get('examples')) for ch in catalog['baselineChapters'] for card in ch['cards']),
    'vocabularyExamples':sum(len(card.get('examples',[])) for ch in catalog['baselineChapters'] for card in ch['cards']),
    'kanjiCardsWithExamples':sum(bool(card.get('examples')) for ch in catalog['baselineKanjiChapters'] for card in ch['cards']),
    'kanjiExamples':sum(len(card.get('examples',[])) for ch in catalog['baselineKanjiChapters'] for card in ch['cards']),
    'missingOCR':missing_ocr,
    'reviewRequired':review,
    'missingMyanmarExamples':sum(not item.get('myanmar') for items in examples.values() for item in items),
}
(ROOT/'source/n1-examples.json').write_text(json.dumps(examples,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'src/n1Catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'docs/n1-example-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
summary=read('docs/n1-import-report.json',{})
summary.update({'searchableVocabularyEntries':sum(len(ch['cards']) for ch in catalog['baselineChapters']),'kanjiEntries':sum(len(ch['cards']) for ch in catalog['baselineKanjiChapters']),'vocabularyExamples':report['vocabularyExamples'],'kanjiExamples':report['kanjiExamples'],'missingMyanmarExamples':report['missingMyanmarExamples'],'visibleKanjiExampleLimit':2})
(ROOT/'docs/n1-import-report.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'.tmp-python/n1-examples/translation-source.json').write_text(json.dumps(list(dict.fromkeys(item['japanese'] for items in examples.values() for item in items if not item.get('myanmar'))),ensure_ascii=False),encoding='utf-8')
print(json.dumps({k:(len(v) if isinstance(v,list) else v) for k,v in report.items()}))
