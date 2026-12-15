"""Prepare local sentence OCR, suppressing the smaller printed ruby rows."""
import json
import sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.tmp-python'))
import pymupdf.pymupdf as pdf

out = ROOT / '.tmp-python/n1-examples'
out.mkdir(exist_ok=True)
catalog = json.loads((ROOT / 'src/n1Catalog.json').read_text(encoding='utf-8'))
heads = {p['page']: p['entries'] for p in json.loads((ROOT / 'source/n1-vocab-headwords.json').read_text(encoding='utf-8'))}
tasks = json.loads((out/'tasks.json').read_text(encoding='utf-8')) if '--kanji' in sys.argv else []
if '--kanji' in sys.argv:
    tasks = [task for task in tasks if task['book']=='vocab']
images = {}
documents = {book:pdf.open(str(ROOT/'source'/name)) for book,name in [('kanji','N1 Kanji Master (2).pdf'),('vocab','N1 Speed Master Vocab.pdf')]}

def image(book, page):
    key = (book, page)
    if key not in images:
        images.clear()
        pix = documents[book][page-1].get_pixmap(matrix=pdf.Matrix(4,4), colorspace=pdf.csGRAY)
        images[key] = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width).copy()
    return images[key]

def crop_lines(a, x, top, right, bottom, minimum=25):
    x,top,right,bottom = [int(value*2) for value in [x,top,right,bottom]]
    a = a[max(0, top):min(a.shape[0], bottom), x:min(a.shape[1], right)-16]
    if not a.size:
        return None
    ink = a < 180
    counts = ink.sum(axis=1)
    # Printed body text is 16-22 px tall; its furigana is 7-11 px.
    active = counts > 5
    runs = []
    start = None
    for y, value in enumerate([*active, False]):
        if value and start is None:
            start = y
        elif not value and start is not None:
            if minimum <= y - start <= 60:
                runs.append((start, min(y, start+36)))
            start = None
    if not runs:
        return None
    canvas = np.full((sum(end-start+12 for start,end in runs)+12, a.shape[1]+24), 255, dtype=np.uint8)
    cursor = 12
    for start, end in runs:
        canvas[cursor:cursor+end-start, 12:-12] = np.where(ink[start:end], 0, 255)
        cursor += end-start+12
    # Scale each pixel 2x to give OCR clean body text without ruby collisions.
    return canvas

for kind, key in [('vocab', 'baselineChapters'), ('kanji', 'baselineKanjiChapters')]:
    if '--kanji' in sys.argv and kind!='kanji':continue
    for chapter in catalog[key]:
        for card in chapter['cards']:
            ref = card['sourceReferences'][0]
            page = ref['pdfPage']
            a = image(kind, page)
            if kind == 'vocab':
                if not card.get('sourceNumber'):
                    continue
                entries = heads[page]
                entry = entries[card['sourceNumber']-1]
                next_y = min([e['y'] for e in entries if e['col'] == entry['col'] and e['y'] > entry['y']+5] or [a.shape[0]/2-75])
                x = 105 + 520*entry['col'] + 185
                top, bottom = entry['y']+34, next_y-5
                right = x+285
                # Stop at the printed cell border, including the last entry
                # above a drill. The following headword can be much lower.
                column = a[int((entry['y']+28)*2):int(bottom*2), int((x-185)*2):int(right*2)]
                borders = np.flatnonzero((column < 210).sum(axis=1) > column.shape[1]*0.65)
                if len(borders):
                    bottom = min(bottom, entry['y']+28+borders[0]/2-2)
                bottom = int(bottom)
                # Do not include the drill at the bottom of vocabulary pages.
                if ref['page'] % 2:
                    bottom = min(bottom, 450)
            else:
                same_page = [c for c in chapter['cards'] if c['sourceReferences'][0]['pdfPage'] == page]
                row, col = divmod(same_page.index(card), 2)
                x, right = 110+430*col, 540+430*col
                top, bottom = 451+276*row, min(550+276*row, a.shape[0]/2-65)
            clean = crop_lines(a, x, top, right, bottom)
            if clean is None:
                continue
            target = out / f"{card['id']}.png"
            pix = pdf.Pixmap(pdf.csGRAY, clean.shape[1], clean.shape[0], clean.tobytes(), False)
            pix.save(str(target))
            tasks.append({'id':card['id'], 'book':kind, 'page':ref['page'], 'pdfPage':page, 'term':card.get('sourceTerm',card.get('kanji')), 'image':str(target), 'rectangle':{'x':x,'y':top,'right':right,'bottom':bottom}})
(out / 'tasks.json').write_text(json.dumps(tasks, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'crops':len(tasks),'vocab':sum(t['book']=='vocab' for t in tasks),'kanji':sum(t['book']=='kanji' for t in tasks)}))
