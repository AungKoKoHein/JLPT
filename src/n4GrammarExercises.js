import catalog from './n4GrammarCatalog.json' with { type: 'json' };

// Sentence-production practice based on the reviewed PDF substitution tables.
// Answers are examples: other sentences using the pattern can also be valid.
export const n4GrammarExercises = catalog.cards.flatMap(card =>
  card.examples.map((example, index) => ({
    _id: `${card.id}:exercise:${index}`,
    chapterId: card.chapterId,
    subchapterId: card.id,
    studyTab: 'Grammar',
    section: `練習A · ${card.term}`,
    question: `「${card.term}」を使って文を作ってください。`,
    answer: example.japanese,
    answerMyanmar: example.myanmar,
    completedSentence: example.japanese,
    explanation: card.grammarExplanation,
    sourceReferences: card.sourceReferences,
  })),
);
