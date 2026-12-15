"""Cross-check PDF example crops using a second, entirely local OCR model."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.tmp-python/n1-examples/runtime'))
from rapidocr import RapidOCR
from rapidocr.ch_ppocr_rec import TextRecInput
import cv2
import numpy as np
print('Loaded local OCR engine',flush=True)
engine=RapidOCR(params={'Global.log_level':'info','Global.use_cls':False,'Det.limit_type':'max','Det.limit_side_len':960,'EngineConfig.onnxruntime.intra_op_num_threads':2,'EngineConfig.onnxruntime.inter_op_num_threads':1})
print('Loaded local OCR models',flush=True)
tasks=json.loads((ROOT/'.tmp-python/n1-examples/tasks.json').read_text(encoding='utf-8'))
if '--sample' in sys.argv:
    tasks=[t for t in tasks if t['book']=='vocab'][:12]+[t for t in tasks if t['book']=='kanji'][:8]
out=ROOT/'.tmp-python/n1-examples/rapid-segments'
out.mkdir(exist_ok=True)
recognizer=engine._load_rec_model()
def runs(mask):
    result=[];start=None
    for i,value in enumerate([*mask,False]):
        if value and start is None:start=i
        elif not value and start is not None:
            result.append((start,i));start=None
    return result
def segments(task):
    image=cv2.imread(task['image'])
    ink=image.mean(axis=2)<128
    rows=runs(ink.sum(axis=1)>0)
    result=[];boxes=[]
    for row_index,(top,bottom) in enumerate(rows):
        if bottom-top<14:continue
        left,right=0,image.shape[1]
        if task['book']=='vocab' and row_index==0:
            count,_,stats,_=cv2.connectedComponentsWithStats(ink[top:bottom,:105].astype('uint8'),4)
            markers=[(x,y,w,h) for x,y,w,h,area in stats[1:] if 23<=w<=43 and 23<=h<=43 and x<65]
            if markers:left=min(markers)[0]+min(markers)[2]+2
        # A printed phrase gap is wider than ordinary character spacing.
        cuts=[(start+end)//2 for start,end in runs(~ink[top:bottom,left:right].any(axis=0)) if end-start>=28 and start>0 and end<right-left] if task['book']=='kanji' else []
        edges=[left,*[left+cut for cut in cuts],right]
        for x0,x1 in zip(edges,edges[1:]):
            crop=image[max(0,top-3):min(image.shape[0],bottom+3),x0:x1]
            if not (crop.mean(axis=2)<128).any():continue
            result.append(crop);boxes.append([int(value) for value in [x0,top,x1,bottom]])
    return result,boxes
for index,task in enumerate(tasks,1):
    target=out/f"{task['id']}.json"
    cached=json.loads(target.read_text(encoding='utf-8')) if target.exists() else None
    if not cached or cached.get('rectangle')!=task.get('rectangle'):
        images,boxes=segments(task)
        if not images:continue
        result=recognizer(TextRecInput(img=images))
        texts=list(result.txts) if result.txts is not None else []
        scores=[float(value) for value in result.scores] if result.scores is not None else []
        target.write_text(json.dumps({**task,'texts':texts,'scores':scores,'boxes':boxes},ensure_ascii=False,indent=2),encoding='utf-8')
    if index%100==0:print(f'{index}/{len(tasks)} cross-check regions',flush=True)
print(f'Completed {len(tasks)} regions',flush=True)
