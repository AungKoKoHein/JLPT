import test from 'node:test';
import assert from 'node:assert/strict';
import { bilingualAwsMyanmar } from '../src/awsMyanmarGlossary.js';
import { awsJapaneseDiagramNotes } from '../src/awsJapaneseDiagramNotes.js';
import { awsArchitectures } from '../src/awsArchitectures.js';

test('Myanmar terms keep their meaning and add English hints only once', () => {
  const text = 'အလုပ်ဝန်လိုအပ်ချက်များကို ဗိသုကာဆိုင်ရာ ကန့်သတ်ချက်များအဖြစ် ပြောင်းလဲခြင်း';
  const result = bilingualAwsMyanmar(text);
  assert.match(result, /အလုပ်ဝန် \(Workload\)/);
  assert.match(result, /ဗိသုကာဆိုင်ရာ ကန့်သတ်ချက်များ \(Architectural Constraints\)/);
  assert.equal(bilingualAwsMyanmar(result), result);
  assert.equal(bilingualAwsMyanmar('`အလုပ်ဝန်` https://example.com/အလုပ်ဝန်'), '`အလုပ်ဝန်` https://example.com/အလုပ်ဝန်');
});

test('all diagrams have Japanese teaching examples', () => {
  for (const diagram of awsArchitectures) {
    assert.equal(awsJapaneseDiagramNotes[diagram.id]?.length, 2, diagram.id);
    assert.ok(awsJapaneseDiagramNotes[diagram.id].every(text => /[\u3040-\u30ff]/.test(text)));
  }
});
