import registry from './awsTechnicalTerms.json' with { type: 'json' };
import officialServices from './awsOfficialServiceNames.json' with { type: 'json' };

export const awsTechnicalTerms = registry;
const englishTerms = new Set(registry.map(([english])=>english.toLowerCase()));
export const isAwsTechnicalTerm = text => typeof text === 'string' && englishTerms.has(text.trim().toLowerCase());
const aliases = new Map(registry.flatMap(([english, values]) => values.map(value => [value, english])));
const pattern = new RegExp([...aliases.keys()].sort((a,b)=>b.length-a.length).map(value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');

export function preserveAwsTechnicalTerms(text) {
  return typeof text === 'string' ? text.replace(pattern, value => aliases.get(value)) : text;
}

const japaneseTerms = new Map(registry.flatMap(([english, values]) => {
  const japanese = values.find(value => /[\u3040-\u30ff\u3400-\u9fff]/.test(value));
  return japanese ? [[english.toLowerCase(), japanese]] : [];
}));
const escapeTerm = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const [english, japanese] of [...japaneseTerms]) {
  if (/^[a-z -]+$/.test(english) && !english.endsWith('s')) {
    const plural = english.endsWith('y') && !/[aeiou]y$/.test(english) ? english.slice(0,-1) + 'ies' : english + 's';
    if (!japaneseTerms.has(plural)) japaneseTerms.set(plural, japanese);
  }
}
const japanesePattern = new RegExp(`(?<![A-Za-z0-9_])(?:${[...japaneseTerms.keys()].sort((a,b) => b.length-a.length).map(escapeTerm).join('|')})(?![A-Za-z0-9_])`, 'gi');
const protectedJapaneseText = new RegExp('(`[^`]*`|https?:\\/\\/\\S+|arn:[^\\s]+|\\b[a-z0-9]+:[A-Za-z*][\\w*]*|\\{\\d+\\}|(?:' + officialServices.slice().sort((a,b)=>b.length-a.length).map(escapeTerm).join('|') + ')(?![A-Za-z0-9_]))', 'g');

export function japaneseAwsTechnicalTerms(text) {
  if (typeof text !== 'string') return text;
  // Commands, resource identifiers, links and placeholders must remain usable.
  return text.split(protectedJapaneseText)
    .map((part, index) => index % 2 ? part : part.replace(japanesePattern, value =>
      ['ALARM', 'OK', 'INSUFFICIENT_DATA', 'Allow', 'Deny'].includes(value) ? value : japaneseTerms.get(value.toLowerCase())))
    .join('');
}
