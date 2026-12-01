"""Build bundled machine translations; never translate questions in the browser.

Run with network access: python scripts/translate-aws-practice.py
Existing entries are retained so interrupted runs can resume.
For Microsoft fallback, first run node scripts/aws-translation-browser.mjs,
then pass --provider=microsoft. It uses a temporary guest browser, never the
Windows account or an existing browser profile. Close the guest window afterward.
Use --offline-review to apply saved corrections and --review to also repair
fields with missing terminology or quantities through the selected provider.
"""
import concurrent.futures
from collections import Counter
import json
from pathlib import Path
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
import urllib.error

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'src/awsPracticeTranslations.json'
bank = json.loads((ROOT / 'src/awsPracticeBank.json').read_text(encoding='utf-8'))
keys = json.loads((ROOT / 'src/awsAnswerKeys.json').read_text(encoding='utf-8'))
translations = json.loads(OUTPUT.read_text(encoding='utf-8')) if OUTPUT.exists() else {}
glossary = json.loads((ROOT / 'src/awsPracticeTranslationGlossary.json').read_text(encoding='utf-8'))
overrides = json.loads((ROOT / 'src/awsPracticeTranslationOverrides.json').read_text(encoding='utf-8'))

# Protect literal identifiers and quantities. Leave technical nouns visible to
# the translator so verbs keep their context (for example, taking a snapshot).
PROTECTED = re.compile(r'(?<![A-Za-z0-9_])(?:[A-Za-z][A-Za-z0-9]*:[A-Za-z0-9:*_/.-]+|[0-9]+(?:[.,:/-][0-9]+)*(?:%|[A-Za-z]+)?)(?![A-Za-z0-9_])')
ORDINARY = {'MOST', 'LEAST', 'NOT', 'COST', 'EFFECTIVE', 'LOWEST', 'BEST',
            'HIGHEST', 'MINIMUM', 'MAXIMUM', 'ONLY', 'ALL', 'ANY', 'AND',
            'OR', 'THE', 'NO', 'NEW', 'EXCEPT', 'SMALLEST', 'NONE', 'FEWEST', 'CRITICAL'}
ACRONYM = re.compile(r'\b[A-Z][A-Z0-9]*(?:[-_][A-Z0-9]+)*\b')
request_lock = threading.Lock()
last_request = 0
provider = 'microsoft' if '--provider=microsoft' in sys.argv else 'google'
def microsoft_translate(text, language):
    # The separately launched Chrome guest profile owns its anonymous session.
    # This reads only our loopback bridge port, never a Windows/browser account.
    port = json.loads((ROOT / '.tmp-python/aws-translation-browser.json').read_text())['port']
    request = urllib.request.Request(
        f'http://127.0.0.1:{port}/translate',
        data=json.dumps(dict(text=text, language=language)).encode(),
        headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(request, timeout=45) as response:
        return json.load(response)['text']


def throttle():
    global last_request
    with request_lock:
        delay = (0.5 if provider == 'microsoft' else 1.1) - (time.monotonic() - last_request)
        if delay > 0:
            time.sleep(delay)
        last_request = time.monotonic()


def protect(text, force_terms=()):
    values = []
    pattern = PROTECTED
    if force_terms:
        pattern = re.compile('|'.join(re.escape(term) for term in sorted(force_terms, key=len, reverse=True)) + '|' + PROTECTED.pattern)
    def replace(match):
        values.append(match.group())
        return f'ZXQ{len(values) - 1:05d}QXZ'
    return pattern.sub(replace, text), values


def translate(text, language, force_terms=()):
    if not text.strip():
        return text
    # Pack complete fields/sentences below the anonymous service's size limit.
    protected, values = protect(text, force_terms)
    if provider == 'microsoft' and len(protected) > 900:
        separator = '\n' if '\n' in text else ' '
        parts = text.split('\n') if separator == '\n' else re.split(r'(?<=[.!?])\s+', text)
        if len(parts) == 1:
            parts = text.split()
        groups = []
        current = ''
        for part in parts:
            candidate = current + (separator if current else '') + part
            if current and len(protect(candidate, force_terms)[0]) > 850:
                groups.append(current)
                current = part
            else:
                current = candidate
        if current:
            groups.append(current)
        if len(groups) > 1:
            return separator.join(translate(group, language, force_terms) for group in groups)
    query = urllib.parse.urlencode(dict(client='gtx', sl='en', tl=language, dt='t', q=protected))
    for attempt in range(5):
        try:
            throttle()
            if provider == 'microsoft':
                result = microsoft_translate(protected, language)
            else:
                request = urllib.request.Request('https://translate.googleapis.com/translate_a/single?' + query)
                with urllib.request.urlopen(request, timeout=45) as response:
                    data = json.load(response)
                result = ''.join(segment[0] for segment in data[0] if segment[0])
            for index, value in enumerate(values):
                token = f'ZXQ{index:05d}QXZ'
                if result.count(token) != 1:
                    raise ValueError(f'Translation changed protected token {token}')
                result = result.replace(token, value)
            return result
        except Exception as error:
            if isinstance(error, ValueError) and 'protected token' in str(error):
                separator = '\n' if '\n' in text else ' '
                parts = text.split('\n') if separator == '\n' else re.split(r'(?<=[.!?])\s+', text)
                if len(parts) > 1:
                    return separator.join(translate(part, language, force_terms) for part in parts)
            if attempt == 4:
                raise
            if isinstance(error, urllib.error.HTTPError) and error.code == 429:
                delay = int(error.headers.get('Retry-After', 60))
                print(f'Rate limited; retrying after {delay}s', flush=True)
                time.sleep(delay)
            else:
                time.sleep(2 ** attempt)


def source_fields(question):
    explanation = keys['answers'].get(str(question['number']), {}).get('explanation', '')
    if question['number'] == 18:
        explanation = ('S3 sends upload events to an SQS queue, which durably buffers the work. '
                       'A Lambda event source mapping polls SQS and invokes the function. '
                       'Successful processing removes the messages. This avoids a continuously '
                       'running EC2 server and keeps processing independent of in-memory tracking. '
                       'Lambda code should be idempotent because messages can be delivered more than once.')
    return question['prompt'] + question['choices'] + [explanation, question.get('sourceIssue', '')]


def build(question, language):
    fields = source_fields(question)
    fixed = {}
    for field, amendments in overrides.get(question['id'], {}).get(language, {}).items():
        if field in ('prompt', 'choices'):
            offset = 0 if field == 'prompt' else len(question['prompt'])
            fixed.update({offset + int(index): value for index, value in amendments.items()})
        else:
            fixed[len(fields) - (2 if field == 'explanation' else 1)] = amendments
    nonempty = [value for index, value in enumerate(fields) if value.strip() and index not in fixed]
    if provider == 'microsoft':
        # Explicit field markers survive reflow, unlike plain newline boundaries.
        payload = '\n'.join(f'ZXF{index:05d}FXZ ' + value.replace('\n', ' ')
                            for index, value in enumerate(nonempty))
        result = translate(payload, language)
        boundaries = list(re.finditer(r'ZXF(\d{5})FXZ', result))
        if [int(match.group(1)) for match in boundaries] == list(range(len(nonempty))):
            lines = [result[match.end():boundaries[index + 1].start() if index + 1 < len(boundaries) else len(result)].strip()
                     for index, match in enumerate(boundaries)]
        else:
            lines = []
    else:
        lines = translate('\n'.join(value.replace('\n', ' ') for value in nonempty), language).split('\n')
    if len(lines) != len(nonempty) or any(not line.strip() for line in lines):
        lines = [translate(value, language) for value in nonempty]
    # Verify alignment per field, not just the number of returned lines.
    for index, (source, target) in enumerate(zip(nonempty, lines)):
        expected_numbers = Counter(PROTECTED.findall(source))
        missing = [term for term in ACRONYM.findall(source)
                   if len(term) > 1 and term not in ORDINARY and term not in target]
        if missing or not expected_numbers <= Counter(PROTECTED.findall(target)):
            lines[index] = translate(source, language, missing)
    iterator = iter(lines)
    values = [fixed[index] if index in fixed else next(iterator).strip() if value.strip() else ''
              for index, value in enumerate(fields)]
    count = len(question['prompt'])
    return question['id'], language, dict(prompt=values[:count], choices=values[count:-2],
                                        explanation=values[-2], sourceIssue=values[-1])


def review_field(source, target, language, offline=False):
    target = re.sub('[\u200b-\u200d\ufeff]', '', target)
    if not re.match(r'^\s*(?:[-•]|[A-F][.)])\s+', source):
        target = re.sub(r'^\s*(?:[-•]|[A-F][.)])\s+', '', target)
    for old, new in sorted(glossary['termNormalizations'][language].items(), key=lambda item: len(item[0]), reverse=True):
        if (new in source or ('at rest' in new and 'at rest' in source)
                or ('least privilege' in new and 'least privilege' in source)
                or ('failover' in new and 'failover' in source)):
            # Do not add another plural s when the original is already correct.
            if old == 'Amazon Kinesis Data Stream':
                target = re.sub(re.escape(old) + r'(?!s)', new, target)
            else:
                target = target.replace(old, new)
    terms = [term for term in glossary['serviceNames'] if term in source]
    if language == 'my':
        target = re.sub(r'။(?=\S)', '။ ', target)
        terms += [term for term in glossary['myanmarTerms'] if term in source]
    terms += [term for term in ACRONYM.findall(source) if len(term) > 1 and term not in ORDINARY]
    missing = [term for term in terms if term not in target]
    if not offline and (missing or not Counter(PROTECTED.findall(source)) <= Counter(PROTECTED.findall(target))):
        target = translate(source, language, terms)
        target = re.sub('[\u200b-\u200d\ufeff]', '', target)
    if language == 'my':
        for correction in glossary['myanmarCorrections']:
            if correction['source'] in source.lower() and not (correction.get('unlessSource') and correction['unlessSource'] in source.lower()):
                target = target.replace(correction['from'], correction['to'])
        if re.search(r'\binstances?\b', source, re.I) and not re.search(r'\bexamples?\b', source, re.I):
            target = target.replace('ဥပမာ', 'instance')
    if not offline:
        for term in terms:
            if term not in target:
                raise ValueError(f'Translated field lost technical term {term}')
        if not Counter(PROTECTED.findall(source)) <= Counter(PROTECTED.findall(target)):
            raise ValueError('Translated field changed a number or literal identifier')
    return target


def review(question, language):
    stored = translations[question['id']][language]
    original = {**stored, 'prompt': list(stored['prompt']), 'choices': list(stored['choices'])}
    for field, amendments in overrides.get(question['id'], {}).get(language, {}).items():
        if isinstance(amendments, str):
            original[field] = amendments
        else:
            for index, text in amendments.items():
                original[field][int(index)] = text
    values = original['prompt'] + original['choices'] + [original['explanation'], original['sourceIssue']]
    reviewed = [review_field(source, target, language, offline='--offline-review' in sys.argv)
                for source, target in zip(source_fields(question), values)]
    count = len(question['prompt'])
    value = dict(prompt=reviewed[:count], choices=reviewed[count:-2],
                 explanation=reviewed[-2], sourceIssue=reviewed[-1])
    for field, amendments in overrides.get(question['id'], {}).get(language, {}).items():
        if isinstance(amendments, str):
            value[field] = amendments
            continue
        for index, text in amendments.items():
            value[field][int(index)] = text
    return question['id'], language, value


def save():
    temporary = OUTPUT.with_suffix('.tmp.json')
    temporary.write_text(json.dumps(translations, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    # Windows file watchers can briefly lock the destination during a rename.
    for attempt in range(30):
        try:
            temporary.replace(OUTPUT)
            break
        except PermissionError:
            if attempt == 29:
                raise
            time.sleep(0.2)


if __name__ == '__main__':
    reviewing = '--review' in sys.argv or '--offline-review' in sys.argv
    tasks = [(question, language) for question in bank['questions'] for language in ('my', 'ja')
             if (language in translations.get(question['id'], {}) if reviewing
                 else language not in translations.get(question['id'], {}))]
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6 if provider == 'microsoft' else 2) as pool:
        futures = {pool.submit(review if reviewing else build, question, language): (question['id'], language)
                   for question, language in tasks}
        for index, future in enumerate(concurrent.futures.as_completed(futures), 1):
            try:
                identifier, language, value = future.result()
                translations.setdefault(identifier, {})[language] = value
            except Exception as error:
                failures.append((futures[future], str(error)))
                print(f'Failed {futures[future]}: {error}', flush=True)
            if index % (20 if reviewing else 5) == 0:
                save()
                print(f'{index}/{len(tasks)} translations processed', flush=True)
    save()
    if failures:
        raise RuntimeError(failures)
