"""Import N4 vocabulary by PDF row coordinates, preserving source meanings."""
from pathlib import Path
import json,re,hashlib
import pymupdf
root=Path(__file__).resolve().parents[1]
book=root/'source/N4 Minna Vocab.pdf'
doc=pymupdf.open(book)
chapters=[]
for pi,page in enumerate(doc):
    spans=[s for b in page.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if s['text'].strip() and 145<s['bbox'][1]<770]
    cards=[]
    for left,right,meaning_end in [(75,168,290),(295,398,560)]:
        bases=[s for s in spans if left<=s['bbox'][0]<right and s['size']>=8 and re.search('[\u3040-\u30ff\u3400-\u9fff]',s['text'])]
        rows=[]
        for s in sorted(bases,key=lambda s:(s['bbox'][1],s['bbox'][0])):
            row=next((r for r in rows if abs(r[0]-s['bbox'][1])<3),None)
            if row:row[1].append(s)
            else:rows.append([s['bbox'][1],[s]])
        for i,(y,parts) in enumerate(rows):
            end=rows[i+1][0]-5 if i+1<len(rows) else 769
            meanings=sorted([s for s in spans if right<=s['bbox'][0]<meaning_end and y-5<=s['bbox'][1]<end],key=lambda s:(round(s['bbox'][1]/3),s['bbox'][0]))
            meaning=' '.join(s['text'].strip() for s in meanings)
            if not meaning:continue
            text=''
            for s in sorted(parts,key=lambda s:s['bbox'][0]):
                raw=s['text'].strip()
                rubies=sorted([r for r in spans if r['size']<8 and y-8<=r['bbox'][1]<y and s['bbox'][0]-1<=(r['bbox'][0]+r['bbox'][2])/2<=s['bbox'][2]+1],key=lambda r:r['bbox'][0])
                reading=''.join(r['text'].strip() for r in rubies)
                if reading and re.search('[\u3400-\u9fff]',raw):
                    raw=re.sub(r'([\u3400-\u9fff]+)',lambda m:m[1]+'（'+reading+'）',raw,count=1)
                text+=raw
            cards.append({'term':text,'meaning':meaning,'sourceReferences':[{'book':book.name,'lesson':pi+26,'pdfPage':pi+1}]})
    chapters.append({'id':f'n4-minna-vocab-{pi+26}','number':str(pi+26),'title':f'第{pi+26}課','titleMyanmar':f'သင်ခန်းစာ {pi+26}','cards':cards})
assert len(chapters)==25 and all(c['cards'] for c in chapters)
(root/'src/n4VocabularyCatalog.json').write_text(json.dumps({'baselineChapters':chapters},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
report={'source':book.name,'sha256':hashlib.sha256(book.read_bytes()).hexdigest(),'lessons':25,'cards':sum(len(c['cards']) for c in chapters),'lessonCounts':{c['number']:len(c['cards']) for c in chapters},'notes':['Replaces the DOCX import. Words and meanings aligned using PDF coordinates. Source Myanmar spelling preserved.']}
(root/'docs/n4-vocabulary-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(report))

import subprocess
subprocess.run(['node', str(root/'scripts/normalize-n4-myanmar.mjs')], check=True)
