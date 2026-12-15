from pathlib import Path
import sys,json
sys.path.insert(0,'.tmp-python')
import pymupdf.pymupdf as pdf
import numpy as np
catalog=json.loads(Path('src/n1Catalog.json').read_text(encoding='utf-8'))
refs={r['pdfPage']:r['number'] for c in catalog['baselineKanjiChapters'] for r in c.get('sourceExercisePages',[])}
result=[]
for number,printed in refs.items():
 path=Path(f'.tmp-python/n1-fix/kanji-{number:03}.jpg');pix=pdf.Pixmap(path)
 a=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,pix.n)[:,:,:3].mean(axis=2)<200
 runs=[]
 for y in range(int(pix.height*.165),pix.height-65):
  row=a[y].copy();row[1:] |= a[y,:-1];row[2:] |= a[y,:-2]
  delta=np.diff(np.pad(row.astype(int),(1,1)));starts=np.where(delta==1)[0];ends=np.where(delta==-1)[0]
  for x,end in zip(starts,ends):
   if end-x>=42 and x>=pix.width*.14 and end<pix.width*.735:runs.append((y,int(x),int(end)))
 groups=[]
 for y,x,end in runs:
  if groups and y-groups[-1]['y']<5:
   groups[-1]['y']=y;groups[-1]['x']=min(x,groups[-1]['x']);groups[-1]['end']=max(end,groups[-1]['end'])
  else:groups.append({'y':y,'x':x,'end':end})
 for i,g in enumerate(groups):
  g['number']=i+1;g['questionRect']={'left':int(pix.width*.165),'top':g['y']-29,'width':int(pix.width*.565),'height':29};g['targetRect']={'left':max(0,g['x']-2),'top':g['y']-29,'width':g['end']-g['x']+3,'height':29}
 result.append({'page':number,'printedPage':printed,'image':str(path).replace('\\','/'),'groups':groups})
Path('.tmp-python/n1-fix/question-crops.json').write_text(json.dumps(result),encoding='utf-8')
print([(r['printedPage'],len(r['groups'])) for r in result])
