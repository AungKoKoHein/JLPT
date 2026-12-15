"""Add missing N4 writing guides from the already attributed KanjiVG revision."""
from pathlib import Path
import io,json,re,urllib.request,xml.etree.ElementTree as E,zipfile
ROOT=Path(__file__).resolve().parents[1]
def read(name):return json.loads((ROOT/name).read_text(encoding='utf8'))
catalog=read('src/n4Catalog.json');data=read('src/kanjiStrokeData.json')
chars={card['kanji'] for chapter in catalog['baselineKanjiChapters'] for card in chapter['cards']}
missing=sorted(chars-set(data))
coverage=read('docs/kanji-stroke-coverage.json');revision=coverage['revision']
if missing:
    archive=None
    if len(missing)>20:
        request=urllib.request.Request(f'https://codeload.github.com/KanjiVG/kanjivg/zip/{revision}',headers={'User-Agent':'JLPT-N4-source-import'})
        with urllib.request.urlopen(request,timeout=120) as r:archive=zipfile.ZipFile(io.BytesIO(r.read()))
        prefix=archive.namelist()[0].split('/')[0]
    for char in missing:
        if archive:
            raw=archive.read(f'{prefix}/kanji/{ord(char):05x}.svg')
        else:
            request=urllib.request.Request(f'https://raw.githubusercontent.com/KanjiVG/kanjivg/{revision}/kanji/{ord(char):05x}.svg',headers={'User-Agent':'JLPT-N4-source-import'})
            with urllib.request.urlopen(request,timeout=30) as r:raw=r.read()
        svg=E.fromstring(raw)
        paths=[n.attrib['d'] for n in svg.iter() if n.tag.endswith('path') and re.search(r'-s\d+$',n.attrib.get('id',''))]
        numbers=[]
        for n in svg.iter():
            if n.tag.endswith('text') and (n.text or '').strip().isdigit():
                values=re.findall(r'-?\d+(?:\.\d+)?',n.attrib.get('transform',''))
                numbers.append([float(values[-2]),float(values[-1])] if len(values)>=6 else [float(n.attrib.get('x',0)),float(n.attrib.get('y',0))])
        assert paths and len(paths)==len(numbers),char
        data[char]={'paths':paths,'numbers':numbers}
    (ROOT/'src/kanjiStrokeData.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
coverage.update({'covered':len(data),'lessonCharacters':len(data),'missing':[]})
coverage['n4']={'characters':len(chars),'covered':len(chars & set(data)),'revision':revision}
(ROOT/'docs/kanji-stroke-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'added':len(missing),'n4Covered':len(chars & set(data)),'n4Total':len(chars),'preservedExistingEntries':len(data)-len(missing)}))
