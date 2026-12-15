import sys,json
sys.path.insert(0,'.tmp-python')
import pymupdf.pymupdf as p
from pathlib import Path
import numpy as np
pages=json.loads(Path('.tmp-python/n1/pages.json').read_text(encoding='utf-8'));result=[]
for page in pages:
 if page['book']!='vocab':continue
 pix=p.Pixmap(page['image']);a=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,pix.n)[:,:,:3].mean(axis=2)
 w,h=pix.width,pix.height
 cutoff=h-70
 ocr=Path(f".tmp-python/n1/ocr/vocab-{page['page']:03}.json")
 if ocr.exists():
  d=json.loads(ocr.read_text(encoding='utf-8'))
  for b in d.get('blocks') or []:
   for par in b.get('paragraphs',[]):
    for line in par.get('lines',[]):
     txt=line['text'].replace(' ','')
     if 'ドリル' in txt or 'つぎの' in txt:cutoff=min(cutoff,line['bbox']['y0']-15)
 if page['printedPage']%2:cutoff=min(cutoff,450)
 crops=[]
 for col,x in enumerate([105,625]):
  # Large Japanese headings occupy the first 187 px of each column.
  values=(a[50:int(cutoff),x:x+75]<100).sum(axis=1)
  runs=[];start=None
  for i,count in enumerate(values):
   if count>5:
    if start is None:start=i+50
   elif start is not None:
    if 16<=i+50-start<=30:runs.append((start,i+49))
    start=None
  for y,end in runs:
   if page['printedPage']%2==0 and y<230:continue
   if y>cutoff-20:continue
   crops.append({'col':col,'y':y,'rectangle':{'left':x-3,'top':y-4,'width':190,'height':end-y+10}})
 result.append({**page,'crops':crops})
Path('.tmp-python/n1/vocab-crops.json').write_text(json.dumps(result),encoding='utf-8')
print(len(result),'pages',sum(len(p['crops']) for p in result),'vocabulary line crops')
