# JLPT N3, N2 and N1

Current maintenance documentation (verified 2026-12-15):
[deployment and cleanup report](docs/DEPLOYMENT.md),
[architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md),
[cost audit](docs/COST_OPTIMIZATION.md), [AI handover](docs/AI_HANDOVER.md),
[remote readiness](docs/REMOTE_MAINTENANCE.md), and [change record](docs/CHANGELOG.md).
These distinguish the current local work, deployed site, and historical setup
descriptions below. Current N1/AWS content is bundled; N2/N3 catalogs use Firebase.

Both levels use the same study and editing features, with independent content in the existing Firebase Realtime Database.

- N3: /n3/vocab (legacy /vocab, /grammar, and other topic links still work).
- N2: /n2/vocab, initially empty.
- Each level includes vocabulary, grammar, Kanji, listening, reading, and mock exams.
- Use the level links in the header to switch levels. Only the authorized owner can edit.

N1 uses the same study dashboard at `/n1/vocab` and `/n1/kanji`, with bundled,
read-only content from the supplied Speed Master vocabulary and Kanji Master
books. The import covers 66 vocabulary units and 30 kanji chapters. Searchable
OCR transcriptions accompany original entry excerpts, full lesson pages and
original drills. Low-confidence vocabulary lines remain in the page images;
the import is not a claim of complete linguistic review. New Myanmar translations
and graded answer keys have not been generated. Kanji readings, English meanings
and stroke counts reuse KANJIDIC2 with its existing attribution.

`npm run build:n1:catalog` recompiles the catalog offline from the saved source
manifests. `npm run test:n1:browser` checks all 96 units/chapters and responsive
layouts. `docs/n1-import-report.json` records counts and source hashes, and
`docs/n1-ocr-review.json` lists excluded low-confidence vocabulary lines. PDF/OCR
tools are manual import steps and are never called by the production build.

## Development

N4 Kanji at `/n4/kanji` uses the supplied Soumatome DOCX, covering Weeks 1–3:
198 kanji, 426 source vocabulary examples, 204 reading/writing exercises with
answer keys, and writing guides for every character. It reuses the shared study
dashboard, book view and practice cards. Vocabulary is still empty;
Weeks 4–6 were not included in the source. Content is bundled and read-only.
Run `npm run build:n4:catalog` to rebuild offline from the saved transcriptions,
and `npm run test:n4:browser` for the local Chrome check. Import counts and source
hash are recorded in `docs/n4-kanji-import-report.json`.

N4 Grammar at `/n4/grammar` covers Lessons 26–50 from the supplied Minna no
Nihongo II PDF: all 114 練習A groups, 143 bilingual examples, and a separate
verb-form reference. The shared N3 grammar card/book layout includes Myanmar
explanations; fifteen expandable tables show conjugations and irregular forms.
Run `npm run build:n4:grammar` to rebuild the catalog offline from the reviewed
transcription. `docs/n4-grammar-import-report.json` records source pages, hash,
counts and scope. 練習B/C and 問題 are outside this grammar import.

The AWS section at `/aws/part-1` through `/aws/part-4` includes a Lesson / Exercises switch for each of its 30 chapters. Each chapter has five questions (150 total): three original handbook reviews and two shortened, translated adaptations of related questions from the existing 684-question AWS Practice bank. Each adaptation shows its original Practice number and source PDF pages; assumptions are clarified where needed. Questions, choices, feedback, and explanations are available in Myanmar, English, and Japanese. The AWS language setting applies to lessons and exercises together, defaults to Myanmar, and remembers later choices in this browser. Answers remain selected while switching languages, chapters, or parts during the current session; Reset this chapter clears only that chapter. Show answer key reveals explanations without grading unanswered questions. The full original questions remain available in AWS Practice.

AWS also includes **Service Guide**, **Architecture Diagrams**, and **Hands-on Labs**, with explicit viewer-tab permission keys. The guide indexes 118 in-scope services in twelve study categories, reusing handbook sections and thirteen detailed supplements with multilingual Note summaries. Eighteen original diagrams include expanded viewing; thirteen guided labs include costs, cleanup and paper alternatives and never provision resources.

AWS Practice retains the supplied 684 questions and adds 20 clearly labelled originals, service/chapter/domain filters, bookmarks and incorrect-answer review. Completion and practice answers are stored per account in this browser. Mock exams follow the shared AWS language preference and contain 65 questions in 130 minutes, with optional 160-minute practice. Fifty simulated scored questions follow the 15/13/12/10 domain allocation and fifteen simulated unscored questions remain hidden until submission. Percentages are practice results, not AWS scaled scores. Only questions with reviewed domains, keys and per-option rationales enter the mock pool; remaining supplied keys stay labelled as pending review. Existing translated explanations are preserved alongside additional option reviews, which also use the shared language setting.

The **AWS study language** setting selects Myanmar, English or Japanese for all AWS tabs, including chapter text, beginner guides, service explanations, labs, diagrams, exercises, Practice and Mock Exam. Changing it preserves answers, flags, completion and attempt history. Beginner guides and all Note sections follow the selected language; technical terms stay English in every language. Language files load from the site only when selected; the browser sends no text to a translation service. Added machine translations carry a visible note. See [translation review](docs/aws-language-review.md) for the checks, corrections and limits.

Run `npm run audit:aws` to refresh the read-only official service/reference inventory and `npm run test:aws:browser` for the local Chrome interaction and responsive checks (the browser script currently uses the Windows Chrome installation path). See [AWS progress](docs/aws-improvement-progress.md), [coverage checklist](docs/aws-coverage-checklist.md), and [implementation and remaining gaps](docs/aws-completion-report.md). Do not treat catalogue inclusion or successful link checks as complete technical verification of every teaching claim.

```sh
npm install
npm run dev
```

Development starts Vite directly. Production builds use `npm run build`. Neither command imports documents, adds readings, or generates study data. All study content comes from Firebase; a separate cache for each level supports previously loaded content offline.

## Database

N3 Listening at `/n3/listening` includes the supplied December 2016, 2017 and 2018 sets: 84 individually split MP3 question tracks, 17 original PDF illustrations, printed choices, and the listening-only PDF excerpt. An exam selector keeps browser-local answers and notes separate for each set; the supplied PDFs have no answer keys. The full source recording is also available. To reproduce the import with PyAV and PyMuPDF installed, run `python scripts/import-n3-listening.py <audio.mp3> <questions.pdf> scripts/fixtures/n3-listening-2016-12-timings.json`.

Vocabulary book and flashcard views fill missing furigana from `src/vocabularyFurigana.json`, preserving the saved sentences and explicit authored readings. Its offline generator is `node scripts/build-vocabulary-furigana.mjs [read-only-n3-snapshot.json]`; it audits the migration catalog plus the optional current-content snapshot. The dictionary is not loaded into the browser. The current audit covers 1,796 visible vocabulary cards and 1,223 distinct example sentences.

Kanji book and flashcard views show two distinct examples per card: one on-reading sentence and one kun-reading sentence when both readings exist. Characters with only one reading type use two examples of that type. Extra saved examples remain available in the editor. Grammar, chapter exercises, headings, and listening text also fill missing furigana from `src/studyFurigana.json`, generated offline with `node scripts/build-study-furigana.mjs`. Coverage checks include 7,934 study fields, 1,808 kanji reading examples, and 2,484 contextual kanji sentences.

Compound furigana is consumed as a complete word before dictionary fallback, including words with kana inside them and PDF spacing. Reviewed corrections in `src/reviewedFurigana.js` repair legacy annotations such as 再（さい）起（お）動（きどう） to 再起動（さいきどう）. Run `node scripts/repair-study-furigana.mjs` to reconcile bundled maps with the current renderer after regenerating study data. The compound regression checks exercise 21,388 bundled annotated entries for stable repeated rendering and unchanged underlying text, plus the actual Kanji card in Chrome. These checks establish rendering stability and reviewed corrections; dictionary comparisons alone cannot certify context-dependent readings, names, or the correctness of source OCR.

The existing `akkh-jlpt` project and database are used:

| Level | Content path |
| --- | --- |
| N3 | /jlpt/content |
| N2 | /jlpt/n2/content |

Chapters, cards, exercises, edits, deletions, assignments, and ordering are stored in each level's versioned content record. N3's migrated catalog preserves original IDs and owner edits. N2 has no initial study data. Create its first chapter using New while signed in as the owner.

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for authentication and access rules.

Account managers open **Manage viewer accounts** in a modal. New accounts and existing accounts (using **Tab access**) can allow all tabs or selected tabs across N3, N2, and AWS. Existing viewers without a policy retain all tabs; a selected policy with no tabs grants no study pages. Editors and account managers remain unrestricted. Changes are stored in the manager-writable viewer profile and applied live; navigation and direct page URLs respect the assignment. These are application tab restrictions, not per-tab data isolation: the shared catalog and publicly hosted static media are still shared resources. Profile validation for the new `tabAccess` field is included in `database.rules.json` for deployment with the application.

## Migration and source archive

`migrations/n3-catalog.json` is a one-time migration snapshot and regression-test fixture. It is not imported by the app or included in the site build. Original source documents remain in `source/` for reference. Content is maintained through the site's owner controls.

The migration utility preserves existing content, checks revisions with Firebase ETags, and creates local backups under ignored `.migration-backups/`. Re-running it does not reseed an existing catalog or overwrite N2 data.

## Validation and hosting

Run `npm test`, `npm run typecheck`, and `npm run build`. The build emits entry pages for both levels and all study tabs so direct links and refreshes work on static hosting. Vercel rewrites are also configured.
