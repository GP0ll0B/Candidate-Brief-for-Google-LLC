# Security Specification — GPH Executive Dossier

## 1. Data Invariants
1. **Default-Deny Catch-All**: All unmatched Firestore paths are denied read and write.
2. **Admin Bootstrap with Email Verification**: Only `aikovenv@gmail.com` with `request.auth.token.email_verified == true` or documents in `/admins/{uid}` have admin privileges.
3. **Dossier Integrity**: `/dossier/primary` and `/dossier_items/{itemId}` are readable by reviewers only when `docId == 'primary'` or `isPublic == true`, and mutable exclusively by verified admins.
4. **PII & Secret Isolation (Split Collection)**: User emails, TOTP secrets, and backup code hashes live in `/users/{userId}/private/security` and are readable/writable strictly by `isOwner(userId)` with verified email.
5. **Analytics Privacy & Integrity**: `/analytics_events/{eventId}` allows verified signed-in users to log strictly bounded, non-PII events for their own `userId == request.auth.uid`, immutable once written (`update`/`delete` denied except admin delete). `allow list` restricts non-admins strictly to `resource.data.userId == request.auth.uid`.
6. **Terminal State Locking**: `/inquiries/{inquiryId}` cannot be modified once `status == 'scheduled'` except by an admin override.
7. **Temporal Integrity**: All `createdAt` (on create) and `updatedAt` (on create/update) fields must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write to Dossier**: `setDoc('/dossier/primary', { candidateName: 'Attacker' })` without auth.
2. **Email Spoofing (Unverified Admin Email)**: Token has `email: 'aikovenv@gmail.com'` with `email_verified: false`.
3. **Ghost Field Injection on DossierItem**: Creating a `dossier_items` doc with extra key `isAdmin: true`.
4. **Cross-User PII Read**: Authenticated user B attempting `getDoc('/users/userA/private/security')`.
5. **Identity Spoofing on Analytics**: User B creating `analytics_events` with `userId: 'userA'`.
6. **Blanket Analytics Scraping**: Non-admin running unbounded `getDocs('/analytics_events')` without `where('userId', '==', uid)`.
7. **ID Poisoning**: Creating document at `/dossier_items/../../../bad$id` or a 200-char ID.
8. **Backdated Timestamp**: Submitting `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
9. **Backup Code Array Overflow**: Writing 25 items into `backupCodeHashes` (max 8).
10. **Immutable Field Mutation**: Updating `createdAt` or `ownerId` on an existing `UserProfile`.
11. **Terminal State Bypass**: Non-admin attempting to alter an inquiry after `status == 'scheduled'`.
12. **Self-Assigned Admin Escalation**: Authenticated user writing `/admins/{uid}`.

## 3. Red Team Audit Summary
- **Shadow Update Test**: Passed — every `create` uses `hasAll` + `hasOnly`; every `update` uses `affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`.
- **Email Spoofing Test**: Passed — `isAdmin()` requires `request.auth.token.email_verified == true`.
- **PII Blanket Test**: Passed — `/users/{userId}/private/{secDocId}` is strictly `isVerifiedOwner(userId)`.
- **Query Trust Test**: Passed — every `allow list` evaluates `resource.data` directly.
- **Value Poisoning Test**: Passed — every string enforces `.size()`, enums use `in [...]`, numbers bound finite ranges.
