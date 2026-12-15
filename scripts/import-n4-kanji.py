"""Compile reviewed N4 DOCX lesson vocabulary into the existing N3-style schema.

No network, database or deployment calls. KANJIDIC2 is needed only for the first
import; later builds reuse the saved source dictionary in the compiled catalog.
"""
from pathlib import Path
import hashlib,json,re,xml.etree.ElementTree as ET,zipfile

ROOT=Path(__file__).resolve().parents[1]
BOOK='N4 Soumatome Kanji.docx'
def load(name):return json.loads((ROOT/name).read_text(encoding='utf8'))
doc=ROOT/'source'/BOOK
assert doc.is_file(), 'The supplied N4 source document is required.'
with zipfile.ZipFile(doc) as archive:
    xml=ET.fromstring(archive.read('word/document.xml'))
    source_text=''.join(node.text or '' for node in xml.iter() if node.tag.endswith('}t'))
    assert '第3週' in source_text and '第4週' not in source_text

lessons=[]
for line in (ROOT/'source/n4-kanji-lessons.tsv').read_text(encoding='utf8').splitlines():
    if not line or line.startswith('#'):continue
    if line.startswith('@'):
        week,day,page,title,title_myanmar=line[1:].split('|')
        lessons.append({'week':int(week),'day':day,'page':int(page),'title':title,'titleMyanmar':title_myanmar,'cards':[]})
    else:
        character,meaning,vocabulary=line.split('|')
        words=[]
        for entry in vocabulary.split(';'):
            term,reading,myanmar=entry.strip().split('=')
            assert character in term,(character,term)
            assert re.search('[\u1000-\u109f]',myanmar)
            words.append({'term':term,'reading':reading,'myanmar':myanmar})
        lessons[-1]['cards'].append({'kanji':character,'meaning':meaning,'words':words})

chars={card['kanji'] for lesson in lessons for card in lesson['cards']}
dictionary={}
existing=ROOT/'src/n4Catalog.json'
if existing.exists():
    for chapter in load('src/n4Catalog.json')['baselineKanjiChapters']:
        for card in chapter['cards']:
            dictionary[card['kanji']]={**card['readings'][0],'strokes':card['strokes']}
if chars-set(dictionary):
    path=ROOT/'.tmp-python/kanjidic2.xml'
    assert path.is_file(), 'Initial import needs the existing licensed KANJIDIC2 XML.'
    for entry in ET.parse(path).getroot().findall('character'):
        character=entry.findtext('literal')
        if character not in chars:continue
        readings=entry.findall('.//reading')
        dictionary[character]={
            'on':'・'.join(dict.fromkeys(r.text for r in readings if r.get('r_type')=='ja_on')),
            'kun':'・'.join(dict.fromkeys(r.text.replace('.','') for r in readings if r.get('r_type')=='ja_kun')),
            'strokes':int(entry.findtext('misc/stroke_count')),
        }
assert not chars-set(dictionary), chars-set(dictionary)
strokes=load('src/kanjiStrokeData.json')
supplements=load('source/n4-kanji-example-supplements.json')
assert not set(supplements)-chars, 'Supplement references an unknown N4 character.'
missing_strokes=sorted(chars-set(strokes))
catalog={'baselineChapters':[],'baselineKanjiChapters':[],'baselineExercises':[]}
for week in [1,2,3]:
    cid=f'n4-soumatome-week-{week}'
    chapter={'id':cid,'number':week,'title':f'第{week}週 / အပတ် {week}',
        'titleJapanese':f'第{week}週','titleMyanmar':f'အပတ် {week}',
        'studyTab':'Kanji','groupTitle':'N4 Soumatome Kanji',
        'groupCardsByLesson':True,'sections':[],'cards':[]}
    for lesson in [item for item in lessons if item['week']==week]:
        label=f"Day {lesson['day']}" if lesson['day']!='column' else 'Column'
        section={'page':lesson['page'],'title':f"{label} · {lesson['title']} / {lesson['titleMyanmar']}"}
        chapter['sections'].append(section)
        for number,item in enumerate(lesson['cards'],1):
            character=item['kanji'];data=dictionary[character]
            refs=[{'book':BOOK,'week':week,'day':lesson['day'],'page':lesson['page']}]
            examples=[{'japanese':w['term'],'myanmar':w['myanmar'],
                'term':w['term'],'reading':w['reading'],
                'annotated':f"{w['term']}（{w['reading']}）",
                'exampleOrigin':'reviewed-docx-vocabulary','sourceReferences':refs} for w in item['words']]
            chapter['cards'].append({'id':f"{cid}-p{lesson['page']}-{number}",
                'kanji':character,'meaning':item['meaning'],'page':lesson['page'],
                'lesson':section['title'],'strokes':data['strokes'],
                'readings':[{'kanji':character,'on':data['on'],'kun':data['kun']}],
                'words':item['words'],'examples':examples,'sourceLevel':'n4',
                'additionalExamples':[{**supplements[character], 'exampleOrigin':'authored-n4-supplement'}] if character in supplements else [],
                'readingSource':'KANJIDIC2','sourceReferences':refs})
    catalog['baselineKanjiChapters'].append(chapter)

# Printed exercise transcriptions, including their reviewed answer text, are
# separate so vocabulary imports cannot silently regenerate or invent keys.
week=day=page=None
for line in (ROOT/'source/n4-kanji-exercises.tsv').read_text(encoding='utf8').splitlines():
    if not line or line.startswith('#'):continue
    if line.startswith('@'):
        week,day,page=line[1:].split('|')
        assert int(week) in [1,2,3]
        number=0
        continue
    kind,sentence,answer=line.split('|')
    assert week and kind in ['R','W'] and answer.strip(),line
    match=re.fullmatch(r'([^{}]*)\{([^{}]+)\}([^{}]*)',sentence)
    assert match,line
    number+=1
    parts=list(match.groups())
    catalog['baselineExercises'].append({
        '_id':f'n4-soumatome-week-{week}:exercise:{page}:{number}',
        'chapterId':f'n4-soumatome-week-{week}','studyTab':'Kanji',
        'section':f"{'Weekly review' if day=='review' else 'Day '+day} · {'Read the kanji' if kind=='R' else 'Write the kanji'}",
        'question':''.join(parts),'questionParts':parts,'answer':answer,
        'sourceKind':'book-exercise',
        'sourceReferences':[{'book':BOOK,'week':int(week),'day':day,'page':int(page),'number':number}],
    })
(ROOT/'src/n4Catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
report={'sourceFile':BOOK,'sourceSha256':hashlib.sha256(doc.read_bytes()).hexdigest(),
    'weeksProvided':[1,2,3],'weeksNotProvided':[4,5,6],
    'chapters':len(catalog['baselineKanjiChapters']),'dailyLessons':sum(l['day']!='column' for l in lessons),
    'columnLessons':sum(l['day']=='column' for l in lessons),
    'kanjiCards':sum(len(c['cards']) for c in catalog['baselineKanjiChapters']),
    'distinctCharacters':len(chars),'sourceVocabularyExamples':sum(len(c['examples']) for ch in catalog['baselineKanjiChapters'] for c in ch['cards']),
    'authoredExampleSupplements':len(supplements),
    'exercises':len(catalog['baselineExercises']),'missingWritingGuides':missing_strokes,
    'notes':['Only Weeks 1–3 are present in the supplied document; no later weeks were invented.',
    'Reviewed native-text transcription replaces damaged OCR; source references retain printed pages.',
    'Printed multiple-choice exercises are adapted to target-word reading/writing review; original distractors are not reproduced.',
    'Myanmar glosses are authored additions; original English/Vietnamese glosses remain in the DOCX.',
    'On/kun readings and stroke counts derive from the existing licensed KANJIDIC2 dictionary and can include readings beyond those printed.',
    'The existing shared KanjiVG writing guides and N3 dashboard layout are reused.',
    'This catalog covers Kanji; the separate n4GrammarCatalog.json supplies Grammar. Vocabulary remains empty.',
    'No Firebase migration or remote write is performed.']}
(ROOT/'docs/n4-kanji-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,ensure_ascii=True,indent=2))
