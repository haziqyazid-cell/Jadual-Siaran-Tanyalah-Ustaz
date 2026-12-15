# Security Specification & Payload-First Audit — Arkib Siaran (Tanyalah Ustaz Hub)

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `Episode` and `Client` document belongs strictly to `ownerId == request.auth.uid`. Users can never read, list, create, update, or delete another user's records.
2. **PII Isolation**: `/users/{userId}` stores the user's email and display name and is strictly readable/writable only when `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Timestamps**: `ownerId` and `createdAt` can never be modified after document creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
4. **Strict Payload Boundaries**: Every string has bounded `.size()`, bounded arrays (`<= 10`), numeric slot invariants (`totalSlots >= 1 && usedSlots >= 0 && usedSlots <= totalSlots`), and `keys().hasAll(...) && keys().hasOnly(...)` on create + `affectedKeys().hasOnly(...)` on update.
5. **Path Hardening**: All document IDs (`userId`, `episodeId`, `clientId`) must pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated List**: `list /episodes` with `request.auth == null` -> DENIED.
2. **Cross-Tenant Read**: `get /episodes/ep_1` where `resource.data.ownerId != request.auth.uid` -> DENIED.
3. **Cross-Tenant List Scraping**: `list /episodes` without `where('ownerId', '==', uid)` -> DENIED.
4. **Identity Spoofing on Create**: `create /episodes/ep_new` with `ownerId: "other_uid"` -> DENIED.
5. **Shadow Field Injection**: `create /episodes/ep_new` including extra `isAdmin: true` field -> DENIED by `keys().hasOnly(...)`.
6. **Unverified Email Write**: `create /clients/c_1` with `email_verified: false` -> DENIED.
7. **Timestamp Forgery**: `create /episodes/ep_new` with backdated `createdAt` (`!= request.time`) -> DENIED.
8. **Immutable Field Mutation**: `update /episodes/ep_1` attempting to alter `ownerId` or `createdAt` -> DENIED.
9. **Resource Exhaustion (1MB String)**: `create /episodes/ep_new` with `title` > 220 chars or `synopsis` > 4000 chars -> DENIED.
10. **ID Poisoning**: `create /episodes/bad$id!!` failing `^[a-zA-Z0-9_\-]+$` -> DENIED.
11. **Slot Quota Invariant Violation**: `create /clients/c_1` with `usedSlots: 100, totalSlots: 10` -> DENIED.
12. **PII Leak**: `get /users/other_uid` by authenticated user who is not `other_uid` -> DENIED.
