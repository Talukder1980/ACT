/**
 * Central Operational Database Store for Afzal Charitable Trust
 * Tracks Donations, Memberships, Volunteers, Gift Cards, and Subscribers with LocalStorage & Auto-Sync
 */

import { 
  DonationRecord, 
  MemberRecord, 
  VolunteerRegistration, 
  PurchasedGiftCard, 
  SubscriberRecord 
} from '../types';

const DB_STORAGE_KEY = 'act_operational_database_v1';

export interface DatabaseState {
  donations: DonationRecord[];
  memberships: MemberRecord[];
  volunteers: VolunteerRegistration[];
  giftCards: PurchasedGiftCard[];
  subscribers: SubscriberRecord[];
  googleSheetConfig: {
    spreadsheetId: string | null;
    spreadsheetUrl: string | null;
    connectedEmail: string | null;
    lastSyncedAt: string | null;
  };
}

export const INITIAL_DATABASE: DatabaseState = {
  donations: [],
  memberships: [],
  volunteers: [],
  giftCards: [],
  subscribers: [],
  googleSheetConfig: {
    spreadsheetId: null,
    spreadsheetUrl: null,
    connectedEmail: null,
    lastSyncedAt: null
  }
};

const SEQUENCE_STORAGE_KEY = 'act_sequence_counters_v1';

export type SequenceKey = 'member' | 'donation' | 'buildingCert' | 'giftCard' | 'volunteer';

export type SequenceCounters = Record<SequenceKey, number>;

export const INITIAL_SEQUENCE_COUNTERS: SequenceCounters = {
  member: 0,
  donation: 0,
  buildingCert: 0,
  giftCard: 0,
  volunteer: 0,
};

export function formatSequenceNumber(seq: number, minDigits = 4): string {
  const safe = Math.max(1, Math.floor(Number.isFinite(seq) ? seq : 1));
  return String(safe).padStart(minDigits, '0');
}

export function extractMaxSequence(
  values: Array<string | undefined | null>,
  pattern: RegExp
): number {
  let max = 0;
  for (const val of values) {
    if (!val) continue;
    const match = val.trim().match(pattern);
    if (match && match[1]) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > max) {
        max = parsed;
      }
    }
  }
  return max;
}

export function loadSequenceCounters(): SequenceCounters {
  try {
    const raw = localStorage.getItem(SEQUENCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          member: Math.max(0, Number(parsed.member) || 0),
          donation: Math.max(0, Number(parsed.donation) || 0),
          buildingCert: Math.max(0, Number(parsed.buildingCert) || 0),
          giftCard: Math.max(0, Number(parsed.giftCard) || 0),
          volunteer: Math.max(0, Number(parsed.volunteer) || 0),
        };
      }
    }
  } catch (err) {
    console.error('Failed to parse sequence counters from localStorage:', err);
  }
  return { ...INITIAL_SEQUENCE_COUNTERS };
}

export function saveSequenceCounters(counters: SequenceCounters): void {
  try {
    localStorage.setItem(SEQUENCE_STORAGE_KEY, JSON.stringify(counters));
  } catch (err) {
    console.error('Failed to save sequence counters to localStorage:', err);
  }
}

export function loadDatabase(): DatabaseState {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    const zeroMigrationKey = 'act_zero_trackers_db_v1_migrated';
    if (!localStorage.getItem(zeroMigrationKey)) {
      localStorage.setItem(zeroMigrationKey, '1');
      saveSequenceCounters({ ...INITIAL_SEQUENCE_COUNTERS });
      let preservedSheetConfig = INITIAL_DATABASE.googleSheetConfig;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.googleSheetConfig) {
          preservedSheetConfig = {
            ...INITIAL_DATABASE.googleSheetConfig,
            ...parsed.googleSheetConfig
          };
        }
      }
      return {
        ...INITIAL_DATABASE,
        googleSheetConfig: preservedSheetConfig
      };
    }

    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...INITIAL_DATABASE,
          ...parsed,
          donations: Array.isArray(parsed.donations) ? parsed.donations : INITIAL_DATABASE.donations,
          memberships: Array.isArray(parsed.memberships) ? parsed.memberships : INITIAL_DATABASE.memberships,
          volunteers: Array.isArray(parsed.volunteers) ? parsed.volunteers : INITIAL_DATABASE.volunteers,
          giftCards: Array.isArray(parsed.giftCards) ? parsed.giftCards : INITIAL_DATABASE.giftCards,
          subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : INITIAL_DATABASE.subscribers,
          googleSheetConfig: {
            ...INITIAL_DATABASE.googleSheetConfig,
            ...(parsed.googleSheetConfig || {})
          }
        };
      }
    }
  } catch (err) {
    console.error('Failed to parse database from localStorage:', err);
  }
  return INITIAL_DATABASE;
}

export function saveDatabase(db: DatabaseState) {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to save database to localStorage:', err);
  }
}
