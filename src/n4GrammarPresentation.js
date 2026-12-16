import catalog from './n4GrammarCatalog.json' with { type: 'json' };
import plainLanguage from './n4FormsPlainLanguage.js';

// Both N4 views use the same explanations, including after a catalog rebuild.
export default {
  ...catalog,
  cards: catalog.cards.map(card => {
    const notes = plainLanguage[card.id];
    if (!notes) return card;
    const [meaning, grammarExplanation] = notes;
    return {
      ...card,
      meaning,
      grammarExplanation,
      formTables: card.formTables.map(form => ({ ...form, ruleMyanmar: grammarExplanation })),
    };
  }),
};
