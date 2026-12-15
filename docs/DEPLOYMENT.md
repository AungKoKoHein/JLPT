# Deployment runbook and approved cleanup report

Last verified: 2026-12-15 (Asia/Rangoon, UTC+06:30).

**Status: approved cleanup reconciled; documentation and audits completed locally.**
The owner approved exactly the 58 IDs in the preserved allowlist below. A fresh,
fully paginated CLI inventory now returns only the five protected deployments;
all 58 approved IDs are absent. They were already absent when this continuation
started, so no DELETE request was repeated. The sections marked initial inspection
retain the original proposal as historical evidence.

## Final cleanup reconciliation

| Check | Result on 2026-12-15 |
| --- | --- |
| CLI account / team / project | Reverified against the identifiers below; Hobby |
| Approved IDs absent | 58 of 58, matched by exact ID against the original table |
| Protected deployments remaining | 5 of 5 READY: current production, three previous productions, development preview |
| New deletions in this continuation | 0; all approved IDs already absent |
| Failed new deletions | 0; no deletion attempted |
| Newly active/protected items skipped | 0; no approved ID remains to assess |
| Missing items not retried | All 58 approved IDs; final absence verified, individual earlier DELETE receipts not recovered |
| Active aliases | Same four mappings; all HTTP 200 |
| Protected deployment URLs | All five HTTP 200 |
| Remaining billable storage | Project/deployment responses omit it; fresh billing query also unavailable for December 1–15; no byte or dollar saving claimed |
| Retention | Unchanged: 30 days in all four reported categories; keep count 10 |

The completed cleanup outcome is 58 approved deployments removed from inventory
and five protected deployments retained. Absence verifies the outcome; it does
not reconstruct individual deletion timestamps or distinguish earlier successful
DELETE responses from any earlier missing-item skips. No failures remain in the
approved inventory reconciliation. HTTP checks establish availability, not a
signed-in functional test or a rollback drill.

The connector returned a team-scope 403. The existing CLI account was separately
verified and successfully read the exact intended team and project. Connector
team authorization remains a separate cloud-maintenance prerequisite; the local
CLI's working credentials do not transfer to a future cloud agent.

Private verification artifacts are ignored under `artifacts/`; do not synchronize
them. They include raw API metadata that is intentionally omitted from these docs.

## Operational runbook

1. Read [AI handover](AI_HANDOVER.md), inspect `git status --short`, and preserve
   existing edits. Production was deployed from a dirty CLI tree; its recorded
   commit is not a reproducible copy of that deployment or the current PC work.
2. Use the lockfile with `npm ci` in a clean checkout. Run `npm test`,
   `npm run typecheck`, and `npm run build`. A local build does not deploy.
3. Review `vercel.json`, `api/`, Firebase rule parity and the selected environment.
   Vite development and GitHub Pages do not provide the Vercel API functions.
4. Prepare an explicit file list and review it for public-repository sensitivity.
   Obtain owner approval before any commit, push, merge or deployment. A main
   push can trigger both Vercel Git integration and GitHub Pages Actions.
5. After an explicitly approved release, check aliases, direct study routes,
   authenticated loading, account permissions and the API endpoints. Firebase
   rule deployment is separate and requires its own reviewed authorization.
6. For a regression, inspect logs and identify an existing known-good production
   deployment. Promotion/rollback changes traffic and requires explicit approval.
   Recheck all domain mappings afterward. Frontend rollback does not roll back
   Firebase data, rules, Auth configuration, or browser-local records.

See [architecture](ARCHITECTURE.md), [database](DATABASE.md),
[cost audit](COST_OPTIMIZATION.md), [remote readiness](REMOTE_MAINTENANCE.md),
and [change record](CHANGELOG.md). No synchronization commands were executed.

## Initial inspection and approval proposal (historical)

## Scope and approval boundary

The owner requested sequential phases and explicitly required a deletion list
before approval. Approval of the overall documentation task does not authorize
deleting deployments. No retention, project, domain, authentication, environment,
Firebase rule, paid-plan, Git commit, push, or merge change is authorized here.

The only deletion proposed is the exact 58-deployment allowlist below in the
existing JLPT Vercel project. An approval must identify that list, or a subset.
Re-read production, aliases, and deployment state immediately before deleting.
Any newly protected, missing, changed, or ambiguous item must be skipped and
reported. Do not recreate a selection dynamically from age or a wildcard.

## Verified account and project

| Item | Verified value |
| --- | --- |
| Authenticated Vercel CLI user | `aungkokohein` |
| Team | `AKKH`, scope `akkh` |
| Plan | Hobby |
| Team ID | `team_xC32PhON8uCVRapOj8WNXnnA` |
| Project | `jlpt` |
| Project ID | `prj_FAMAPuqhLwQaMzQjxamJHQi4AKya` |
| Team project inventory | One project returned; no unrelated project targeted |
| Framework / project root | Vite / repository root |
| Live configured Node.js | `24.x` |
| GitHub repository | `AungKoKoHein/JLPT` (public) |
| Production Git branch | `main` |
| Remote main / local HEAD | `a7341138a5a11795fd0c16bce64d9b6a945f9782` |
| Current production deployment | `dpl_7QgGpCBFHHanBprY8aWRuG1KBcGN` |
| Retained deployments returned at initial inspection | 63; pagination complete |
| State / environment counts | 62 READY production, 1 READY preview; no failed, canceled, queued or building deployments returned |
| Proposed deletions / protected | 58 / 5 |
| Deletions performed during initial inspection | 0; see final reconciliation above |

Live production was created from the CLI; a prior READY production deployment
was created by the Git integration from main. CLI-deployed working files can
differ from their recorded Git commit metadata. Matching commit SHAs alone do
not establish identical deployment contents.

## Current aliases and access checks

All four aliases returned HTTP 200 to read-only HEAD requests during inspection.

| Current alias | Deployment ID |
| --- | --- |
| `japanese-study-akkh.vercel.app` | `dpl_7QgGpCBFHHanBprY8aWRuG1KBcGN` |
| `jlpt-akkh.vercel.app` | `dpl_7QgGpCBFHHanBprY8aWRuG1KBcGN` |
| `jlpt-git-main-akkh.vercel.app` | `dpl_JDbJ2MUSvnYzVT1EZppwNAu8C3Cu` |
| `jlpt-git-codex-jlpt-cloud-baseline-20261117-akkh.vercel.app` | `dpl_3XBWALzdS8D2qHpRTDtD9nBXpZF6` |

The project's domain endpoint lists `japanese-study-akkh.vercel.app` as
verified. The team alias inventory additionally supplies the other three
currently mapped aliases. Historical `alias` fields on old deployment objects
can contain previously assigned names; use the current alias inventory to
determine what is serving a domain now.

The three protected rollback deployment URLs also returned HTTP 200. This
verifies availability and READY status, not a full authenticated rollback drill.
No user sign-in, new session, user-data export, promotion, or rollback was
performed.

## Protected deployments: never delete in this proposal

All times in this document are Asia/Rangoon (UTC+06:30).

| Deployment ID | URL | Created | Type / state | Protection reason |
| --- | --- | --- | --- | --- |
| `dpl_7QgGpCBFHHanBprY8aWRuG1KBcGN` | [jlpt-8c9u9fmok-akkh.vercel.app](https://jlpt-8c9u9fmok-akkh.vercel.app) | 2026-12-07 14:04 | Production / READY | Current production; japanese-study-akkh and jlpt-akkh aliases |
| `dpl_46ZZu4BhhGgBztaBixZnTdBQXiGU` | [jlpt-p3n3rwf1d-akkh.vercel.app](https://jlpt-p3n3rwf1d-akkh.vercel.app) | 2026-12-07 13:55 | Production / READY | Previous successful production rollback 1 |
| `dpl_2UHTYBWGUCsQhspnwYZmYqZ4SePS` | [jlpt-okglw4do1-akkh.vercel.app](https://jlpt-okglw4do1-akkh.vercel.app) | 2026-12-07 13:39 | Production / READY | Previous successful production rollback 2 |
| `dpl_JDbJ2MUSvnYzVT1EZppwNAu8C3Cu` | [jlpt-kccznq3g2-akkh.vercel.app](https://jlpt-kccznq3g2-akkh.vercel.app) | 2026-12-07 09:11 | Production / READY | Previous successful production rollback 3; active git-main alias |
| `dpl_3XBWALzdS8D2qHpRTDtD9nBXpZF6` | [jlpt-lq00kbmys-akkh.vercel.app](https://jlpt-lq00kbmys-akkh.vercel.app) | 2026-11-17 09:58 | Preview / READY | Aliased cloud-baseline development preview; preserve active work |

This keeps current production **plus three previous successful production
deployments**, and separately preserves the aliased cloud-development preview.
GitHub currently has main and the cloud-baseline branch, with no open pull
requests returned. The preview remains protected regardless of PR status.

## Approved deletion allowlist: original 58 exact IDs

Every row was READY production for JLPT, from main, at inspection. Each is
superseded, has no **current** alias, is not one of the three protected prior
production deployments, and is not the protected cloud preview.

The APIs inspected did not provide reliable per-deployment billable storage.
The unavailable values below must not be replaced with estimates derived from
the current local build size. That build includes newer uncommitted work and
does not measure historical deployment storage.

| # | Deployment ID | Deployment URL | Created | Type | Status | Reason | Estimated recovery |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `dpl_9Pb8eJ5k4B8wGdVJ5V9teK7y8pnf` | [jlpt-i6lggm2u7-akkh.vercel.app](https://jlpt-i6lggm2u7-akkh.vercel.app) | 2026-12-07 09:08 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 2 | `dpl_Hx6kbDKwYZo2cc73roxuMuwETyPB` | [jlpt-99i0bnhkj-akkh.vercel.app](https://jlpt-99i0bnhkj-akkh.vercel.app) | 2026-12-07 09:02 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 3 | `dpl_GqKVhg3yS5yLUaYgK7cu5FaasL2K` | [jlpt-40s65iwwn-akkh.vercel.app](https://jlpt-40s65iwwn-akkh.vercel.app) | 2026-12-07 08:59 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 4 | `dpl_EVU4b5RdVyoazQH7xRfwcqm3CJUK` | [jlpt-k6nvxjdsn-akkh.vercel.app](https://jlpt-k6nvxjdsn-akkh.vercel.app) | 2026-12-07 08:55 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 5 | `dpl_BWHvyf9Qa1ekee79XD1iLY3XQfvL` | [jlpt-kvhn7g8yr-akkh.vercel.app](https://jlpt-kvhn7g8yr-akkh.vercel.app) | 2026-12-07 08:47 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 6 | `dpl_GVkMs91hLovV6WgU3k4ZfkZMoZp2` | [jlpt-5s3bep05o-akkh.vercel.app](https://jlpt-5s3bep05o-akkh.vercel.app) | 2026-12-07 08:44 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 7 | `dpl_1Ts9bcfrG5pzBVCuyaXsE3XizPm8` | [jlpt-svwtq9086-akkh.vercel.app](https://jlpt-svwtq9086-akkh.vercel.app) | 2026-12-03 16:15 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 8 | `dpl_9mitD2BWMEk7y1q1LjZLygFkgpU3` | [jlpt-hmx8o16js-akkh.vercel.app](https://jlpt-hmx8o16js-akkh.vercel.app) | 2026-12-03 16:15 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 9 | `dpl_BihNiChBGH6863Bx2vU6grpKmMRt` | [jlpt-lmfhwii75-akkh.vercel.app](https://jlpt-lmfhwii75-akkh.vercel.app) | 2026-12-03 13:43 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 10 | `dpl_AzS6kTpRFp8rZiuG74R1344XdRRq` | [jlpt-ifmlbfb0w-akkh.vercel.app](https://jlpt-ifmlbfb0w-akkh.vercel.app) | 2026-12-03 13:43 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 11 | `dpl_zrYuzXozmMea5uViX8iE18sTTDK7` | [jlpt-5yesm4atm-akkh.vercel.app](https://jlpt-5yesm4atm-akkh.vercel.app) | 2026-12-02 17:01 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 12 | `dpl_5v6ATDCFj2o8apFuBR7JUVX6wicW` | [jlpt-ggcksaccs-akkh.vercel.app](https://jlpt-ggcksaccs-akkh.vercel.app) | 2026-12-02 12:41 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 13 | `dpl_HQpUCrDaxBmczsLfUSJoSSNNgmtk` | [jlpt-kfujj6cj5-akkh.vercel.app](https://jlpt-kfujj6cj5-akkh.vercel.app) | 2026-12-02 11:51 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 14 | `dpl_vLZNKHCC7pr7xsnGFCi6ThQyFa4X` | [jlpt-9yriy6lz8-akkh.vercel.app](https://jlpt-9yriy6lz8-akkh.vercel.app) | 2026-12-01 09:37 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 15 | `dpl_FwZusC3gL966sdqdhhBVUJJBF1Q1` | [jlpt-2niwzusu0-akkh.vercel.app](https://jlpt-2niwzusu0-akkh.vercel.app) | 2026-12-01 09:36 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 16 | `dpl_AKwaXAwXmksCRJfKhSGQUQNsQ4dp` | [jlpt-5hkdmw4q7-akkh.vercel.app](https://jlpt-5hkdmw4q7-akkh.vercel.app) | 2026-12-01 09:26 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 17 | `dpl_6wn1H7cppz117GktYdSbZJKqiPFy` | [jlpt-9kbw0aerf-akkh.vercel.app](https://jlpt-9kbw0aerf-akkh.vercel.app) | 2026-11-27 14:59 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 18 | `dpl_8ThgK77mUU6aYqS2jjZZnLM8UEL8` | [jlpt-86654fezd-akkh.vercel.app](https://jlpt-86654fezd-akkh.vercel.app) | 2026-11-27 14:59 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 19 | `dpl_9Aq6TmkmiUkpxGv431bjx4mCugCf` | [jlpt-c43ts42lg-akkh.vercel.app](https://jlpt-c43ts42lg-akkh.vercel.app) | 2026-11-27 14:55 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 20 | `dpl_BS9qPMTNWNcwjiTaTcYkm3evkgPX` | [jlpt-mqu7j2fyi-akkh.vercel.app](https://jlpt-mqu7j2fyi-akkh.vercel.app) | 2026-11-27 14:55 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 21 | `dpl_Gd3AeCsEUcc6Rpoo6cXFYHY7mu92` | [jlpt-kpsjl2xv6-akkh.vercel.app](https://jlpt-kpsjl2xv6-akkh.vercel.app) | 2026-11-27 14:43 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 22 | `dpl_GBViV6uanoM6aZHfBKafbg2mCK9S` | [jlpt-1978ybjwd-akkh.vercel.app](https://jlpt-1978ybjwd-akkh.vercel.app) | 2026-11-27 14:43 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 23 | `dpl_DvJGto1NqFCVLMtkdYbkkYptUvir` | [jlpt-bd7ry1434-akkh.vercel.app](https://jlpt-bd7ry1434-akkh.vercel.app) | 2026-11-27 09:26 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 24 | `dpl_BnMi69q1XT2qC83VFATSxPZZq3k4` | [jlpt-nqifw5jbz-akkh.vercel.app](https://jlpt-nqifw5jbz-akkh.vercel.app) | 2026-11-26 16:22 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 25 | `dpl_EYhMK95ZYpwjzv4zMe3VULzi2xgz` | [jlpt-icbkg5t6b-akkh.vercel.app](https://jlpt-icbkg5t6b-akkh.vercel.app) | 2026-11-26 16:22 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 26 | `dpl_2x4qQbXE3nbAT8fvG1dcN6r3SQRt` | [jlpt-b01z4nfua-akkh.vercel.app](https://jlpt-b01z4nfua-akkh.vercel.app) | 2026-11-26 13:17 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 27 | `dpl_Ck7vo5FLybNx8bU7zMnikyV3Mxf7` | [jlpt-5g72g31aa-akkh.vercel.app](https://jlpt-5g72g31aa-akkh.vercel.app) | 2026-11-26 13:17 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 28 | `dpl_EnJwiBdH18jaeYqe4fTcSLub58uy` | [jlpt-7dpdbvtsi-akkh.vercel.app](https://jlpt-7dpdbvtsi-akkh.vercel.app) | 2026-11-26 11:01 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 29 | `dpl_47wsbNPDe68mLhbjNLaiwYZVFM1d` | [jlpt-3kc8e1wv9-akkh.vercel.app](https://jlpt-3kc8e1wv9-akkh.vercel.app) | 2026-11-26 10:45 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 30 | `dpl_BEuxWsoz8TSeZhouNkXz3uQNEMJw` | [jlpt-93nzzq00s-akkh.vercel.app](https://jlpt-93nzzq00s-akkh.vercel.app) | 2026-11-26 10:11 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 31 | `dpl_BaY3wZRbB9tZkGftutq7fxKLiYKm` | [jlpt-2eytfvcyn-akkh.vercel.app](https://jlpt-2eytfvcyn-akkh.vercel.app) | 2026-11-26 10:10 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 32 | `dpl_CEyx93BZj7ZEc3ANYpBMKkQM953C` | [jlpt-5m6xailzc-akkh.vercel.app](https://jlpt-5m6xailzc-akkh.vercel.app) | 2026-11-26 09:52 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 33 | `dpl_2XoYdiX7DUv86dEicZkk9kXES6Xv` | [jlpt-981tiq9dg-akkh.vercel.app](https://jlpt-981tiq9dg-akkh.vercel.app) | 2026-11-26 09:32 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 34 | `dpl_BusPWoJDLHoy77Ru7Tx1DEcvkrZh` | [jlpt-86tkm2ji1-akkh.vercel.app](https://jlpt-86tkm2ji1-akkh.vercel.app) | 2026-11-25 15:55 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 35 | `dpl_8DL3vHzHLQTLmB4gEtbF2FKFAt5y` | [jlpt-qqxgxzppm-akkh.vercel.app](https://jlpt-qqxgxzppm-akkh.vercel.app) | 2026-11-25 15:55 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 36 | `dpl_CMN3BAB7aqVSHNYC7cEFZUGpeVps` | [jlpt-yecapksmc-akkh.vercel.app](https://jlpt-yecapksmc-akkh.vercel.app) | 2026-11-25 15:31 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 37 | `dpl_CCnjgbV7z5huHmgBt1vyScv14yVs` | [jlpt-lubwrtsxg-akkh.vercel.app](https://jlpt-lubwrtsxg-akkh.vercel.app) | 2026-11-25 15:28 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 38 | `dpl_6fN7UcsSHLY7hKmD6X9m5AHDXAGm` | [jlpt-juthv433n-akkh.vercel.app](https://jlpt-juthv433n-akkh.vercel.app) | 2026-11-25 15:24 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 39 | `dpl_HcuVutuwwEiY5EikE5mKpGKuw5Su` | [jlpt-4o99rgm2d-akkh.vercel.app](https://jlpt-4o99rgm2d-akkh.vercel.app) | 2026-11-25 15:19 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 40 | `dpl_DVSHjVA91beByAQ8ftVxKaVTZPGZ` | [jlpt-qk84nvbip-akkh.vercel.app](https://jlpt-qk84nvbip-akkh.vercel.app) | 2026-11-25 15:15 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 41 | `dpl_CPet3nuFdDpZdNCeDpzuvDMEherW` | [jlpt-qpx1i9wb0-akkh.vercel.app](https://jlpt-qpx1i9wb0-akkh.vercel.app) | 2026-11-25 09:53 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 42 | `dpl_H98y3f9P9gYpJheeih3f8WCcLrCj` | [jlpt-3igqx0ip6-akkh.vercel.app](https://jlpt-3igqx0ip6-akkh.vercel.app) | 2026-11-25 09:53 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 43 | `dpl_X61nyZJ8MW5mmoNLN9tFCY7iaFvu` | [jlpt-3dx8c67pa-akkh.vercel.app](https://jlpt-3dx8c67pa-akkh.vercel.app) | 2026-11-25 09:41 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 44 | `dpl_AnhBahUjyiaPfZZCQ94FAcYqF8wv` | [jlpt-l6b0bzmgl-akkh.vercel.app](https://jlpt-l6b0bzmgl-akkh.vercel.app) | 2026-11-25 09:41 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 45 | `dpl_CLUbNZyXWrfxc4NwdoCUuRHqC3WE` | [jlpt-3awh3me7r-akkh.vercel.app](https://jlpt-3awh3me7r-akkh.vercel.app) | 2026-11-25 09:32 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 46 | `dpl_9j2zymqcFd1Pxc36cAWV8AQmp2wY` | [jlpt-pp7ndv3eo-akkh.vercel.app](https://jlpt-pp7ndv3eo-akkh.vercel.app) | 2026-11-25 09:21 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 47 | `dpl_94sJNYSUxG5fqUq5WzpkYcrHE65L` | [jlpt-12z8qdk3e-akkh.vercel.app](https://jlpt-12z8qdk3e-akkh.vercel.app) | 2026-11-25 09:21 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 48 | `dpl_3eC5cqtAjnhdYai5i2npULmjVwB6` | [jlpt-oruw1edzd-akkh.vercel.app](https://jlpt-oruw1edzd-akkh.vercel.app) | 2026-11-25 09:21 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 49 | `dpl_HUeYmEvEJepnsU6An2aF4H7cVH1c` | [jlpt-5338s9cj2-akkh.vercel.app](https://jlpt-5338s9cj2-akkh.vercel.app) | 2026-11-20 16:17 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 50 | `dpl_EVLtUUzHpVCcNokBSW9Qv42ML43A` | [jlpt-86e2sb02q-akkh.vercel.app](https://jlpt-86e2sb02q-akkh.vercel.app) | 2026-11-20 13:49 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 51 | `dpl_4Lja9uRvN2xoYoG7nTHH51Y5wsfj` | [jlpt-odwcvkn60-akkh.vercel.app](https://jlpt-odwcvkn60-akkh.vercel.app) | 2026-11-20 13:46 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 52 | `dpl_5y2ueaMbj6cFdZLepjox5stkDcRu` | [jlpt-8nuhc4dct-akkh.vercel.app](https://jlpt-8nuhc4dct-akkh.vercel.app) | 2026-11-20 13:41 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 53 | `dpl_54ZNyi45jf18gVTZNC6KnsXwH6pk` | [jlpt-jcesgcu2o-akkh.vercel.app](https://jlpt-jcesgcu2o-akkh.vercel.app) | 2026-11-20 13:38 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 54 | `dpl_7EyHmVna8wRuYS4ZEDJGAPPk8i9C` | [jlpt-aw6k7psl3-akkh.vercel.app](https://jlpt-aw6k7psl3-akkh.vercel.app) | 2026-11-20 13:36 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 55 | `dpl_AaRRCjisyifvT276pADp4ri7JiQU` | [jlpt-pwm7vltqz-akkh.vercel.app](https://jlpt-pwm7vltqz-akkh.vercel.app) | 2026-11-20 13:26 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 56 | `dpl_BphZjpP11qCxyiqdgNSVAnuX82Gm` | [jlpt-ljleoat5o-akkh.vercel.app](https://jlpt-ljleoat5o-akkh.vercel.app) | 2026-11-20 13:20 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 57 | `dpl_BzggsH6GWxEKNfro6NpBcJrbP3Ea` | [jlpt-1eijt7kj0-akkh.vercel.app](https://jlpt-1eijt7kj0-akkh.vercel.app) | 2026-11-19 12:04 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |
| 58 | `dpl_43BCWvkyAU3mBQNwEC5gNuDvqTcu` | [jlpt-b1gb8o6py-akkh.vercel.app](https://jlpt-b1gb8o6py-akkh.vercel.app) | 2026-11-17 15:38 | Production | READY | Superseded; no current alias; outside protected rollback set | Not available |

## Initial storage baseline and measurement limits (historical)

| Metric | Value / evidence |
| --- | --- |
| Deployment Storage | Approximately 9.46 GB / 10 GB, reported by the owner; not independently returned by CLI |
| Functions Storage | Approximately 43.14 MB / 10 GB, reported by the owner |
| Fast Data Transfer | Approximately 356.44 MB / 100 GB, reported by the owner |
| Current billed usage query | `vercel billing usage --json --scope akkh` reported billing data unavailable for 2026-12-01 through 2026-12-14 |
| Storage recovered at initial inspection | None measured; no deletions had occurred yet |
| Per-deployment recovery | Not reliably available |

An unavailable billing response is **not zero usage**. Vercel's Hobby
Deployment Storage allowance is team-wide, so projects share it; only JLPT was
returned in this team's current project inventory.

Vercel records daily maximum storage per project. Deletion stops future
contribution but does not erase earlier daily maxima. Compare the same team,
metric, project filter and date range after refresh; a billing-period total
need not drop immediately. See
[Deployment Storage](https://vercel.com/docs/deployment-storage) and
[Optimize Deployment Storage](https://vercel.com/docs/deployment-storage/optimize).

## Retention: observed settings and recommendations, not changes

The live project API returned:

- General / pre-production expiration: 30 days.
- Production expiration: 30 days.
- Canceled expiration: 30 days.
- Errored expiration: 30 days.
- `deploymentsToKeep`: 10 (as reported by this project's API).

Current Vercel documentation separately describes Hobby exceptions protecting
the latest three deployments overall, the latest three READY production
deployments, and aliased / qualifying active-branch deployments. The API
configuration field and those plan-specific exceptions are not interchangeable.
Do not assume that the Hobby exception alone guarantees **three previous**
rollbacks in addition to current production.

Proposed policy for a later, separately approved settings change:

| Deployment category | Proposed retention | Required safeguard |
| --- | --- | --- |
| Production | 30 days | Preserve current production and at least three previous successful production releases |
| Preview | 7 days after review/task completion | Preserve aliases and active development; confirm the needed policy controls in the Hobby UI |
| Failed | 7 days | Retain any failure still needed for debugging |
| Canceled | 1 day, or 7 if the available control/debugging need requires it | Retain any cancellation still relevant to a task |

Keep the current settings unchanged until the owner approves a specific policy.
Any retention change must first address the four-production rollback requirement
and available Hobby controls; do not silently reduce the reported keep count.

References:
[Deployment Retention](https://vercel.com/docs/deployment-retention),
[Hobby retention update](https://vercel.com/changelog/hobby-projects-now-retain-fewer-deployments-to-free-up-storage),
[Vercel Hobby plan](https://vercel.com/docs/plans/hobby).

## Execution and verification after approval

1. Confirm the approved exact IDs, team and project against this allowlist.
2. Refresh current production and the complete alias inventory.
3. Confirm the three rollback deployments and protected preview still exist.
4. Exclude any newly protected ID even if it was approved earlier; report the skip.
5. Remove only approved, still-unprotected JLPT deployment IDs. Never pass a
   project name, wildcard or unrelated project to a destructive command.
6. Verify all four aliases, current production, and the rollback/preview URLs.
7. Re-read the deployment list and report successes, failures and skips by ID.
8. Compare storage using the same dashboard date range once metrics refresh.
9. Proceed to the requested documentation and audit phases without changing
   functionality, authentication, data, paid plans, workflows, or project settings.

No deletion command was executed during the initial proposal preparation.
Approval and final inventory reconciliation are recorded at the top of this file.

## Phase 1 project inspection: facts to carry into the documentation phase

- Frontend: React with Vite; the lockfile/build resolves Vite 8.3.0. The live
  Vercel project uses Node 24.x, while the existing GitHub workflow requests 22.
- Main UI and routing: `src/main.jsx`, `src/studyRoutes.js`,
  `src/Kanji.jsx`, `src/ReadingPractice.jsx`, `src/ListeningPractice.jsx`,
  `src/Practice.jsx`, and `src/MockExam.jsx`.
- N1: bundled, read-only native-text catalog via `src/N1App.jsx` and
  `src/n1StudyContent.js`; current local work includes furigana, translated
  PDF examples and reading-pair coverage. It is not a Firebase content path.
- N2/N3: editable serialized, revision-checked content at
  `jlpt/n2/content` and `jlpt/content`; `src/useCloudContent.js` handles
  listeners, cache and saves. Local N2 import/lesson code is populated, unlike
  the older README's initial-empty description. Live lesson counts were not
  exported or claimed.
- AWS: `src/AwsApp.jsx` and shared AWS modules provide lessons, exercises,
  service guide, diagrams, labs, practice and mocks. AWS completion, practice
  state and mock history include browser-local account-scoped storage. Existing
  AWS audit documents explicitly retain unverified content/question work.
- Auth/access: `src/StudyAccess.jsx`, `src/viewerTabAccess.js`,
  `src/studySession.js` and `src/useViewerPresence.js`. Firebase Auth
  supports editor Google sign-in and viewer username/password aliases;
  seven-day auth age and five device slots are enforced in the implementation.
  Tab restrictions are application permissions, not isolation of publicly
  hosted static assets or each subpart of a shared catalog.
- Backend: two Vercel entrypoints, `api/viewer-accounts.js` and
  `api/study-database.js`, delegate to `server/`. The database relay uses
  the caller's token and Firebase rules. Viewer Auth management uses Vercel
  OIDC workload identity federation configured in `server/firebaseAdmin.js`.
- Firebase runtime imports use Authentication and Realtime Database. No active
  Firestore or Firebase Storage SDK usage was found in the application.
  `dataconnect/` and `src/dataconnect-generated/` are a separate SQL
  scaffold with no runtime import found; actual provisioning/billing was not
  verified. Do not assume a Cloud SQL instance is free or provisioned merely
  from its configuration file.
- Live RTDB rules were read without user data. Both live defaults deny reads
  and writes. The live rules include presence, but do **not** contain the local
  N1 tab-policy keys. Local `database.rules.json` is already modified by
  pre-existing work; no rules were deployed in this task.
- The read-only rule review notes editor-only serialized payloads have no
  explicit size limit, and some session/profile strings have no length limit.
  These are follow-up validation/quota concerns, not authorization to change
  rules. The available rules-auditor skill targets Firestore/Storage, so its
  Firestore-specific score does not establish RTDB security.
- Migrations in `migrations/` generally support dry-run / `--apply`,
  conditional ETags and local ignored backups. Some apply paths can replace
  whole content records or write database rules. Do not run them as deployment
  prerequisites without understanding and approving the specific operation.
- Actual production Firebase usage, plan, provider/domain configuration, IAM
  bindings and backup restoration were not comprehensively exercised. Never
  claim remote Firebase administration is fully verified from source alone.
- GitHub connection is readable and reports repository admin/push permission,
  but no remote mutation was attempted. Main is currently unprotected. The
  existing remote/local `.github/workflows/deploy.yml` builds and deploys
  **GitHub Pages**, not Vercel/Firebase, and does not run `npm test`.
  Vercel Git deployment is a separate verified integration on main.
- GitHub Pages cannot supply the application's Vercel serverless endpoints.
  A static build there is not proof that viewer administration and the
  same-origin database relay work there.
- The cloud-baseline branch exists, with no open PR returned. Existing
  `docs/CLOUD_HANDOFF.md` contains historical branch instructions that need
  reconciliation. Uncommitted PC work is not available through GitHub merely
  because the connector is installed.

## Local storage and cost observations: recommendations only

The inspected local build is approximately 318.5 MB, including about 297.0 MB
of public assets. The source tree is approximately 26.6 MB. These are filesystem
sizes, not billed deployment storage.

- Full listening recordings are approximately 36.6, 20.5 and 19.4 MB, alongside
  split tracks. Both full and per-question playback exist, so do not call the
  full recordings unused or remove them.
- The main JavaScript output is about 8.78 MB uncompressed; AWS about 4.87 MB;
  N1 about 3.17 MB; kanji stroke data about 1.86 MB. These merit a later
  measured loading/bundle review, especially for mobile users.
- `.vercelignore` already excludes local source archives, docs, node_modules,
  dist, temporary OCR directories and migration backups from CLI source
  uploads. The public assets are still copied into build output.
- Owner changes to the existing N2/N3 Firebase catalogs can be published through
  the site's editor without rebuilding Vercel. Bundled N1/AWS content changes
  currently require a code build/deployment. This is an architectural
  distinction, not an instruction to migrate content in this task.
- HTTPS fallback polls catalog/practice paths every 60 seconds and other
  subscribed paths every 15 seconds. Presence publishes every 20 seconds.
  Further Firebase request/bandwidth recommendations need measured usage;
  no listeners or caching behavior were changed.

## Preservation and local verification

The starting working tree already had 433 changed/untracked paths:
38 tracked modifications and 395 untracked files. This includes README,
Firebase rules, Vercel config, authentication/presence, AWS, N1 study content,
scripts, source manifests and public N1 scans. They predate this task.

An in-session SHA-256 aggregate was recorded and rechecked for 1,577
tracked/untracked files outside the nine authorized documentation paths.
The aggregate matched exactly. Local HEAD and branch were unchanged; all 433
pre-existing changed/untracked paths remained. The only newly changed Git path
from this task was `docs/DEPLOYMENT.md`. All 21 referenced local paths checked
exist, and the proposal passed a credential-pattern scan and manual review.

Read-only / non-deploying verification during inspection:

- `npm test`: 225 tests passed, zero failed.
- `npm run typecheck`: passed.
- `npm run build`: passed; existing large-chunk warnings remain. The ignored
  `dist/` output was regenerated; no deployment was triggered.
- All four current aliases and three prior production URLs returned HTTP 200.
- Current GitHub main and local HEAD match the production metadata commit.
- No deployment deletion, retention update, domain update, Firebase write,
  new credential, workflow, commit, push, merge or paid-plan activation occurred.

## Final local validation and publication boundary

On 2026-12-15 the existing suite passed 225 tests, typecheck passed, and the Vite
build produced 318,475,401 bytes of local output. Existing large-chunk warnings
remain. The first sandbox runs were blocked by subprocess EPERM; validation was
rerun with subprocess access. Documentation sensitivity and preservation checks
are summarized in [the change record](CHANGELOG.md).

The historical hash result above belongs to the earlier inspection. This
continuation recorded a fresh baseline of 1,576 files outside the nine allowed
documentation paths; it cannot reconstruct the previous session's original hash.
No application, data, rules, Auth setting, workflow or retention change was made.
Commit, push, merge, production deployment and rule deployment remain unapproved.

