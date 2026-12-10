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

export function loadDatabase(): DatabaseState {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    const zeroMigrationKey = 'act_zero_trackers_db_v1_migrated';
    if (!localStorage.getItem(zeroMigrationKey)) {
      localStorage.setItem(zeroMigrationKey, '1');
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
