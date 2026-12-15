from pathlib import Path
import json,re
path=Path('source/n1-kanji-exercises.json');items=json.loads(path.read_text(encoding='utf-8'))
rep={'だろる3':'だろう','人急速':'急速','生界的':'世界的','一切和自粛':'一切自粛','近細地方':'近畿地方','警察肥':'警察署','鳥子':'息子','気り':'怒り','3年ぶリ':'三年ぶり','2年ぶリ':'二年ぶり','B角':'B氏','お嬢様肥ち':'お嬢様育ち','自宅護慎':'自宅謹慎','容者':'容疑者','人篤':'冬','和刑事':'刑事','制顎':'制覇','子供る':'子供','部下る':'部下'}
for item in items:
 parts=item['questionParts']
 for old,new in rep.items():parts=[s.replace(old,new) for s in parts]
 item['questionParts']=parts;item['question']=''.join(parts).lstrip('.,、_ ')
 if item['question']!=''.join(parts):item['questionParts'][0]=item['questionParts'][0].lstrip('.,、_ ')
 if item['sourceReferences'][0]['page']==33:item['sourceReferences'][0]['answerKeyPdfPages']=[230,231]
path.write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
vocab=json.loads(Path('source/n1-vocab-exercises.json').read_text(encoding='utf-8'))
all_items=vocab+items
Path('source/n1-exercises.json').write_text(json.dumps(all_items,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Original PDF exercise records:',len(all_items))
# Keep the source-image compiler reproducible but always finish in native text format.
p=Path('scripts/build-n1-catalog.py');s=p.read_text(encoding='utf-8-sig')
if 'runpy.run_path' not in s:s+='\nimport runpy\nrunpy.run_path(str(ROOT / "scripts/finalize-n1-catalog.py"), run_name="__main__")\n'
p.write_text(s,encoding='utf-8')
p=Path('scripts/finalize-n1-catalog.py');s=p.read_text(encoding='utf-8');s=s.replace("def plain(text):", "drop.update(read('source/n1-excluded-terms.json',[]))\ndef plain(text):");s=s.replace("ch['title']=title+", "ch['title']=furigana.get(title,title)+");p.write_text(s,encoding='utf-8')
