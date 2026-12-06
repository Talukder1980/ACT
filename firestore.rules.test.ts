/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Reference specification for @firebase/rules-unit-testing verification.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Reject ghost field on volunteer creation',
    collection: 'volunteers',
    operation: 'create',
    payload: { volunteerId: 'ACT-VOL-BAD-1', isVerifiedAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Reject ghost field on donation creation',
    collection: 'donations',
    operation: 'create',
    payload: { donationId: 'don-bad-2', extraRole: 'super' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Reject client-spoofed createdAt timestamp',
    collection: 'volunteers',
    operation: 'create',
    payload: { volunteerId: 'ACT-VOL-BAD-3', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Reject zero or negative donation amount',
    collection: 'donations',
    operation: 'create',
    payload: { donationId: 'don-bad-4', amountBDT: -500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Reject membership fee below 250 BDT',
    collection: 'memberships',
    operation: 'create',
    payload: { memberId: 'ACT-MEM-BAD-5', membershipFeeBDT: 50 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Reject oversized focus areas array (>19)',
    collection: 'volunteers',
    operation: 'create',
    payload: { volunteerId: 'ACT-VOL-BAD-6', selectedFocusAreasCount: 25 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Reject path-poisoning document IDs',
    collection: 'volunteers',
    operation: 'create',
    docId: 'invalid$id..slash',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Reject non-admin get/read on private volunteers PII',
    collection: 'volunteers',
    operation: 'get',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Reject unauthenticated list scrape on donations PII',
    collection: 'donations',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Reject unverified admin email spoof attack',
    collection: 'donations',
    operation: 'list',
    auth: { uid: 'spoof-1', email: 'talukdergoe@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Reject orphaned membership without atomic public_members document',
    collection: 'memberships',
    operation: 'create',
    atomicPairPresent: false,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Reject non-admin status update on donations',
    collection: 'donations',
    operation: 'update',
    auth: { uid: 'user-2', email: 'donor@example.com', email_verified: true },
    payload: { status: 'Verified' },
    expected: 'PERMISSION_DENIED',
  },
];
