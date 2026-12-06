# Security Specification & Payload TDD

## 1. Data Invariants
1. **Volunteer Registration (`/volunteers/{volunteerId}`)**:
   - Must match `volunteerId == documentId` and strictly obey key allowlist (`hasAll` + `hasOnly`).
   - `selectedFocusAreas` must be a non-empty list capped at `<= 19` items, with element `[0]` verified as string.
   - `availability` must belong to the 4 valid deployment enums.
   - `createdAt` and `updatedAt` must equal `request.time`.
   - `read`, `list`, `update`, and `delete` are restricted strictly to `isAdmin()` so volunteer emails and phone numbers cannot be scraped.

2. **Membership Subscription (`/memberships/{memberId}` + `/public_members/{memberId}`)**:
   - Must be written atomically (`existsAfter` pair check across `/memberships/{memberId}` and `/public_members/{memberId}`).
   - `membershipFeeBDT >= 250 && membershipFeeBDT <= 1000000`.
   - `bloodGroup` must be one of the 8 standard blood groups.
   - Private PII (`email`, `phone`, `occupation`, `bloodGroup`, `paymentMethod`) resides exclusively in `/memberships/{memberId}` (`read, list, update, delete: if isAdmin()`).
   - Public QR verification reads ONLY `/public_members/{memberId}` via single-doc `allow get` (`allow list: if isAdmin()`).

3. **Donation Receive Information (`/donations/{donationId}` + `/public_donors/{donationId}`)**:
   - Must be written atomically (`existsAfter` pair check across `/donations/{donationId}` and `/public_donors/{donationId}`).
   - `amountBDT > 0 && amountBDT <= 100000000`.
   - `isAnonymous == true` enforces `displayName == "Anonymous Humanitarian"` in `/public_donors/{donationId}` so anonymous donor names and contact details are never exposed.
   - Private donor PII (`donorEmail`, `donorPhone`, `paymentMethod`) resides exclusively in `/donations/{donationId}` (`read, list, update, delete: if isAdmin()`).

4. **Admins (`/admins/{uid}`) & Test Probe (`/test/connection`)**:
   - `isAdmin()` checks `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified bootstrap admin `talukdergoe@gmail.com` (`email_verified == true`).
   - Unverified email spoofing attempts fail because `email_verified == true` is explicitly enforced.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Ghost Field on Volunteer Create**: Including `"isVerifiedAdmin": true` -> rejected by `keys().hasOnly(...)`.
2. **Ghost Field on Donation Create**: Including `"extraRole": "super"` -> rejected by `keys().hasOnly(...)`.
3. **Spoofed Timestamp on Create**: Setting `createdAt` to client date instead of `request.time` -> rejected by `createdAt == request.time`.
4. **Negative / Zero Donation Amount**: `amountBDT: 0` or `-500` -> rejected by `amountBDT > 0`.
5. **Underpriced Membership Fee**: `membershipFeeBDT: 10` -> rejected by `membershipFeeBDT >= 250`.
6. **Oversized Focus Areas Array**: `selectedFocusAreas` with 25 items -> rejected by `.size() <= 19`.
7. **ID Poisoning Path**: Document ID `../../etc/passwd` or 200-char ID -> rejected by `isValidId()` regex `^[a-zA-Z0-9_\-]+$`.
8. **PII Read Attempt on `/volunteers` by Non-Admin**: Signed-in non-admin user calls `getDoc(doc(db, 'volunteers', id))` -> rejected by `isAdmin()`.
9. **Unauthenticated List Scrape on `/donations`**: Public visitor calls `getDocs(collection(db, 'donations'))` -> rejected by `isAdmin()`.
10. **Email Spoofing Without Verification**: Auth token with `email == 'talukdergoe@gmail.com'` and `email_verified: false` -> rejected by `email_verified == true`.
11. **Split-Collection Atomicity Bypass**: Creating `/memberships/{id}` without atomic `/public_members/{id}` in the same batch -> rejected by `existsAfter(...)`.
12. **Terminal Status Tampering / Update by Non-Admin**: Non-admin attempting `updateDoc` on a donation/membership status -> rejected by `isAdmin()`.
