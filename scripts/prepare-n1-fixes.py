import sys,json
from pathlib import Path
sys.path.insert(0,'.tmp-python')
import pymupdf.pymupdf as p
out=Path('.tmp-python/n1-fix');out.mkdir(exist_ok=True)
# Only review/answer material is new; reuse all cached lesson OCR.
manifest=[]
catalog=json.loads(Path('src/n1Catalog.json').read_text(encoding='utf-8'))
selected={x['pdfPage'] for c in catalog['baselineKanjiChapters'] for x in c.get('sourceExercisePages',[])}
for book,file,nums in [('kanji','N1 Kanji Master (2).pdf',sorted(selected|{237,238})),('vocab','N1 Speed Master Vocab.pdf',[180,181,182,183,184,185,186,187,188,189,190,191,192])]:
 doc=p.open(Path('source')/file)
 for n in nums:
  image=out/f'{book}-{n:03}.jpg'
  if not image.exists():doc[n-1].get_pixmap(matrix=p.Matrix(2.5,2.5)).save(str(image),jpg_quality=90)
  manifest.append({'book':book,'page':n,'image':str(image).replace('\\','/')})
(out/'pages.json').write_text(json.dumps(manifest),encoding='utf-8')
print(len(manifest),'targeted pages ready')
