// Imported books can have several examples for one vocabulary entry.
// Legacy N3/editor fields still represent a single example.
export function vocabularyExamples(card) {
  if (Array.isArray(card.examples) && card.examples.length) return card.examples;
  return card.exampleJapanese || card.exampleMyanmar
    ? [{ japanese: card.exampleJapanese || '', myanmar: card.exampleMyanmar || '' }]
    : [];
}
