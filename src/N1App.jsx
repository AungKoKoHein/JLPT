import React from 'react';
import { normalizeContent } from './cloudContent.js';
import {prepareN1StudyCatalog} from './n1StudyContent.js';
const studyCatalog = prepareN1StudyCatalog();

const cloud = {
  level: 'n1', content: normalizeContent(studyCatalog),
  loaded: true, connected: true, isEditor: false, canEdit: false,
  saving: false, error: '', message: '', updateContent: async () => false,
};

export default function N1App({ Dashboard }) {
  return <Dashboard level="n1" cloud={cloud} />;
}
