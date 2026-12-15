"""Compare the printed boxed labels, rather than trusting OCR of tiny icons."""
import json
import sys
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tmp-python'))
import pymupdf.pymupdf as pdf
folder=ROOT/'.tmp-python/n1-examples'

def marker(image):
    pix=pdf.Pixmap(str(image))
    a=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,pix.n).mean(axis=2)<128
    a=a[:65,:105].copy()
    seen=set();components=[]
    for y,x in zip(*np.nonzero(a)):
        if (y,x) in seen:continue
        todo=[(y,x)];seen.add((y,x));points=[]
        while todo:
            yy,xx=todo.pop();points.append((yy,xx))
            for dy,dx in [(1,0),(-1,0),(0,1),(0,-1)]:
                ny,nx=yy+dy,xx+dx
                if 0<=ny<a.shape[0] and 0<=nx<a.shape[1] and a[ny,nx] and (ny,nx) not in seen:
                    seen.add((ny,nx));todo.append((ny,nx))
        ys,xs=zip(*points);x0,x1,y0,y1=min(xs),max(xs)+1,min(ys),max(ys)+1
        if 23<=x1-x0<=43 and 23<=y1-y0<=43 and x0<65:
            crop=a[y0:y1,x0:x1]
            edges=[crop[:3].any(axis=0).mean(),crop[-3:].any(axis=0).mean(),crop[:,:3].any(axis=1).mean(),crop[:,-3:].any(axis=1).mean()]
            if np.mean(edges)>=0.75:
                components.append((x0,y0,x1,y1))
    if not components:return None
    x0,y0,x1,y1=min(components)
    crop=a[y0:y1,x0:x1]
    return crop[np.linspace(0,crop.shape[0]-1,32).astype(int)[:,None],np.linspace(0,crop.shape[1]-1,32).astype(int)[None,:]]

prototypes={
    'example':['n1-speed-master-01-p16-17','n1-speed-master-01-p16-21','n1-speed-master-01-p16-31'],
    'synonym':['n1-speed-master-01-p16-15','n1-speed-master-01-p16-16'],
    'related':['n1-speed-master-01-p16-23'],
    'opposite':['n1-speed-master-01-p16-34'],
}
templates={label:[m for name in names if (m:=marker(folder/f'{name}.png')) is not None] for label,names in prototypes.items()}
result={}
for task in json.loads((folder/'tasks.json').read_text(encoding='utf-8')):
    if task['book']!='vocab':continue
    m=marker(task['image'])
    if m is None:
        result[task['id']]={'label':'unknown'};continue
    scores={label:min(float(np.mean(m[4:-4,4:-4]!=other[4:-4,4:-4])) for other in items) for label,items in templates.items() if items}
    label=min(scores,key=scores.get)
    result[task['id']]={'label':label,'distance':scores[label],'scores':scores}
(folder/'labels.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
from collections import Counter
print(dict(Counter(item['label'] for item in result.values())))
