# Database and authentication maintenance

Verified 2026-12-15. The existing Firebase project is identified in
`.firebaserc` and `src/firebase.js`; do not create a replacement project.
The primary study database is Firebase Realtime Database, not Firestore.

| Logical path | Purpose | Access boundary in local rules |
| --- | --- | --- |
| `jlpt/content` | N3 catalog | Approved reader; editor writes |
| `jlpt/n2/content` | N2 catalog | Approved reader; editor writes |
| `n3Practice/sets` | N3 question bank | Approved reader; manager/editor writes |
| `editors/<uid>`, `practiceAdmins/<uid>` | Privileged membership | Client cannot grant its own privilege |
| `practiceUsers/<uid>` | Viewer profile and tab policy | Own/manager reads; manager writes |
| `practiceSessions/<uid>` | Device-session slots | Rules enforce ownership and session requirements |
| `practicePresence/<uid>/<tab>` | Recent per-tab presence | Separate from permanent account records |
| `mockExamRecords/<uid>` | Personal exam records | Protected by account-specific rules |

These are schema placeholders, not actual user IDs. No usernames, emails,
personal exam records or session contents are included in this documentation.

`src/cloudContent.js` stores schema version 1, incrementing revision, a serialized
JSON payload, updater and timestamp. Serialization preserves IDs containing
characters that cannot be Realtime Database keys, along with empty arrays.
`src/useCloudContent.js` loads, caches and saves normalized content. Revision
conflicts must be resolved by refreshing and reconciling the intended edits;
never replace live data blindly with a bundled migration fixture.

Firebase Auth backs viewer username/password accounts and Google editor sign-in.
The seven-day sign-in boundary and device-session controls are implemented in
the app and local database rules. Actual production rules must be inspected
separately. Browser caches are not authoritative backups. AWS progress includes
browser-local account-scoped records and is not automatically portable to another
device or recovered by a database restore.

## Verified remote state and rule drift

Read-only authenticated checks returned HTTP 200 for project metadata, database
instance listing, rules, Auth configuration, the production identity provider,
restricted Auth role and billing status. The database is ACTIVE. Password sign-in
is enabled and the primary production domain is authorized. The federation
provider is ACTIVE and enabled, with a production environment condition. Its
custom role lists only Auth user read, update and delete permissions. Billing is
not enabled. These observations do not prove all effective IAM bindings or a
successful signed-in account operation.

Canonical comparison, ignoring object key ordering, found one differing rule:
`/rules/practiceUsers/$uid/tabAccess/tabs/$tab/.validate`.
The local tab validator and production validator are not identical. No rules
were deployed. Before a later application release, compare the intended tab keys
with the live validator and review the exact rule change with the owner. Never
assume a Vercel deployment publishes `database.rules.json`.

## Safe maintenance procedure

1. Confirm project and account using existing authorized credentials. Keep
   credentials and service account details out of public handovers.
2. Read only the smallest required path; do not export user tables to document
   infrastructure. Keep any explicitly approved backup outside Git and verify
   its restoration plan before a migration.
3. Use normal editor transactions for catalog changes. On a conflict, preserve
   the edit, reload current data, and reconcile revisions.
4. Account editing/deletion is a separate user action through the protected
   manager UI. Never use it as a maintenance readiness test. A failed partial
   deletion requires following the endpoint's retry message.
5. Any rule deployment, identity change, data migration, deletion or restore
   requires a concrete reviewed change and explicit authorization. The existing
   setup script can create resources and change IAM; do not run it as a check.

See [existing Firebase setup](../FIREBASE_SETUP.md) for historical setup steps,
and [remote readiness](REMOTE_MAINTENANCE.md) for the limits of cloud access.
