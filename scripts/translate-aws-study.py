"""Generate resumable bundled translations of public AWS study content.

Uses the same public translation endpoint as translate-aws-practice.py. No
credentials, browser sessions, user records or runtime translation requests.
Only exact source keys are reused; changed text cannot inherit a stale entry.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from collections import Counter
import json, re, time, threading, urllib.parse, urllib.request, sys

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parent.parent
source = json.loads((ROOT / '.tmp-python/aws-study-translation-source.json').read_text(encoding='utf-8'))
outputs = {language:ROOT / f'src/awsStudyTranslations.{language}.json' for language in ['my','en','ja']}
saved = {language:json.loads(path.read_text(encoding='utf-8')) if path.exists() else {} for language,path in outputs.items()}
overrides=json.loads((ROOT / 'src/awsStudyTranslationOverrides.json').read_text(encoding='utf-8'))
for language in outputs: saved[language].update(overrides[language])
glossary=json.loads((ROOT / 'src/awsStudyTranslationGlossary.json').read_text(encoding='utf-8'))
technical=json.loads((ROOT / 'src/awsTechnicalTerms.json').read_text(encoding='utf-8'))
alias_map={alias:english for english,aliases in technical for alias in aliases}
alias_pattern=re.compile('|'.join(re.escape(alias) for alias in sorted(alias_map,key=len,reverse=True)))
def canonical(text): return alias_pattern.sub(lambda match:alias_map[match.group()],text)
def source_language(text):
    if re.search('[\u1000-\u109f]',text): return 'my'
    if re.search('[\u3040-\u30ff\u4e00-\u9fff]',text): return 'ja'
    return 'en'
if '--repair-terminology' in sys.argv:
    for language in ['my','ja']:
        required_terms=glossary['productTerms']+(glossary['myTechnicalTerms'] if language=='my' else [])
        for text,target in list(saved[language].items()):
            if text in overrides[language] or text in source['titles']: continue
            if any(term in text and term not in target for term in required_terms): del saved[language][text]
terms = sorted(set(source['protectedTerms']) | {'Amazon S3','Amazon EC2','Amazon RDS','Amazon Aurora','CloudFront','DynamoDB','ElastiCache','DocumentDB','Neptune','Keyspaces','Lambda','Fargate','Route 53','DataSync','CloudWatch','CloudTrail','Security Hub','GuardDuty','Inspector','Macie','Secrets Manager','Parameter Store','AWS KMS','CloudHSM','AWS WAF','AWS Shield','EBS','EFS','FSx','ALB','NLB','GWLB','IAM','VPC','NACL','SQS','SNS','API Gateway','REST API','HTTP API','EC2','S3','AWS','RDS','ASG','DAX','GSI','LSI','ACU','IOPS','CDC','RPO','RTO','TLS','HTTPS','HTTP','SQL','CQL','DNS','NAT','VPN','AZ','KMS','JSON','HTML','CSS','SDK','CPU','RAM','NFS','SMB','GENEVE','gp3a','io2a','gp3','gp2','io2','io1','st1','sc1'},key=len,reverse=True)
terms=sorted(set(terms)|set(glossary['productTerms'])|set(glossary['myTechnicalTerms'])|{english for english,_ in technical},key=len,reverse=True)
pattern = re.compile('|'.join(re.escape(term) for term in terms) + r'|https?://[^\s]+|\{\d+\}|(?<![A-Za-z0-9_])\d+(?:[.,:/-]\d+)*(?:%|[A-Za-z]+)?|\b[A-Za-z][\w]*:[\w:*/.-]+')
lock=threading.Lock()
last_request=0

def request(text,sl,tl):
    global last_request
    for attempt in range(5):
        try:
            with lock:
                delay=.4-(time.monotonic()-last_request)
                if delay>0: time.sleep(delay)
                last_request=time.monotonic()
            query=urllib.parse.urlencode(dict(client='gtx',sl=sl,tl=tl,dt='t',q=text))
            req=urllib.request.Request('https://translate.googleapis.com/translate_a/single?'+query,headers={'User-Agent':'Mozilla/5.0'})
            with urllib.request.urlopen(req,timeout=35) as response: data=json.load(response)
            return ''.join(segment[0] or '' for segment in data[0])
        except Exception:
            if attempt==4: raise
            time.sleep(min(2**attempt,8))

def translate(items,sl,tl):
    values=[]
    def protect(match):
        values.append(match.group())
        return f'ZXQ{len(values)-1:05d}QXZ'
    protected=[pattern.sub(protect,canonical(item)) for item in items]
    payload=protected[0] if len(items)==1 else '\n\n'.join(f'ZXF{i:05d}FXZ\n{text}' for i,text in enumerate(protected))
    result=request(payload,sl,tl)
    markers=list(re.finditer(r'ZXF\s*(\d+)\s*FXZ',result,re.I))
    if len(items)==1: translated=[result.strip()]
    else:
        if [int(marker.group(1)) for marker in markers]!=list(range(len(items))) or result[:markers[0].start()].strip() or any(result[max(0,result.rfind('\n',0,marker.start())+1):marker.start()].strip() or result[marker.end():result.find('\n',marker.end()) if '\n' in result[marker.end():] else len(result)].strip() for marker in markers):
            return [translate([item],sl,tl)[0] for item in items]
        translated=[result[marker.end():markers[i+1].start() if i+1<len(markers) else len(result)].strip() for i,marker in enumerate(markers)]
    for index,(original,target) in enumerate(zip(protected,translated)):
        expected=Counter(re.findall(r'ZXQ\d{5}QXZ',original))
        actual=Counter(re.findall(r'ZXQ\d{5}QXZ',target))
        if expected!=actual or not target:
            if len(items)>1: return [translate([item],sl,tl)[0] for item in items]
            parts=[part for part in re.split(r'(?<=။)\s*|(?<=[.!?])\s+',items[0]) if part.strip()]
            if len(parts)>1: return [' '.join(translate([part],sl,tl)[0] for part in parts)]
            raise ValueError('Translation changed protected terminology or quantities: '+items[0][:90])
        for token in expected:
            target=target.replace(token,values[int(token[3:8])])
        translated[index]=target
    return translated

jobs=[]
for target in outputs:
    for text,title in source['titles'].items(): saved[target][text]=title[target]
    saved[target]['Note']='Note'
    for origin in ['my','en','ja']:
        if origin==target: continue
        pending=[text for text in source['texts'] if text not in saved[target] and source_language(text)==origin]
        batch=[]; size=0
        for text in pending:
            # Keep URLs comfortably below limits even for percent-encoded Myanmar.
            if batch and (size+len(text)>1150 or len(batch)>=14):
                jobs.append((batch,origin,target));batch=[];size=0
            batch.append(text);size+=len(text)+40
        if batch: jobs.append((batch,origin,target))
print(f'{len(jobs)} translation batches pending',flush=True)

def checkpoint():
    for language,path in outputs.items():
        # Remove stale keys; the source manifest defines all currently usable text.
        current={text:saved[language][text] for text in source['texts'] if text in saved[language]}
        if language!='my':
            numerals=str.maketrans({chr(0x1040+i):str(i) for i in range(10)})
            current={text:value.translate(numerals).replace('\u104a','、' if language=='ja' else ',').replace('\u104b','。' if language=='ja' else '.') for text,value in current.items()}
        temporary=path.with_suffix('.json.tmp')
        temporary.write_bytes((json.dumps(current,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
        temporary.replace(path)
checkpoint()
failures=[]
with ThreadPoolExecutor(max_workers=4) as pool:
    futures={pool.submit(translate,items,sl,tl):(items,tl) for items,sl,tl in jobs}
    for index,future in enumerate(as_completed(futures),1):
        items,language=futures[future]
        try: saved[language].update(zip(items,future.result()))
        except Exception as error: failures.append((language,items[0][:60],str(error)));print(f'FAILED {language}: {error}',flush=True)
        if index%15==0 or index==len(futures):
            checkpoint();print(f'{index}/{len(futures)} batches; {len(failures)} failed',flush=True)
if failures:
    (ROOT / '.tmp-python/aws-study-translation-failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2),encoding='utf-8')
    raise SystemExit(f'{len(failures)} batches need retry; successful work is saved')
print('PASS: bundled translations generated with protected terminology and quantities',flush=True)
