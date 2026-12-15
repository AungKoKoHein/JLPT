export const awsStudyLanguages = ['my', 'en', 'ja'];
export const awsStudyLanguageKey = 'aws-study-language:v1';

export function normalizeAwsTranslation(text, language) {
  if (language === 'my') return text.replaceAll('・',' · ');
  return text.replace(/[\u1040-\u1049]/g, digit => String(digit.charCodeAt(0) - 0x1040))
    .replaceAll('\u104a', language === 'ja' ? '、' : ',').replaceAll('\u104b', language === 'ja' ? '。' : '.')
    .replaceAll('・',language==='ja'?'・':' · ');
}

export function readAwsStudyLanguage(storage) {
  try { const value = storage.getItem(awsStudyLanguageKey); return awsStudyLanguages.includes(value) ? value : 'my'; }
  catch { return 'my'; }
}

export function translateAwsStudyText(text, dictionary = {}, templates = []) {
  if (typeof text !== 'string' || !text.trim()) return text;
  const source = text.trim();
  let translated = Object.hasOwn(dictionary, source) ? dictionary[source] : null;
  if (!translated) {
    for (const { pattern, source: template, slots } of templates) {
      if (!Object.hasOwn(dictionary, template)) continue;
      const match = pattern.exec(source);
      if (!match) continue;
      translated = dictionary[template].replace(/\{(\d+)\}/g, (token, slot) => {
        const value = match[slots.indexOf(slot) + 1];
        return value === undefined ? token : translateAwsStudyText(value, dictionary);
      });
      break;
    }
  }
  if (!translated && source.includes('\n\n')) {
    translated = source.split('\n\n').map(part => {
      const option = /^([A-F] — )(.*)$/s.exec(part);
      return option ? option[1] + translateAwsStudyText(option[2], dictionary, templates) : translateAwsStudyText(part, dictionary, templates);
    }).join('\n\n');
  }
  return translated ? text.slice(0, text.indexOf(source)) + translated + text.slice(text.indexOf(source) + source.length) : text;
}

export function compileAwsStudyTemplates(sources) {
  return sources.map(source => {
    const slots = [];
    const pattern = source.split(/(\{\d+\})/).map(part => {
      const slot = /^\{(\d+)\}$/.exec(part);
      if (slot) { slots.push(slot[1]); return '([\\s\\S]+?)'; }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    return { source, slots, pattern: new RegExp(`^${pattern}$`) };
  });
}
