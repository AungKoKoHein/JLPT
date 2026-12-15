"""Build a resumable local Myanmar translation cache for public study text.

No database or deployment writes. Source strings are retained as exact keys so
an edited question can never inherit an unrelated saved translation.
"""
import concurrent.futures
import json
from pathlib import Path
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / (sys.argv[1] if len(sys.argv) > 1 else '.tmp-python/n1-fix/translation-source.json')
OUTPUT = ROOT / (sys.argv[2] if len(sys.argv) > 2 else 'src/n1Myanmar.json')
texts = list(dict.fromkeys(json.loads(SOURCE.read_text(encoding='utf-8'))))
saved = json.loads(OUTPUT.read_text(encoding='utf-8')) if OUTPUT.exists() else {}
pending = [text for text in texts if text and text not in saved]
groups = []
group = []
size = 0
for text in pending:
    if group and (size + len(text) > 1700 or len(group) >= 18):
        groups.append(group)
        group = []
        size = 0
    group.append(text)
    size += len(text) + 22
if group:
    groups.append(group)


def translate(text):
    url = 'https://translate.googleapis.com/translate_a/single?' + urllib.parse.urlencode({
        'client': 'gtx', 'sl': ('ja' if re.search('[\u3040-\u30ff\u4e00-\u9fff]',text) else 'en'), 'tl': 'my', 'dt': 't', 'q': text,
    })
    for attempt in range(5):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(request, timeout=45) as response:
                value = json.load(response)
            return ''.join(part[0] or '' for part in value[0])
        except Exception:
            if attempt == 4:
                raise
            time.sleep(2 ** attempt)


def batch(items):
    # Each source field keeps an independent marker, including repeated choices.
    joined = '\n'.join(f'ZXQ{i:05d}QXZ\n{text}' for i, text in enumerate(items))
    translated = translate(joined)
    markers = list(re.finditer(r'ZXQ\s*(\d+)\s*QXZ', translated, re.I))
    result = {}
    for index, marker in enumerate(markers):
        number = int(marker.group(1))
        end = markers[index + 1].start() if index + 1 < len(markers) else len(translated)
        value = translated[marker.end():end].strip(' \t\r\n:：')
        if number < len(items) and value and re.search('[\u1000-\u109f]', value):
            result[items[number]] = value
    # Retry missing fields independently instead of accepting mangled markers.
    for text in items:
        if text not in result:
            value = translate(text)
            if re.search('[\u1000-\u109f]', value):
                result[text] = value
    return result


print(json.dumps({'strings': len(texts), 'cached': len(saved), 'pending': len(pending), 'batches': len(groups)}), flush=True)
failures = []
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    futures = {pool.submit(batch, items): items for items in groups}
    for index, future in enumerate(concurrent.futures.as_completed(futures), 1):
        try:
            saved.update(future.result())
        except Exception as error:
            failures.append(str(error))
        if index % 5 == 0 or index == len(groups):
            OUTPUT.write_text(json.dumps(saved, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
            print(json.dumps({'batchesDone': index, 'batches': len(groups), 'translated': len(saved), 'failures': len(failures)}), flush=True)
missing = [text for text in texts if text and text not in saved]
(SOURCE.parent / 'translation-missing.json').write_text(json.dumps(missing, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'translated': len(saved), 'missing': len(missing), 'errors': failures[:4]}), flush=True)
if failures:
    sys.exit(1)
