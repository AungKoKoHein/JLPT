"""Render only N1 lesson and review pages referenced by the compiled catalog.
Uses local PyMuPDF. Does not OCR pages or render covers, indexes or answer keys.
"""
import json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tmp-python'))
try:
 import pymupdf.pymupdf as pdf
except ImportError:
 import pymupdf as pdf
catalog=json.loads((ROOT/'src/n1Catalog.json').read_text(encoding='utf-8'))
selected={}
for chapter in catalog['baselineChapters']+catalog['baselineKanjiChapters']:
 book='vocab' if chapter['studyTab']=='Vocab' else 'kanji'
 for page in chapter.get('sourcePages',[])+chapter.get('sourceExercisePages',[]):selected[book,page['pdfPage']]=page
sources={'kanji':'N1 Kanji Master (2).pdf','vocab':'N1 Speed Master Vocab.pdf'}
for book,name in sources.items():
 doc=pdf.open(ROOT/'source'/name)
 for (kind,number),page in selected.items():
  if kind!=book:continue
  target=ROOT/'public'/page['src'].lstrip('/');target.parent.mkdir(parents=True,exist_ok=True)
  if not target.exists():doc[number-1].get_pixmap(matrix=pdf.Matrix(2,2)).save(str(target),jpg_quality=88)
print('Referenced lesson/review pages:',len(selected))
