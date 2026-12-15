# Maintenance change record

## 2026-12-15 — cleanup reconciliation and documentation completion

Reconciled the exact 58 approved Vercel deployment IDs: all are absent from the
complete current inventory. Exactly five protected deployments remain READY.
All four active aliases and all five protected deployment URLs returned HTTP 200.
No DELETE requests were repeated in this continuation; earlier individual DELETE
receipts were not recovered. The original allowlist and protected set are retained
in [DEPLOYMENT.md](DEPLOYMENT.md).

Completed architecture, database, deployment, cost audit, AI handover and remote
readiness documentation. Reconciled the historical cloud handoff with the current
publication restriction and added a documentation index to the README.

Read-only Firebase verification found one local/production rule difference in the
tab-key validator. The database is active, primary production domain authorized,
password sign-in enabled and production federation provider active. Billing is
not enabled. No data, rules, authentication or IAM settings changed.

Cost audit measured 23 duplicate-image pairs (3,871,559 duplicate bytes), a
296,994,706-byte public tree and 318,475,401-byte local build. No assets removed.
Remaining Vercel billable storage was unavailable from the inspected responses;
no financial saving is claimed.

Validation: 225 tests passed; typecheck and local production build passed. Existing
large-chunk warnings remain. Initial sandbox subprocess failures were rerun with
subprocess access. The build regenerated only ignored output.

Preservation: a fresh SHA-256 baseline covers 1,576 existing tracked/untracked files
outside the nine allowed documentation paths. Final comparison matched all 1,576
files with no changed or missing files; the earlier session's historical aggregate
is not reconstructed. Local HEAD remains unchanged.

Public-repository review covers the nine documentation paths, including credential
patterns, private account identifiers, personal data and accidental raw API
metadata. The credential/personal-data pattern scan returned zero findings and
all relative documentation links resolved. Manual review retained only public
deployment/repository identifiers and necessary logical
schema paths are retained. Raw remote responses and logs remain ignored under
`artifacts/`. This bounded review does not certify existing source files, public
media rights or the entire Git history for publication.

No commit, push, merge, workflow trigger, new deployment, retention change, paid
plan activation, user creation, data export, data mutation or account mutation
was performed. Final synchronization remains subject to owner approval.
