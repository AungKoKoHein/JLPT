import React from 'react';
import { normalizeContent } from './cloudContent.js';
import catalog from './n4Catalog.json' with { type: 'json' };
import grammar from './n4GrammarCatalog.json' with { type: 'json' };

// N4 Kanji and Grammar use the supplied books; Vocabulary remains empty.
const cloud = {
  level: 'n4', content: normalizeContent({ ...catalog, ...grammar }),
  loaded: true, connected: true, isEditor: false, canEdit: false,
  saving: false, error: '', message: '', updateContent: async () => false,
};

export default function N4App({ Dashboard }) {
  return <Dashboard level="n4" cloud={cloud} />;
}
