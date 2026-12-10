import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { app, auth } from './firebaseAuth';
import {
  DonationRecord,
  MemberRecord,
  VolunteerRegistration,
  DonorContribution,
} from '../types';

// CRITICAL: Pass firebaseConfig.firestoreDatabaseId for provisioned Enterprise Firestore database
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const ADMIN_BOOTSTRAP_EMAIL = 'talukdergoe@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return (user.email || '').toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
}

// =========================================================================
// Defensive Payload Sanitization (Synchronized with firebase-blueprint.json)
// =========================================================================

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_AVAILABILITIES: VolunteerRegistration['availability'][] = [
  'Weekends Only',
  'Emergency / Rapid Deployment',
  'Flexible Weekdays',
  'Remote / Digital Only',
];
const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  if (cleaned.length >= 4 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now()}`.slice(0, 64);
}

function clampStr(raw: string | undefined | null, fallback: string, minLen: number, maxLen: number): string {
  const trimmed = (raw || '').trim();
  const value = trimmed.length >= minLen ? trimmed : fallback;
  return value.slice(0, maxLen);
}

function buildVolunteerPayload(v: VolunteerRegistration) {
  const volunteerId = sanitizeId(v.volunteerId, 'ACT-VOL-2026');
  const availability = VALID_AVAILABILITIES.includes(v.availability)
    ? v.availability
    : 'Flexible Weekdays';

  const focusAreas = Array.isArray(v.selectedFocusAreas)
    ? v.selectedFocusAreas
        .map((s) => String(s || '').trim().slice(0, 100))
        .filter((s) => s.length > 0)
        .slice(0, 19)
    : [];

  if (focusAreas.length === 0) {
    focusAreas.push('Volunteering');
  }

  const payload: Record<string, unknown> = {
    volunteerId,
    fullName: clampStr(v.fullName, 'Volunteer Supporter', 2, 120),
    email: clampStr(v.email, 'volunteer@afzalcharitabletrust.org', 5, 160),
    phone: clampStr(v.phone, '+8801700000000', 6, 40),
    district: clampStr(v.district, 'Bogura', 2, 80),
    primaryExpertise: clampStr(v.primaryExpertise, 'Humanitarian Service', 2, 120),
    selectedFocusAreas: focusAreas,
    availability,
    joinedDate: clampStr(v.joinedDate, '2026', 3, 64),
    status: v.status === 'Active' || v.status === 'Pending' || v.status === 'Verified' ? v.status : 'Verified',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const secondary = (v.secondarySkills || '').trim().slice(0, 200);
  if (secondary.length > 0) {
    payload.secondarySkills = secondary;
  }

  const motivation = (v.motivationNote || '').trim().slice(0, 600);
  if (motivation.length > 0) {
    payload.motivationNote = motivation;
  }

  return { volunteerId, payload };
}

function buildMembershipPayloads(m: MemberRecord) {
  const memberId = sanitizeId(m.memberId, 'ACT-MEM-2026');
  const certificateSerial = sanitizeId(m.certificateSerial, 'CERT-BD-ACT');
  const bloodGroup = VALID_BLOOD_GROUPS.includes(m.bloodGroup) ? m.bloodGroup : 'B+';
  const status = m.status === 'Active' || m.status === 'Pending' || m.status === 'Verified'
    ? m.status
    : 'Verified';
  const membershipFeeBDT = Math.min(1000000, Math.max(250, Number(m.membershipFeeBDT) || 250));
  const fullName = clampStr(m.fullName, 'Trust Member', 2, 120);
  const district = clampStr(m.district, 'Bogura', 2, 80);
  const registrationDate = clampStr(m.registrationDate, '2026', 3, 64);
  const validUntil = clampStr(m.validUntil, 'Lifetime Member', 3, 64);

  const privatePayload = {
    memberId,
    certificateSerial,
    fullName,
    email: clampStr(m.email, 'member@afzalcharitabletrust.org', 5, 160),
    phone: clampStr(m.phone, '+8801700000000', 6, 40),
    district,
    occupation: clampStr(m.occupation, 'Philanthropic Member', 1, 120),
    bloodGroup,
    registrationDate,
    validUntil,
    membershipFeeBDT,
    paymentMethod: clampStr(m.paymentMethod, 'bKash', 2, 64),
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const publicPayload = {
    memberId,
    certificateSerial,
    fullName,
    district,
    registrationDate,
    validUntil,
    membershipFeeBDT,
    status,
    createdAt: serverTimestamp(),
  };

  return { memberId, privatePayload, publicPayload };
}

function buildDonationPayloads(d: DonationRecord) {
  const donationId = sanitizeId(d.id || d.receiptNo, 'don');
  const receiptNo = sanitizeId(d.receiptNo, 'ACT-DON');
  const isAnonymous = Boolean(d.isAnonymous);
  const amountBDT = Math.min(100000000, Math.max(1, Math.round(Number(d.amountBDT) || 1000)));
  const currency = d.currency === 'USD' ? 'USD' : 'BDT';
  const donorName = clampStr(d.donorName, 'Generous Supporter', 1, 120);
  const campaignTitle = clampStr(d.campaignTitle, 'General Humanitarian Fund', 2, 200);
  const date = clampStr(d.date, '2026', 3, 64);
  const status = d.status === 'Pending' ? 'Pending' : 'Verified';

  const privatePayload: Record<string, unknown> = {
    donationId,
    receiptNo,
    date,
    donorName,
    amountBDT,
    currency,
    campaignTitle,
    paymentMethod: clampStr(d.paymentMethod, 'Direct Website Gateway', 2, 64),
    status,
    isAnonymous,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const donorEmail = (d.donorEmail || '').trim().slice(0, 160);
  if (donorEmail.length > 0) {
    privatePayload.donorEmail = donorEmail;
  }

  const donorPhone = (d.donorPhone || '').trim().slice(0, 40);
  if (donorPhone.length > 0) {
    privatePayload.donorPhone = donorPhone;
  }

  const cleanCampaignId = (d.campaignId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  if (cleanCampaignId.length > 0 && VALID_ID_REGEX.test(cleanCampaignId)) {
    privatePayload.campaignId = cleanCampaignId;
  }

  const publicPayload = {
    donationId,
    receiptNo,
    displayName: isAnonymous ? 'Anonymous Humanitarian' : donorName,
    amountBDT,
    campaignTitle,
    date,
    isAnonymous,
    createdAt: serverTimestamp(),
  };

  return { donationId, privatePayload, publicPayload };
}

// =========================================================================
// Public & Operational Database Writers
// =========================================================================

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String((err as { code?: unknown }).code || '') : '';
  const msg = 'message' in err ? String((err as { message?: unknown }).message || '') : '';
  return code.includes('permission-denied') || msg.includes('Missing or insufficient permissions');
}

function bumpSequentialId(
  id: string,
  pattern: RegExp,
  offset: number,
  minDigits = 4
): string | null {
  const match = id.trim().match(pattern);
  if (!match || !match[1]) return null;
  const current = parseInt(match[1], 10);
  if (!Number.isFinite(current)) return null;
  const next = String(current + offset).padStart(minDigits, '0');
  const prefix = id.slice(0, id.length - match[1].length);
  return `${prefix}${next}`;
}

export async function saveVolunteerToFirestore(volunteer: VolunteerRegistration): Promise<string> {
  let currentVolunteer = volunteer;
  const maxRetries = 10;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const { volunteerId, payload } = buildVolunteerPayload(currentVolunteer);
    const path = `volunteers/${volunteerId}`;
    try {
      await setDoc(doc(db, 'volunteers', volunteerId), payload);
      return volunteerId;
    } catch (error) {
      if (attempt < maxRetries && isPermissionDeniedError(error)) {
        const nextId = bumpSequentialId(volunteerId, /^ACT-VOL-\d{4}-(\d+)$/i, 1);
        if (nextId) {
          currentVolunteer = { ...currentVolunteer, volunteerId: nextId };
          continue;
        }
      }
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  return currentVolunteer.volunteerId;
}

export async function saveMembershipToFirestore(
  member: MemberRecord
): Promise<{ memberId: string; certificateSerial: string }> {
  let currentMember = member;
  const maxRetries = 10;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const { memberId, privatePayload, publicPayload } = buildMembershipPayloads(currentMember);
    const path = `memberships/${memberId}`;
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'memberships', memberId), privatePayload);
      batch.set(doc(db, 'public_members', memberId), publicPayload);
      await batch.commit();
      return {
        memberId,
        certificateSerial: String(privatePayload.certificateSerial),
      };
    } catch (error) {
      if (attempt < maxRetries && isPermissionDeniedError(error)) {
        const nextMemberId = bumpSequentialId(memberId, /^ACT-MEM-\d{4}-(\d+)$/i, 1, 3);
        const nextCert = bumpSequentialId(
          currentMember.certificateSerial,
          /^CERT-BD-ACT-(\d+)$/i,
          1,
          3
        );
        if (nextMemberId && nextCert) {
          currentMember = {
            ...currentMember,
            memberId: nextMemberId,
            certificateSerial: nextCert,
          };
          continue;
        }
      }
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  return {
    memberId: currentMember.memberId,
    certificateSerial: currentMember.certificateSerial,
  };
}

export async function saveDonationToFirestore(donation: DonationRecord): Promise<void> {
  const { donationId, privatePayload, publicPayload } = buildDonationPayloads(donation);
  const path = `donations/${donationId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'donations', donationId), privatePayload);
    batch.set(doc(db, 'public_donors', donationId), publicPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// Public Verification & Live Transparency Feed
// =========================================================================

export async function verifyPublicMemberInFirestore(memberIdQuery: string): Promise<MemberRecord | null> {
  const cleanId = memberIdQuery.trim();
  if (!cleanId || !VALID_ID_REGEX.test(cleanId) || cleanId.length > 64) {
    return null;
  }
  const path = `public_members/${cleanId}`;
  try {
    let snap = await getDoc(doc(db, 'public_members', cleanId));
    if (!snap.exists() && cleanId !== cleanId.toUpperCase()) {
      snap = await getDoc(doc(db, 'public_members', cleanId.toUpperCase()));
    }
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      memberId: String(data.memberId || cleanId),
      certificateSerial: String(data.certificateSerial || ''),
      fullName: String(data.fullName || ''),
      email: 'Verified in Trust Registry',
      phone: 'Protected (PII)',
      district: String(data.district || ''),
      occupation: 'Registered Member',
      bloodGroup: 'Protected',
      registrationDate: String(data.registrationDate || ''),
      validUntil: String(data.validUntil || 'Lifetime Member'),
      membershipFeeBDT: Number(data.membershipFeeBDT || 250),
      paymentMethod: 'Verified Portal Payment',
      status: (data.status as MemberRecord['status']) || 'Verified',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function findNextAvailableMemberSequence(
  startFrom: number,
  maxChecks = 25
): Promise<number> {
  let candidate = Math.max(1, Math.floor(startFrom));
  for (let i = 0; i < maxChecks; i++) {
    const padded = String(candidate).padStart(3, '0');
    const candidateId = `ACT-MEM-2026-${padded}`;
    try {
      const snap = await getDoc(doc(db, 'public_members', candidateId));
      if (!snap.exists()) {
        return candidate;
      }
      candidate += 1;
    } catch {
      // Offline or transient Firestore error: return current sequential candidate
      return candidate;
    }
  }
  return candidate;
}

export function subscribePublicDonors(
  onData: (donors: DonorContribution[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'public_donors';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: DonorContribution[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const created = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null;
        return {
          id: String(d.donationId || docSnap.id),
          name: String(d.displayName || 'Generous Supporter'),
          amountBDT: Number(d.amountBDT || 0),
          campaignTitle: String(d.campaignTitle || 'Humanitarian Relief'),
          timeAgo: created ? created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : String(d.date || 'Recent'),
          isAnonymous: Boolean(d.isAnonymous),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

// =========================================================================
// Admin Live Collections & Management (Gated on Verified Admin Session)
// =========================================================================

export function subscribeAdminVolunteers(
  onData: (items: VolunteerRegistration[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'volunteers';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: VolunteerRegistration[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          volunteerId: String(d.volunteerId || docSnap.id),
          fullName: String(d.fullName || ''),
          email: String(d.email || ''),
          phone: String(d.phone || ''),
          district: String(d.district || ''),
          primaryExpertise: String(d.primaryExpertise || ''),
          secondarySkills: d.secondarySkills ? String(d.secondarySkills) : undefined,
          selectedFocusAreas: Array.isArray(d.selectedFocusAreas) ? d.selectedFocusAreas.map(String) : [],
          availability: (d.availability as VolunteerRegistration['availability']) || 'Flexible Weekdays',
          motivationNote: d.motivationNote ? String(d.motivationNote) : undefined,
          joinedDate: String(d.joinedDate || ''),
          status: (d.status as VolunteerRegistration['status']) || 'Verified',
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged
      }
    }
  );
}

export function subscribeAdminMemberships(
  onData: (items: MemberRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'memberships';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: MemberRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          memberId: String(d.memberId || docSnap.id),
          certificateSerial: String(d.certificateSerial || ''),
          fullName: String(d.fullName || ''),
          email: String(d.email || ''),
          phone: String(d.phone || ''),
          district: String(d.district || ''),
          occupation: String(d.occupation || ''),
          bloodGroup: String(d.bloodGroup || 'B+'),
          registrationDate: String(d.registrationDate || ''),
          validUntil: String(d.validUntil || 'Lifetime Member'),
          membershipFeeBDT: Number(d.membershipFeeBDT || 250),
          paymentMethod: String(d.paymentMethod || 'bKash'),
          status: (d.status as MemberRecord['status']) || 'Verified',
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged
      }
    }
  );
}

export function subscribeAdminDonations(
  onData: (items: DonationRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'donations';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: DonationRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.donationId || docSnap.id),
          receiptNo: String(d.receiptNo || ''),
          date: String(d.date || ''),
          donorName: String(d.donorName || ''),
          donorEmail: d.donorEmail ? String(d.donorEmail) : undefined,
          donorPhone: d.donorPhone ? String(d.donorPhone) : undefined,
          amountBDT: Number(d.amountBDT || 0),
          currency: d.currency ? String(d.currency) : 'BDT',
          campaignTitle: String(d.campaignTitle || ''),
          campaignId: d.campaignId ? String(d.campaignId) : undefined,
          paymentMethod: String(d.paymentMethod || ''),
          status: d.status ? String(d.status) : 'Verified',
          isAnonymous: Boolean(d.isAnonymous),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged
      }
    }
  );
}

export async function updateVolunteerStatusInFirestore(
  volunteerId: string,
  status: 'Active' | 'Pending' | 'Verified'
): Promise<void> {
  const cleanId = sanitizeId(volunteerId, 'ACT-VOL');
  const path = `volunteers/${cleanId}`;
  try {
    await updateDoc(doc(db, 'volunteers', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMembershipStatusInFirestore(
  memberId: string,
  status: MemberRecord['status']
): Promise<void> {
  const cleanId = sanitizeId(memberId, 'ACT-MEM');
  const path = `memberships/${cleanId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'memberships', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'public_members', cleanId), {
      status,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDonationStatusInFirestore(
  donationId: string,
  status: 'Pending' | 'Verified'
): Promise<void> {
  const cleanId = sanitizeId(donationId, 'don');
  const path = `donations/${cleanId}`;
  try {
    await updateDoc(doc(db, 'donations', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVolunteerInFirestore(volunteerId: string): Promise<void> {
  const cleanId = sanitizeId(volunteerId, 'ACT-VOL');
  const path = `volunteers/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'volunteers', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteMembershipInFirestore(memberId: string): Promise<void> {
  const cleanId = sanitizeId(memberId, 'ACT-MEM');
  const path = `memberships/${cleanId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'memberships', cleanId));
    batch.delete(doc(db, 'public_members', cleanId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteDonationInFirestore(donationId: string): Promise<void> {
  const cleanId = sanitizeId(donationId, 'don');
  const path = `donations/${cleanId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'donations', cleanId));
    batch.delete(doc(db, 'public_donors', cleanId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncLocalRecordsToFirestore(records: {
  volunteers: VolunteerRegistration[];
  memberships: MemberRecord[];
  donations: DonationRecord[];
}): Promise<number> {
  const batch = writeBatch(db);
  let ops = 0;

  try {
    // Guard batch sizes for quota efficiency (<= 10 records per category per explicit user click)
    // Verify absence first so each batch.set strictly satisfies Firestore 'create' rules
    for (const v of records.volunteers.slice(0, 10)) {
      const { volunteerId, payload } = buildVolunteerPayload(v);
      const existingSnap = await getDoc(doc(db, 'volunteers', volunteerId));
      if (!existingSnap.exists()) {
        batch.set(doc(db, 'volunteers', volunteerId), payload, { merge: false });
        ops++;
      }
    }

    for (const m of records.memberships.slice(0, 10)) {
      const { memberId, privatePayload, publicPayload } = buildMembershipPayloads(m);
      const [existingPrivateSnap, existingPublicSnap] = await Promise.all([
        getDoc(doc(db, 'memberships', memberId)),
        getDoc(doc(db, 'public_members', memberId)),
      ]);
      if (!existingPrivateSnap.exists()) {
        batch.set(doc(db, 'memberships', memberId), privatePayload, { merge: false });
        ops++;
      }
      if (!existingPublicSnap.exists()) {
        batch.set(doc(db, 'public_members', memberId), publicPayload, { merge: false });
        ops++;
      }
    }

    for (const d of records.donations.slice(0, 10)) {
      const { donationId, privatePayload, publicPayload } = buildDonationPayloads(d);
      const [existingPrivateSnap, existingPublicSnap] = await Promise.all([
        getDoc(doc(db, 'donations', donationId)),
        getDoc(doc(db, 'public_donors', donationId)),
      ]);
      if (!existingPrivateSnap.exists()) {
        batch.set(doc(db, 'donations', donationId), privatePayload, { merge: false });
        ops++;
      }
      if (!existingPublicSnap.exists()) {
        batch.set(doc(db, 'public_donors', donationId), publicPayload, { merge: false });
        ops++;
      }
    }

    if (ops === 0) return 0;

    await batch.commit();
    return ops;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_sync');
  }
}
