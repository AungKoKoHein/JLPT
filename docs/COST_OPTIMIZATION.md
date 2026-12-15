# Cost and storage audit

Measured 2026-12-15. Recommendations only; no assets, plans, listeners, caching,
retention settings or application behavior were changed.

| Observation | Measured result | Meaning |
| --- | --- | --- |
| Vercel retained deployments | 63 initially; 5 now | All 58 approved IDs absent; protected set retained |
| Vercel plan | Hobby | No plan upgrade performed |
| Firebase project billing | Disabled | Does not eliminate quota limits or usage constraints |
| Local `dist/` | 318,475,401 bytes | Local build size, not billable deployment storage |
| `public/` | 943 files; 296,994,706 bytes | Public assets dominate the output |
| Byte-identical images | 23 pairs; 3,871,559 duplicate bytes | Potential local asset saving, subject to reference review |
| Largest full recordings | 36,629,421; 20,480,083; 19,399,326 bytes | Full playback and split tracks are both implemented |
| Main JS chunk | 8,778,431 bytes | Uncompressed; includes current local work |
| AWS / N1 JS chunks | 4,866,616 / 3,174,800 bytes | Separate loading and bundle review candidates |
| Kanji stroke data chunk | 1,860,739 bytes | Assess route usage before changing loading |

The inspected deployment/project APIs do not expose a reliable remaining billable
deployment storage figure. A fresh scoped `vercel billing usage --json` query
also reported billing data unavailable for 2026-12-01 through 2026-12-15;
unavailable is not zero. Check the AKKH Usage dashboard with a JLPT project
filter, the Deployment Storage metric and the same date range used before
cleanup. No storage bytes or dollar savings are inferred from deployment count
or local output. Vercel's daily-maximum measurement means a period's historical
usage need not fall immediately after deletion. See
[Vercel storage measurement](https://vercel.com/docs/deployment-storage).

## Prioritized follow-up proposals

1. Preserve the five designated releases. Review retention separately; current
   API settings remain 30 days for every reported category and keep count 10.
   Automatic retention exceptions must not be treated as a guarantee of current
   production plus three previous releases. See
   [Vercel retention](https://vercel.com/docs/deployment-retention).
2. Audit duplicate-image URLs against JS, JSON, saved database references and
   original page/illustration links. Only then consolidate assets with compatible
   references and playback/page checks. Hash identity does not prove an unused URL.
3. Profile cold mobile navigation and transferred/compressed bytes. Consider
   splitting large saved datasets by route/chapter, and retaining language files
   loaded on demand. Measure parse time and cache behavior before implementing.
4. Keep full listening recordings while users can select full playback. Consider
   compression or external storage only after audio quality, seeking, CORS,
   availability, privacy and ongoing cost have been reviewed.
5. Measure Realtime Database downloads, connections and function invocations
   before changing polling. HTTPS fallback polls catalog/practice every 60 seconds
   and other subscribed paths every 15 seconds; presence publishes every 20
   seconds per active tab. These intervals indicate possible traffic sources,
   not measured billed usage. See
   [Firebase bandwidth accounting](https://firebase.google.com/docs/database/usage/billing).
6. Review duplicate CI work: main pushes can build both GitHub Pages and Vercel.
   Decide which host is intended before changing workflows. Pages lacks the
   Vercel APIs; removing a host or pipeline requires separate approval.

`.vercelignore` excludes source archives, docs and local artifacts from CLI source
uploads. It does not remove `public/` from the produced site. N2/N3 database edits
can use the editor without a frontend release; bundled N1/AWS edits require a
build/deployment. No content migration is proposed as an automatic consequence.
