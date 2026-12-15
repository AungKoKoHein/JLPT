import json,sys
from pathlib import Path
sys.path.insert(0,'.tmp-python')
import pymupdf.pymupdf as p
pages=json.loads(Path('.tmp-python/n1/pages.json').read_text(encoding='utf-8'))
for page in pages:
 pix=p.Pixmap(page['image']);page.update(width=pix.width,height=pix.height)
Path('source/n1-lesson-pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
heads=[]
for f in sorted(Path('.tmp-python/n1/headwords').glob('*.json'),key=lambda f:int(f.stem)):
 d=json.loads(f.read_text(encoding='utf-8'));heads.append({k:d[k] for k in ['page','printedPage','chapter','entries']})
Path('source/n1-vocab-headwords.json').write_text(json.dumps(heads,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Saved source manifests:',len(pages),'pages',sum(len(d['entries']) for d in heads),'headwords')
