# Project architecture

Verified against the local working tree on 2026-12-15. Local, remote Git and live
deployment contents are separate states; see [deployment](DEPLOYMENT.md).

The app is React with Vite and URL-based study routes. `src/main.jsx` hosts the
main UI; `src/studyRoutes.js` interprets levels and tabs. `vercel.json` rewrites
study routes to the entry HTML. Vite emits `dist/`; build scripts validate saved
data without calling a translation service or generating new study content.

| Area | Main files | Persistence |
| --- | --- | --- |
| N2/N3 editable catalog | `src/useCloudContent.js`, `src/cloudContent.js` | Revisioned Firebase Realtime Database records; browser cache |
| N3 Practice | `src/Practice.jsx` | Restricted Firebase question bank; see implementation for answer state |
| N1 vocabulary and kanji | `src/N1App.jsx`, `src/n1StudyContent.js`, bundled JSON | Saved source manifests and compiled frontend data |
| AWS lessons and practice | `src/AwsApp.jsx`, shared `src/aws*.js` modules | Bundled teaching data; account-scoped browser progress/history |
| Sign-in and tab permissions | `src/StudyAccess.jsx`, `src/viewerTabAccess.js`, `src/studySession.js` | Firebase Auth, membership and session records |
| Presence | `src/useViewerPresence.js`, `src/viewerPresence.js` | Per-tab database heartbeats; recent-state display |
| HTTPS database fallback | `src/studyDatabase.js`, `src/databaseRest.js` | Same-origin relay using the caller's Firebase token |
| Viewer maintenance | `api/viewer-accounts.js`, `server/viewerAccounts.js` | Firebase Auth and associated database records |

```mermaid
flowchart LR
  Browser[React browser app] --> Static[Vercel static pages and public media]
  Browser --> Auth[Firebase Authentication]
  Browser --> Rules[Realtime Database rules]
  Browser --> Relay[Vercel study database relay]
  Relay --> Rules
  Browser --> Manager[Vercel viewer account endpoint]
  Manager --> Auth
  Manager --> Rules
```

The relay forwards only allowed paths to the configured database, passes the
caller's token, and keeps Firebase rules authoritative. Viewer account maintenance
uses production OIDC federation for restricted Auth operations; its database
operations still use the caller's permissions. Preview deployments do not inherit
the production federation privilege.

Public media and bundled N1/AWS content can be retrieved independently of the
sign-in UI. Selected-tab permissions restrict application navigation; they do not
partition all catalog data or make static files confidential. See the existing
[bounded security assessment](security-assessment-2026-12-03.json) for known gaps;
it is historical evidence, not a current security certification.

GitHub Actions deploys a static GitHub Pages artifact. That host cannot run the
same-origin Vercel serverless endpoints. Local Vite alone also cannot verify those
production endpoints. Firebase Data Connect configuration and generated files
exist, but their presence is not evidence that the study app uses a live Data
Connect backend; the reviewed catalog path uses Realtime Database.

The older README contains historical initial-empty N2 and Firebase-only content
descriptions. N1/AWS bundled content and current N2 implementation must be assessed
from the current modules and database independently. No live catalog was exported
or counted during this task.
