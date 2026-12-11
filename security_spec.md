# Security Specification — BAYONDY HUB Firestore Rules

## 1. Data Invariants

1. **Default-Deny Catch-All**: Every document path not explicitly matched is denied (`allow read, write: if false;`).
2. **Path Variable Hardening**: All single-document operations (`get`, `create`, `update`, `delete`) validate document IDs via `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, max 128 chars).
3. **Public Publication Gate**: Unauthenticated clients may only read `resources`, `projects`, and `categories` documents where `resource.data.published == true`. Drafts (`published == false`) are strictly invisible to non-admins.
4. **Admin Identity Integrity**: Admin access requires BOTH `request.auth != null` AND either:
   - existence of `/admins/{request.auth.uid}`, OR
   - verified bootstrapped admin email (`request.auth.token.email == 'bayondyedouard@gmail.com' && request.auth.token.email_verified == true`).
5. **Privilege Escalation Prevention**: Clients can never list, create, update, or delete `/admins/{uid}`. A user can only `get` their own `/admins/{uid}` marker.
6. **Strict Schema & Bounds**: Every write validates field keys (`hasAll` / `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), types, string `.size()` limits, bounded arrays (`.size() <= MAX`), and enum values matching `firebase-blueprint.json`.
7. **Temporal & Immutable Integrity**: `createdAt` and `updatedAt` are strictly validated against `request.time` on creation/update, and `createdAt` is immutable on update.
8. **Controlled Visitor Suggestions**: Public users may only `create` in `/suggestions/{suggestionId}` with `status == 'Pending'`, bounded strings, and `createdAt == request.time`. Only admins may `get`, `list`, `update`, or `delete` suggestions.
9. **Audit Trail Integrity**: `/adminLogs/{logId}` is append-only for admins (`createdAt == request.time`) and cannot be read, listed, updated, or deleted from clients.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)

1. **Unauthenticated Draft Read**: Anonymous `get` on `/resources/draft-1` where `published == false`.
2. **Unauthenticated Draft List**: Anonymous `list` on `/projects` without `where("published", "==", true)`.
3. **Unauthenticated Admin Write**: Anonymous `create` on `/resources/r1` with `published: true`.
4. **Non-Admin Signed-In Write**: Signed-in non-admin user attempts `update` on `/projects/p1`.
5. **Email Spoofing Attack**: Signed-in user with `email: 'bayondyedouard@gmail.com'` and `email_verified: false` attempts `create` on `/categories/cat_hack`.
6. **Self-Admin Escalation**: Signed-in user attempts `setDoc` on `/admins/{theirUid}` to grant themselves admin role.
7. **Shadow / Ghost Field Injection**: Admin attempts `create` on `/resources/r2` with an unknown ghost field `isVerified: true`.
8. **ID Poisoning**: Admin attempts `create` on `/resources/invalid..id/..` or a 200-char ID.
9. **Denial-of-Wallet Oversized String**: Visitor submits `/suggestions/s1` with `description` of 5,000 chars (> 2,000 max).
10. **Suggestion Status Shortcutting**: Visitor submits `/suggestions/s2` with `status: 'Approved'` instead of `'Pending'`.
11. **Timestamp Forgery**: Visitor submits `/suggestions/s3` with a backdated client `createdAt` (`!= request.time`), or admin alters `createdAt` on update.
12. **PII / Suggestion Scraping**: Anonymous or non-admin user attempts `list` on `/suggestions` or `get` on `/adminLogs/log1`.
