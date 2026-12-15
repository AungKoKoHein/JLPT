import registry from './awsTechnicalTerms.json' with { type: 'json' };

export const awsTechnicalTerms = registry;
const englishTerms = new Set(registry.map(([english])=>english.toLowerCase()));
export const isAwsTechnicalTerm = text => typeof text === 'string' && englishTerms.has(text.trim().toLowerCase());
const aliases = new Map(registry.flatMap(([english, values]) => values.map(value => [value, english])));
const pattern = new RegExp([...aliases.keys()].sort((a,b)=>b.length-a.length).map(value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');

export function preserveAwsTechnicalTerms(text) {
  return typeof text === 'string' ? text.replace(pattern, value => aliases.get(value)) : text;
}
