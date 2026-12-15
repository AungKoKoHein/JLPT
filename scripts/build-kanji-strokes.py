"""Bundle KanjiVG writing guides for characters in the supplied lesson catalogs."""
import io
import json
from pathlib import Path
import re
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent.parent
sources = [ROOT / '.migration-backups/language-review/n3.json', ROOT / 'migrations/n2-soumatome-catalog.json', ROOT / 'migrations/n3-catalog.json', ROOT / 'src/n1Catalog.json']
characters = set()
for source in sources:
    if not source.exists():
        continue
    value = json.loads(source.read_text(encoding='utf-8'))
    content = json.loads(value['payload']) if 'payload' in value else value
    cards = content.get('kanjiCards', []) + [card for chapter in content.get('baselineKanjiChapters', []) for card in chapter['cards']]
    for card in cards:
        characters.update(character for character in card.get('kanji', '') if '\u3400' <= character <= '\u9fff')

request = urllib.request.Request('https://api.github.com/repos/KanjiVG/kanjivg/commits/master', headers={'User-Agent': 'JLPT-study-source-import'})
with urllib.request.urlopen(request, timeout=60) as response:
    revision = json.load(response)['sha']
with urllib.request.urlopen(f'https://codeload.github.com/KanjiVG/kanjivg/zip/{revision}', timeout=180) as response:
    archive = zipfile.ZipFile(io.BytesIO(response.read()))
prefix = archive.namelist()[0].split('/')[0]
result = json.loads((ROOT / 'src/kanjiStrokeData.json').read_text(encoding='utf-8'))
missing = []
for character in sorted(characters):
    name = f'{prefix}/kanji/{ord(character):05x}.svg'
    if name not in archive.namelist():
        missing.append(character)
        continue
    root = ET.fromstring(archive.read(name))
    strokes = [node.attrib['d'] for node in root.iter() if node.tag.endswith('path') and re.search(r'-s\d+$', node.attrib.get('id', ''))]
    numbers = []
    for node in root.iter():
        if node.tag.endswith('text') and (node.text or '').strip().isdigit():
            values = re.findall(r'-?\d+(?:\.\d+)?', node.attrib.get('transform', ''))
            numbers.append([float(values[-2]), float(values[-1])] if len(values) >= 6 else [float(node.attrib.get('x', 0)), float(node.attrib.get('y', 0))])
    if not strokes:
        raise ValueError(f'No stroke data for {character}')
    result[character] = {'paths': strokes, 'numbers': numbers}
(ROOT / 'src/kanjiStrokeData.json').write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
(ROOT / 'docs/kanji-stroke-coverage.json').write_text(json.dumps({'source': 'https://github.com/KanjiVG/kanjivg', 'revision': revision, 'license': 'CC BY-SA 3.0', 'lessonCharacters': len(characters), 'covered': len(result), 'missing': missing}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
license_path = ROOT / 'public/kanji-writing-license.txt'
license_path.write_bytes(b'KanjiVG stroke data, copyright Ulrich Apel and contributors.\nSource: https://github.com/KanjiVG/kanjivg\nBundled path/number extraction is a derivative licensed under CC BY-SA 3.0.\n\n' + archive.read(f'{prefix}/COPYING'))
print(json.dumps({'characters': len(characters), 'covered': len(result), 'missing': missing}, ensure_ascii=True))
if missing:
    raise ValueError('Writing guides are missing for lesson characters')
