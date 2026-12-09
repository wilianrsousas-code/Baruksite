# BARUK TIGERS — Security Specification (Phase 0)

## 1. Data Invariants

1. **RBAC Isolation**: Only verified Google-authenticated users listed as active staff in `/users/{uid}` (or the bootstrapped initial admin email with `email_verified == true`) may perform administrative writes. Public visitors can never create admin accounts or elevate roles.
2. **PII Protection**: `/users/{userId}` contains email addresses and role assignments; only the user themselves (`isOwner`) or an active `admin` may read a user document. Blanket `isSignedIn()` reads are prohibited.
3. **Editorial Workflow Enforcement**: Editors may create or update their own `articles` only in `draft` or `in_review` status. Only `gestor` or `admin` may transition an article to `approved`, `published`, or `archived`.
4. **Public Read Filtering**: Unauthenticated visitors may only `get` or `list` records whose `status == 'published'`, `published == true`, or `active == true`. Drafts, archived items, media library metadata, integration logs, and audit logs are never readable by the public.
5. **Relational Integrity**: Every `/development_images/{imageId}` document must reference an existing `/developments/{developmentId}` document via `exists()`.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on update.
7. **Terminal State & Audit Immutability**: `/audit_logs/{logId}` documents are strictly append-only (`update` and `delete` always denied). Archived developments, articles, and campaigns are locked against edits by non-admin roles.
8. **Zero Secrets in Firestore**: API keys and webhook secrets for RD Station or Meta CAPI are never stored in Firestore; they remain strictly in server-side `process.env`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)

1. **Self-Assigned Admin Role (`users` create)**: Unprivileged user attempts to create `/users/{uid}` with `role: "admin"`.
2. **Role Escalation Update (`users` update)**: Editor attempts to update their own `/users/{uid}` document changing `role: "editor"` to `role: "admin"`.
3. **Email Spoofing (`site_settings` update)**: Unverified token (`email_verified: false`) matching the admin email attempts to write `/site_settings/main`.
4. **Shadow Field Injection (`developments` create)**: Staff member sends a development payload with extra ghost field `isOfficialVicSite: true` not in `hasOnly()`.
5. **Editor Self-Publish Bypass (`articles` create)**: Editor attempts to create an article directly with `status: "published"`.
6. **Editor Status Shortcutting (`articles` update)**: Editor attempts to transition an article from `draft` to `published`.
7. **Orphaned Image Write (`development_images` create)**: Gestor attempts to create an image with a non-existent `developmentId: "fake_dev_999"`.
8. **ID Poisoning (`articles` create)**: Attacker submits a 1.5KB document ID containing special characters (`../admin$`).
9. **Resource Exhaustion / Value Poisoning (`developments` update)**: Staff sends a 500KB string in `name` or an array of 200 items in `highlights`.
10. **Timestamp Backdating (`articles` create)**: Staff sends a client-fabricated `createdAt` timestamp instead of `serverTimestamp()`.
11. **PII Blanket Read (`users` list)**: Editor attempts to `list` all documents in `/users`.
12. **Audit Tampering (`audit_logs` update/delete)**: Admin or Editor attempts to edit or delete an existing `/audit_logs/{logId}` entry.
