import json,re
from pathlib import Path
keys='bbaa baab abba abab baab baba aabb bbba baaa babb baab bbaa aaaa aabb abba baab abab bbba aabb abab abab baab bbba abba baba babb baba abbb abab baba babb abab aaba abab abba aaba abaa baba abba bbba bbbb baaa abba aaab baab aaab baab abaa aaba bbaa bbba abaa aaba aaab abba abaa baba bbba abbb baab bbba abab abba bbab baba'.split()
assert len(keys)==65
Path('source/n1-vocab-answer-keys.json').write_text(json.dumps({str(i+1):v for i,v in enumerate(keys)},indent=2)+'\n',encoding='utf-8')
structure=json.loads(Path('source/n1-book-structure.json').read_text(encoding='utf-8'))
result=[];issues=[]
for unit in structure['vocab']:
 if unit['number']>65:continue
 page=unit['last']+1;path=Path(f'.tmp-python/n1/ocr/vocab-{page:03}.json')
 lines=json.loads(path.read_text(encoding='utf-8'))['text'].splitlines();h=next(i for i,l in enumerate(lines) if re.search(r'a\s*[、,.。]?\s*b.*(?:うち|正しい)',l,re.I))
 block=[]
 for line in lines[h+1:]:
  if re.search(r'つぎの|一つ選び',line):break
  block.append(line)
 questions=[]
 for line in block:
  if re.search(r'[aａ][.．、]?\s*.{1,50}[bｂ][.．、]?',line) and re.match(r'^[|\s@る⑦]*[①②③④⑤⑧⑨⑩⑫⑱@〇]',line):questions.append(line)
  elif questions and (re.search('[\u4e00-\u9fff]',line) or '。' in line) and not re.match(r'^\s*[①②③④]',line):questions[-1]+=' '+line
 if len(questions)!=4:
  # Most extra matches are stray OCR pieces. Keep only the four numbered prompts.
  issues.append({'unit':unit['number'],'count':len(questions),'text':questions})
 questions=questions[:4]
 for j,q in enumerate(questions):
  q=re.sub(r'^[|\s@る⑦]*[①②③④⑤⑧⑨⑩⑫⑱@〇]+\s*','',q).strip();q=re.sub(r'\s+','',q).replace('Ga.','a.').replace('pb.','b.').replace('5b.','b.')
  match=re.search(r'[aａ][.．、]?(.+?)[bｂ][.．、]?([^）)]+)',q)
  if not match:issues.append({'unit':unit['number'],'question':q,'problem':'choices'});continue
  choices=[s.strip(' _。・「」"”’。，、') for s in match.groups()]
  letter=keys[unit['number']-1][j];answer=choices[ord(letter)-ord('a')]
  result.append({'_id':f"n1-speed-master-{unit['number']:02}:pdf-drill:2:{j+1}",'chapterId':f"n1-speed-master-{unit['number']:02}",'studyTab':'Vocab','section':'正しい言葉を選んでください。','question':q,'choices':choices,'answer':answer,'answerChoice':letter,'sourceKind':'book-exercise','sourceReferences':[{'book':'N1 Speed Master Vocab','page':unit['last'],'pdfPage':page,'group':2,'number':j+1,'answerKeyPdfPage':187 if unit['number']<14 else 188 if unit['number']<32 else 189 if unit['number']<50 else 190}]})
Path('source/n1-vocab-exercises.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
Path('.tmp-python/n1-fix/vocab-exercise-review.json').write_text(json.dumps(issues,ensure_ascii=False,indent=2),encoding='utf-8')
print('Original vocabulary exercises:',len(result),'review cases:',len(issues))
