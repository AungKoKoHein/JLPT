export function parseAwsPracticeProgress(raw, questions) {
  let value;
  try { value = JSON.parse(raw || '{}'); } catch { value = {}; }
  const record = item => item && typeof item === 'object' && !Array.isArray(item);
  if (!record(value)) return { answers: {}, submitted: {} };
  const answers = {}, submitted = {};
  for (const question of questions) {
    const selected = record(value.answers) ? value.answers[question.id] : null;
    if (!Array.isArray(selected) || selected.length > question.selectCount
      || new Set(selected).size !== selected.length
      || !selected.every(letter => typeof letter === 'string' && /^[A-Z]$/.test(letter)
        && letter.charCodeAt(0) - 65 < question.choices.length)) continue;
    answers[question.id] = [...selected].sort();
    submitted[question.id] = Boolean(record(value.submitted) && value.submitted[question.id] === true
      && selected.length === question.selectCount);
  }
  return { answers, submitted };
}
