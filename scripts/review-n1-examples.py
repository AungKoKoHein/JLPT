"""Render local PDF contact sheets for uncertain sentence transcriptions."""
import json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tmp-python/n1-examples/runtime'))
sys.path.append(str(ROOT/'.tmp-python'))
import cv2,numpy as np
import pymupdf.pymupdf as pdf
report=json.loads((ROOT/'docs/n1-example-import-report.json').read_text(encoding='utf-8'))
tasks={t['id']:t for t in json.loads((ROOT/'.tmp-python/n1-examples/tasks.json').read_text(encoding='utf-8'))}
kind='kanji' if '--kanji' in sys.argv else 'vocab'
items=[item for item in report['reviewRequired'] if item['id'].startswith('n1-kanji' if kind=='kanji' else 'n1-speed')]
documents={book:pdf.open(str(ROOT/'source'/name)) for book,name in [('kanji','N1 Kanji Master (2).pdf'),('vocab','N1 Speed Master Vocab.pdf')]}
out=ROOT/'.tmp-python/n1-examples/review';out.mkdir(exist_ok=True)
for batch in range(0,len(items),10):
    sheet=np.full((5*300,2*800,3),255,dtype=np.uint8)
    for pos,item in enumerate(items[batch:batch+10]):
        task=tasks[item['id']];rect=task['rectangle']
        box=pdf.Rect((rect['x']-(185 if kind=='vocab' else 0))/2,(rect['y']-(34 if kind=='vocab' else 0))/2,rect['right']/2,(rect['bottom']+3)/2)
        pix=documents[kind][task['pdfPage']-1].get_pixmap(matrix=pdf.Matrix(3,3),clip=box,colorspace=pdf.csRGB)
        a=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,3).copy()
        ratio=min(770/a.shape[1],255/a.shape[0]);a=cv2.resize(a,None,fx=ratio,fy=ratio)
        y,x=divmod(pos,2);y=y*300;x=x*800
        cv2.putText(sheet,f'{batch+pos}: {item["id"]}',(x+10,y+25),cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,0,0),1)
        sheet[y+35:y+35+a.shape[0],x+10:x+10+a.shape[1]]=a[:,:,::-1]
    cv2.imwrite(str(out/f'{kind}-{batch//10}.png'),sheet)
(out/f'{kind}-index.json').write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(items)} entries in {(len(items)+9)//10} contact sheets')
