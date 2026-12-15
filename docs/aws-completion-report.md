# AWS SAA-C03 implementation and audit report

Date: 2026-12-08. Local changes only. **The platform features are implemented; the exhaustive content/question verification is not complete. Do not deploy this as fully verified exam preparation.**

Follow-up: the whole AWS section now has a shared Myanmar/English/Japanese setting, with bundled translations, terminology/quantity/negation checks and targeted manual corrections. See [the language review](aws-language-review.md). Language work passes 213 automated tests, typecheck, build and three browser regression suites; it does not complete the separate question-key audit below.

## Implemented behavior

- All 30 handbook chapters, beginner guides, 150 exercises, the original 684 question identifiers and their translations remain available. Existing licenses and attribution remain in the handbook footer.
- Service Guide indexes 118 current in-scope service names in twelve study categories. It provides search, category/priority filters, expandable shared content, related comparisons, chapter navigation and completion saved for the current account/browser.
- Thirteen shared detailed Myanmar supplements with Japanese summaries add the missing decision details without replacing the underlying chapter explanations.
- Eighteen original SVG architecture scenarios include traffic direction, labelled logical boundaries, Myanmar component explanations and failure/security/performance/cost notes. Expanded viewing and horizontal diagram scrolling are available.
- Thirteen labs provide objectives, prerequisites, diagrams, cost warnings, steps, expected results, troubleshooting, cleanup and paper alternatives. The site provisions no AWS resources and requests no AWS credentials.
- Mock exams default to English and use 65 unique questions, 130-minute standard/160-minute practice, multiple response, flags, unanswered review and per-domain results. Fifty simulated scored questions use 15 security / 13 resilience / 12 performance / 10 cost; fifteen simulated unscored questions are concealed until submission. Overall and simulated scored percentages are explicitly independent of AWS scaled scores.
- Twenty original questions have English/Myanmar/Japanese prompts and choices and Myanmar per-option rationales. They are labelled independently written practice, never official exam questions.
- Practice includes service/chapter/domain filters, incorrect review, bookmarks and account-scoped browser persistence. Malformed saved selections are discarded. New AWS routes participate in viewer tab permissions.

## Added and expanded topics

| Shared supplement | Relevant chapters | Focus |
| --- | --- | --- |
| scaling | 13, 20, 27 | ASG bounds, desired capacity, scaling policies, warmup/cooldown |
| load-balancers | 15, 23, 30 | ALB/NLB/GWLB, protocol and inspection choices |
| s3-classes | 18, 28 | Online/archive classes, lifecycle, retrieval, minimum durations |
| api-concurrency | 10, 11, 13 | API types, Lambda concurrency, throttling, downstream limits |
| dynamodb-indexes | 22, 29 | Capacity modes, GSI/LSI, DAX, query design |
| security-choices | 4, 6, 7, 9 | KMS/CloudHSM, firewall policy, detection, secrets |
| monitoring | 9, 17 | Metrics/logs/alarms, API audit, configuration, tracing |
| migration-availability | 16, 24 | DataSync/Transfer/DMS/server rehost, cutover, Snow eligibility |
| ebs-types | 18, 28 | SSD/HDD types, IOPS/throughput, Adaptive Volumes, AZ limits |
| compute-placement | 11, 20 | Batch, Beanstalk modes, Outposts and operational responsibility |
| route53-policies | 15, 23 | Eight routing policies, cache/TTL, health and failover |
| purpose-built-databases | 22, 29 | DocumentDB/Neptune/Keyspaces compatibility and query models |
| streaming-service-names | 24, 25 | Data Streams, Firehose, Flink, Glue/Athena and legacy SQL retirement |

Purchasing, storage interface comparisons, RDS/Aurora failover, caching, governance and charged network boundaries also reuse their existing detailed chapter sections. Less central in-scope services retain concise service-specific Myanmar/Japanese summaries and official links; their teaching depth is not certified by the service count.

## Syllabus coverage and limits

The refreshed [official service inventory](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html) contains 118 unique names, all represented in the catalogue. Its categories are regrouped into the twelve requested study categories. The official list is non-exhaustive: 118/118 service-name coverage is **not** 100% exam readiness or verified technical depth.

All fourteen task statements map to handbook chapters in [the coverage checklist](aws-coverage-checklist.md). The [machine-readable audit](aws-audit-inventory.json) records reference checks and review status for every supplied question.

| Question audit measure | Count |
| --- | ---: |
| Supplied questions retained | 684 |
| Manually classified domains | 89 |
| Supplied answer keys with full option reviews | 58 |
| Supplied questions flagged for revision | 31 |
| Remaining unclassified supplied questions | 595 |
| Supplied keys not yet verified, including flagged questions | 626 |
| Additional original trilingual questions | 20 |
| Eligible mock pool, supplied plus originals | 78 |

Domain review and answer review are tracked independently. Unverified or flagged source questions do not enter mock exams. Existing translated explanations remain; newly added supplied-question option reviews are currently English and labelled accordingly. Their Myanmar/Japanese translations remain a gap.

Known source issues include Snow availability, retired Glacier query workflows, ambiguous secret rotation, incomplete remediation, zonal capacity reservations, archive accessibility, duplicate processing, NLB health checks, GWLB appliance compatibility, overly large EFS individual files, dashboard-sharing permissions, Linux third-party patching, legacy Kinesis SQL applications and discontinued Elastic Transcoder. Source text and keys are retained with warnings rather than silently rewritten.

## Validation

- `npm test`: 209 passing, zero failing.
- `npm run typecheck`: passed.
- `npm run build`: passed; large application-chunk warnings remain.
- New-platform Chrome checks: desktop/tablet/mobile, account switching, search, filters, bookmarks, incorrect review, diagrams/dialogs, labs, mock submission/results and light/dark practice layouts passed.
- Preserved-chapter browser regression: final rerun passed all 30 chapters, 150 exercises, three-language switching, original Practice flow, policy images, grading/results/restart and layouts at 1440/768/393/360px after fixing tablet filter overflow.
- Official-reference audit: all 254 unique catalogue/supplement/diagram/lab/question links resolved. HTTP success is not claim verification.

No deployment, AWS provisioning, outbound messages or destructive database operation was performed. Pre-existing presence, viewer sorting, Kanji numbering and loading-copy changes were preserved.

## Remaining work before calling the full request complete

1. Read and classify the remaining 595 supplied scenarios; verify all 626 remaining keys/distractors and document discrepancies against official sources.
2. Revise the 31 flagged scenarios as separately identified adaptations, preserving the supplied originals and translations.
3. Continue independent language review. The new English option reviews now have bundled Myanmar/Japanese translations, glossary protection and targeted corrections; they remain labelled machine translated.
4. Complete claim-by-claim/language review of every chapter, supplementary comparison and specialized-service entry. Structural, link and browser checks cannot establish teaching accuracy by themselves.
5. Retain deployment hold while these content-verification gaps remain; both browser regression suites now pass.
