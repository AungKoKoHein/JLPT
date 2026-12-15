# Remote maintenance readiness

Verified 2026-12-15. Readiness is partial: read access is demonstrated locally,
but the complete current PC working tree is not in GitHub and cloud credentials
must be checked in the actual future execution environment.

| Capability | Observed evidence | Limit / next requirement |
| --- | --- | --- |
| GitHub repository | Connector reads public repository; reports admin/push permissions | No write attempted; owner approval still required |
| Remote branches | Main and historical cloud-baseline branch read successfully | Uncommitted local work is unavailable remotely |
| Vercel connector | Team-scoped reads returned 403 | Team authorization required in that connection |
| Existing PC Vercel CLI | Correct account; exact team/project/aliases and complete deployment inventory read | CLI credentials are environment-specific |
| Deployment availability | Four aliases and five protected URLs returned 200 | No authenticated browser walkthrough or rollback exercise |
| Firebase administrator reads | Existing CLI login read project, database, rules and Auth config | No users/data exported and no administrative mutation tested |
| Production workload federation | Provider ACTIVE/enabled; production condition; restricted Auth role present | Effective bindings and live token exchange not fully exercised |
| Firebase rules | One tab-validator difference from local rules | Review compatibility before a future release |
| Hosting workflow | Local workflow builds/deploys GitHub Pages; Vercel Git integration configured | Main push may trigger two hosts; do not push during this task |
| Scheduling | No new task registered | No automatic maintenance claimed |

The Firebase login was used only in memory. No credential, token, service-account
key or sign-in session was added to documentation. A working local administrator
login does not prove a remote runner can administer Firebase. GitHub permissions
also do not grant Firebase or Vercel access.

## Readiness checks for a future cloud session

1. Read [AI_HANDOVER.md](AI_HANDOVER.md), confirm branch/commit, and ensure the
   intended work was actually synchronized after explicit owner approval.
2. Verify available connectors in that session with read-only requests against
   the intended scope. Complete Vercel team authorization if needed. Never copy
   the PC's refresh token into a repository or cloud prompt.
3. Use existing approved identity integration or interactive administrator access
   for Firebase. Restrict checks to metadata/rules needed for the task. Do not
   create keys, change providers or run setup scripts as a connectivity test.
4. Verify Node and lockfile installation, then tests/typecheck/build. If the cloud
   environment lacks a browser or API runtime, report the resulting limitations.
5. Before a write, present the concrete change, environment and effects for owner
   approval. Deployment, data, rules and IAM are separate authorization surfaces.

For incidents, inspect the failing environment first: static page delivery,
Firebase sign-in/rules, HTTPS relay, and production account maintenance use
different permissions. Check appropriate logs without copying bearer tokens or
personal records. A preview's inability to use production-only Auth federation
does not by itself prove production is broken.
