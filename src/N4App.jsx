import React from 'react';
import { normalizeContent } from './cloudContent.js';

// N4 is an empty placeholder until study content is added.
const cloud = {
  level: 'n4', content: normalizeContent(),
  loaded: true, connected: true, isEditor: false, canEdit: false,
  saving: false, error: '', message: '', updateContent: async () => false,
};

export default function N4App({ Dashboard }) {
  return <Dashboard level="n4" cloud={cloud} />;
}
