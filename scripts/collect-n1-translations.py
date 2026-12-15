from pathlib import Path
import json
root=Path('.')
catalog=json.loads((root/'src/n1Catalog.json').read_text(encoding='utf-8'))
texts=[]
for ch in catalog['baselineChapters']+catalog['baselineKanjiChapters']:
 texts.append(ch.get('titleJapanese',ch['title']))
 for card in ch['cards']:
  if card.get('term'):texts.append(card.get('sourceTerm',card['term']))
  if card.get('meaningSource') and not any('\u1000'<=c<='\u109f' for c in card['meaningSource']):texts.append(card['meaningSource'])
for item in catalog.get('baselineExercises',[]):
 if item.get('completedSentence'):texts.append(item['completedSentence'])
missing=root/'.tmp-python/n1-fix/native-missing-translations.json'
if missing.exists():texts.extend(json.loads(missing.read_text(encoding='utf-8')))
out=root/'.tmp-python/n1-fix';out.mkdir(exist_ok=True)
(out/'translation-source.json').write_text(json.dumps(list(dict.fromkeys(texts)),ensure_ascii=False),encoding='utf-8')
s=(root/'scripts/translate-n3-study.py').read_text(encoding='utf-8')
s=s.replace("'.tmp-python/n3-study-translation-source.json'","'.tmp-python/n1-fix/translation-source.json'").replace("'src/n3StudyMyanmar.json'","'src/n1Myanmar.json'").replace("'.tmp-python/n3-study-translation-missing.json'","'.tmp-python/n1-fix/translation-missing.json'")
s=s.replace("'sl': 'ja'","'sl': ('ja' if re.search('[\\u3040-\\u30ff\\u4e00-\\u9fff]',text) else 'en')")
(root/'scripts/translate-n1-study.py').write_text(s,encoding='utf-8')
