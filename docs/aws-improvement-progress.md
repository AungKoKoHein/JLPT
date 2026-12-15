# AWS SAA-C03 improvement progress

Started: 2026-12-07. Local implementation only; do not deploy incomplete work.

Resumed: 2026-12-08 against the full user acceptance prompt. Feature implementation is present and locally tested. The complete question-by-question technical audit remains unfinished; see the explicit counts below. Nothing deployed.

## Follow-up: whole AWS language preference

The user's follow-up requested one Myanmar/English/Japanese setting across the entire AWS section and checks of generated translations. Implemented with bundled, lazy-loaded dictionaries, a shared saved preference, native accessible labels and in-session controls. Answers, flags, filters, completion and history survive language changes. Original authored content remains available. Beginner guides and all Note sections, including those sourced from Japanese, follow the selected language; captions say Note and a shared 284-concept glossary keeps technical terms English.

The user explicitly authorized Google translation of the study content. Added translations cover 4,310 exact source strings; 202 authored/reviewed overrides correct interface and technical wording. All diagram security notes and lab cost warnings were inspected. The final offline audit reports complete coverage and no unresolved flags. See `docs/aws-language-review.md` for review scope and limits; the earlier exhaustive question-key audit remains unfinished.

Follow-up verification: 213 tests pass, typecheck and production build pass, the original chapter/exercise/practice browser suite passes, and both platform/language browser suites pass across desktop/tablet/mobile. No deployment.

## Baseline

- Fetched origin; main and origin/main match (0 ahead, 0 behind).
- Preserve pre-existing working-tree changes: presence, viewer sorting, kanji numbering, StudyLoading copy.
- 30 handbook chapters and beginner guides retained. The handbook is adapted under its existing CC BY-NC attribution; new material must not imply AWS endorsement.
- 684 supplied practice questions retained. Only 53 currently have explanations and official references. The remaining 631 must not be called verified.
- Existing mock: 60 questions / 120 minutes; domains inferred from keywords. Required: 65 / 130, optional 160; 50 scored (15/13/12/10) + 15 hidden simulated unscored.

## Phases

- [x] Fetch latest references and inventory all 30 chapter structures.
- [x] Read official exam format, task statements and in-scope service list.
- [x] Map all 30 chapters and all 118 names in the current official service list; publish task/coverage checklist.
- [ ] Complete independent claim-by-claim technical/language review of all chapter and catalogue content.
- [x] Add 13 shared detailed Myanmar supplements with Japanese notes; retain existing detailed sections and translations.
- [x] Service Guide: search, twelve categories, priorities, completion, chapter links, comparisons, official references.
- [x] Architecture Diagrams: 18 original scenarios, boundaries/arrows, failure/security/performance/cost notes, expanded viewing.
- [x] Hands-on Labs: 13 guided labs, upfront costs, cleanup, paper alternatives; provision nothing.
- [x] Mock: 65 questions, 130/160, default English, 50+15, domain results, review/flags/history. Admit only reviewed keys/domains/rationales.
- [x] Practice features: 20 original trilingual questions, filters/bookmarks/incorrect review and account-scoped persistence.
- [x] Audit inventory for all 684 supplied identifiers; substantive domain review of 89, answer/option review of 58, flag 31 issues.
- [ ] Finish remaining 595 domain classifications and 626 answer/option reviews (31 flagged + 595 pending). Translate new English option reviews into Myanmar/Japanese while preserving existing translations.
- [x] Tests: 209 automated tests and typecheck; production build; new-platform browser checks at mobile/tablet/desktop.
- [x] Complete the final preserved-chapter browser rerun after the tablet layout fix; all 30 chapters and 150 exercises passed.
- [x] Coverage/gaps report at `docs/aws-completion-report.md`. No deployment until complete and passing.

## Evidence from this session

- Fetched origin again on 2026-12-08; HEAD and origin/main remain 0 ahead / 0 behind. No merge/reset and no commit of unrelated work.
- `npm test`: 209 passing, 0 failing after fixing the translation fallback. PowerShell requires `npm.cmd` on this workstation.
- `npm run typecheck`: passed.
- `npm run build`: final rebuild passed after the CSS fix; existing large-chunk warning remains.
- `node scripts/aws-platform-browser.mjs`: final rerun passed search, completion, account switching, filters, bookmarks, incorrect review, original questions, diagrams/expanded viewing, labs, 160-minute mock, results and dark mode at 1440/768/390px.
- `node scripts/aws-practice-browser.mjs`: final rerun passed all 30 chapters, 150 exercises, original Practice flow, translations, answer preservation, policy images, grading/results/restart and desktop/tablet/mobile layouts including 360px.
- Official link audit: all 254 unique catalogue, supplement, diagram, lab and question-reference links resolved; `docs/aws-audit-inventory.json` records HTTP results and question review boundaries. This is link validation, not proof that all content is correct.
- Reviewed mock pool: security 24, resilience 18, performance 23, cost 13 (78 total, including 20 originals). Scored sampling remains 15/13/12/10 plus fifteen additional unique items.
- Fixed filtered Previous/Next/Finish behavior, account-change completion isolation, malformed saved selections, translated explanation fallback and tablet filter widths. Existing translated Question 18 explanation remains alongside the new English per-option review.
- Added targeted EBS types (including current Adaptive Volumes), Batch/Beanstalk/Outposts, Route 53 policies, DocumentDB/Neptune/Keyspaces and streaming-service-name supplements.
- Extended issue review beyond the first 75 to 14 legacy-service scenarios. New issues include unsupported EFS individual file sizes, GWLB GENEVE compatibility, dashboard sharing permission scope, Linux repository patching, legacy Snow ordering, discontinued SQL analytics and Elastic Transcoder.

## Official references checked

- [Exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html)
- [In-scope services](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html)
- [Exam format](https://aws.amazon.com/certification/certified-solutions-architect-associate/)
- [Free Tier conditions](https://aws.amazon.com/free/free-tier-faqs/)
- [Snow availability](https://aws.amazon.com/blogs/storage/aws-snow-device-updates/)
- [Data Pipeline availability](https://docs.aws.amazon.com/datapipeline/latest/DeveloperGuide/DocHistory.html)

## Known accuracy / coverage risks

- Service inclusion is not evidence that a new customer can provision it: Snowball Edge and Data Pipeline need explicit availability notes.
- No guaranteed Free Tier or fixed lab price; plans, credits, region and account age differ.
- RDS Multi-AZ DB instance standby is not a read replica; Multi-AZ DB clusters have readable instances. Keep that distinction.
- DynamoDB global tables now include MREC and MRSC; do not teach all global tables as eventually consistent.
- S3 Glacier Instant Retrieval is online; Flexible Retrieval and Deep Archive require restore. Durations and access charges differ.
- Keyword domain inference must remain explicitly unverified until individual questions are reviewed.

## Resume instructions

Read this file and the coverage checklist first. Inspect git diff; do not reset unrelated changes. Mark a phase complete only with the corresponding implementation and verification evidence. Preserve the original 684 identifiers and translations. Record unverified items explicitly instead of manufacturing verification.
