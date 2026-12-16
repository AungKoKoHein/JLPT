import React from 'react';
import { normalizeContent } from './cloudContent.js';
import catalog from './n4Catalog.json' with { type: 'json' };
import grammar from './n4GrammarPresentation.js';
import vocabulary from './n4VocabularyCatalog.json' with { type: 'json' };

// Use the shared study interface with the supplied N4 book catalogs.
const cloud = {
  level: 'n4', content: normalizeContent({ ...catalog, ...grammar, baselineChapters: vocabulary.baselineChapters }),
  loaded: true, connected: true, isEditor: false, canEdit: false,
  saving: false, error: '', message: '', updateContent: async () => false,
};

export default function N4App({ Dashboard }) {
  return <Dashboard level="n4" cloud={cloud} />;
}
