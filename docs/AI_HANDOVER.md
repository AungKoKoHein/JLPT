# AI maintenance handover

Start here for the current local project state, verified 2026-12-15.

Publication update: the owner subsequently authorized publishing the current
local fixes through main and Vercel Git integration. See
[the release authorization](RELEASE-2026-12-15.md). The earlier publication hold
below is historical for that release; it still does not authorize Firebase,
retention, account or IAM changes. Verify the actual remote deployment before
assuming publication succeeded.

## Instructions for the next agent

Preserve the existing working tree. The owner has not authorized commit, push,
merge, production deployment, retention changes, Firebase writes, rule deployment,
Auth changes or IAM changes. The earlier authorization covered exactly the 58
deployment IDs in [DEPLOYMENT.md](DEPLOYMENT.md); all are now absent. Do not retry
deletion or choose additional deployments. All five designated protected
deployments remain READY and all four active aliases return HTTP 200.

Read these documents before working:

1. [Deployment report and runbook](DEPLOYMENT.md)
2. [Architecture](ARCHITECTURE.md) and [database](DATABASE.md)
3. [Remote readiness](REMOTE_MAINTENANCE.md)
4. [Cost audit](COST_OPTIMIZATION.md) and [change record](CHANGELOG.md)
5. Existing task-specific AWS/N1 reports and practice-explanation instructions
   when continuing those features; they retain content-review limitations.

Local branch is `main`; HEAD and remote main were
`a7341138a5a11795fd0c16bce64d9b6a945f9782` at verification. The working tree contains
substantial uncommitted AWS, N1, presence, routing and permission work. Live
production came from a dirty CLI tree at that commit. Neither the commit nor a
GitHub connection captures all PC-local work. Never reset, clean, stash, reseed,
re-import or regenerate datasets to make the tree look clean.

The older cloud-baseline branch remains at
`8896dfb1911cf351886291e98c007966d96ed1d0`. It is a historical task baseline, not the
current full local app. [CLOUD_HANDOFF.md](CLOUD_HANDOFF.md) retains the older
batch instructions as history. Those instructions do not authorize a new push
or override this owner's current publication restriction.

## Validation and known limits

Run `npm test`, `npm run typecheck`, `npm run build`; latest suite: 225 passed.
The build retains large-chunk warnings. Browser scripts may assume Windows
Chrome; use a compatible environment and report any unrun check honestly.
Local Vite is not a full production API environment. HTTP 200 on deployment
HTML does not verify account maintenance, all routes or authenticated editing.

The deployed Firebase tab-key validator differs from local rules at one path.
Resolve the intended rule change before a separately approved application
release. Do not deploy rules to make a documentation check pass.

Local verification artifacts under ignored `artifacts/` include API metadata,
hash baselines and logs. They must not be copied to a public repository. Only
sanitized findings belong in documentation. Existing bundled public Firebase
web configuration is not a server credential; avoid duplicating it in docs.

## Preparing a later synchronization

Inspect `git status --short` and review each intended file with `git diff` (new
files need separate review). Review secrets and personal data, including entire
new JSON manifests and public scans, before selecting files. Do not use `git add .`
on this tree. Obtain owner approval of the explicit file list and final report.
Even a documentation-only main push can trigger production builds. Agree on a
branch and deployment implications before performing any synchronization.

Remote documentation is not current until an explicitly approved synchronization
actually succeeds. No scheduled task, automatic maintenance or monitoring was
created by this audit.
