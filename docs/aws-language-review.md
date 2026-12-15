# AWS section language setting and translation review

Implemented 2026-12-08. No deployment performed.

## Behavior

One saved **AWS study language** preference selects Myanmar, English or Japanese across Parts 1–4, beginner guides, the Service Guide, architecture diagrams, labs, exercises, Practice and Mock Exam. Myanmar is the initial default. The preference is stored in this browser under `aws-study-language:v1`; changing a question/exercise language selector also changes the shared preference.

The setting is available in the main AWS header and inside active study sessions. Changing language preserves component identity, selected chapters, exercise answers, practice selections, bookmarks, completion, exam questions, flags, timer state and attempt history. It also works for the current visit when browser storage is unavailable. Failed language-file loads retain the previous language and offer a retry.

Language dictionaries load as separate site assets when selected. Browsers do not contact Google, transmit study text or require translation credentials. All revision notes, including those originally authored in Japanese, follow the selected language. Their caption is Note in every language. Beginner guides follow the same setting. AWS product names, URLs, IDs, answer letters, route keys, category values and permission checks retain their identities.

## Coverage and review evidence

- Source manifest: **4,310 distinct strings** from the 30 chapters, beginner material, thirteen supplements, 118 service entries, eighteen diagrams, thirteen labs, additional answer reviews and interface labels.
- Required non-native target entries: **1,772 Myanmar**, **3,200 English**, **3,648 Japanese**; all are present. Existing authored three-language question and exercise content remains in use.
- **202 authored/reviewed override entries** cover interface wording and corrections found during technical/language review. This count includes authored labels and does not mean 202 separate machine errors.
- All eighteen diagram security notes and all thirteen lab cost warnings were inspected in English and Japanese. Targeted review also covered negations, TLS boundaries, encryption versus deletion protection, RDS standby/read replica behavior, queue ordering, idempotency, backpressure, capacity reservations, storage limits and recovery readiness.
- Corrections include dropped negations, ordinary-word translations of technical terms, English sentences left inside Japanese entries, misleading cost/allowance wording, and conflation of authorization, encryption and processing order. An explicit glossary preserves technical terms where literal translation was misleading.
- Generation isolates fields, validates protected terminology/quantities and saves resumable checkpoints. Exact source keys prevent changed content from inheriting an unrelated translation. Original chapter titles reuse the existing authored Myanmar/English/Japanese titles.
- The local audit checks complete target coverage, unresolved placeholders, untranslated Myanmar, protected product names, source quantities, negation candidates and residual English prose. The final audit has **zero unresolved blocking issues or review candidates**. Results and the source hash are in `aws-language-audit.json`.

These checks and targeted corrections do not establish that every sentence is linguistically perfect or independently verify every AWS claim. Added machine translations remain visibly labelled. The pre-existing question-key verification backlog recorded in `aws-completion-report.md` remains separate and unfinished.

## English technical terminology

A shared registry contains 284 technical concepts with Japanese/Myanmar aliases. The renderer standardizes recognized terminology to English across all AWS content, including existing question/exercise translations and native Japanese notes. Exact English technical labels bypass translation. Longest aliases take priority so compounds such as Task Execution Role, Data Catalog, Multi-Region and Global Tables remain intact. Technical strings, identifiers and answer state are not changed in the source data. Notes no longer have a fixed-language rendering exception.

## Validation

- `npm test`: **213 passing**, zero failing.
- `npm run typecheck`: passed.
- `npm run build`: passed; language files are separate lazy-loaded chunks. Existing large-chunk warnings remain.
- `node scripts/aws-practice-browser.mjs`: passed all 30 chapters, 150 exercises, three-language answer preservation and the original Practice flow.
- `npm run test:aws:browser`: passed the existing new-tab, diagram, lab, mock/practice and responsive checks.
- `npm run test:aws:languages:browser`: passed every chapter, beginner guide and Note section in all three languages, including Note captions and English technical-term preservation, service/lab/diagram content, stable filters/completion, answers/flags/history, reload persistence, unavailable storage and 1440/768/390px layouts.

## Maintenance

1. Run `node scripts/collect-aws-study-translations.mjs` after editing source study text.
2. `python scripts/translate-aws-study.py` regenerates missing public-content translations through Google's public endpoint; it is a manual network operation, never a browser or build step. This session's transfer was explicitly approved by the user. `--repair-terminology` repairs entries that lost glossary terms.
3. Review the new text, add corrections to `src/awsStudyTranslationOverrides.json`, then run `npm run audit:aws:languages` and the language browser test.

Production prebuild runs the offline translation audit with `--check`, so missing translations or unresolved audit flags fail the build without contacting any translation service or rewriting the audit report.
