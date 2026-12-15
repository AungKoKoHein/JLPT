from pathlib import Path
import xml.etree.ElementTree as ET
import json
order=json.loads(Path('source/n1-kanji-order.json').read_text(encoding='utf-8'))
chars=set(''.join(order.values())+'填斑襟弄慣畳徹鬱沃棘赦治瑠璃錮璽鋳塑膚嗣畝')
result={}
for e in ET.parse('.tmp-python/kanjidic2.xml').getroot().findall('character'):
 char=e.findtext('literal')
 if char not in chars:continue
 readings=e.findall('.//reading')
 result[char]={'on':'・'.join(r.text for r in readings if r.get('r_type')=='ja_on'),'kun':'・'.join(r.text.replace('.','') for r in readings if r.get('r_type')=='ja_kun'),'strokes':int(e.findtext('misc/stroke_count')),'meaning':'; '.join(m.text for m in e.findall('.//meaning') if not m.get('m_lang'))}
Path('src/n1KanjiDictionary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Dictionary entries:',len(result),'missing:',len(chars-set(result)))
