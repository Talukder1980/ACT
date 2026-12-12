import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { 
  SiteContent, 
  GeneralContent, 
  HeroContent, 
  MissionVisionContent, 
  BuildingProjectContent, 
  TaxBenefitsContent, 
  Pillar, 
  Campaign, 
  Notice, 
  GiftCardTier, 
  GalleryPhoto,
  DonationRecord,
  MemberRecord,
  VolunteerRegistration,
  DonorContribution,
  PurchasedGiftCard,
  SubscriberRecord
} from '../types';
import { 
  TRUST_NAME, 
  TRUST_ESTABLISHED, 
  TRUST_MOTTO, 
  MEMBERSHIP_FEE_BDT, 
  TRUST_LOGO_SRC, 
  MISSION_STATEMENT, 
  VISION_STATEMENT, 
  TRUST_PILLARS, 
  INITIAL_CAMPAIGNS, 
  INITIAL_NOTICES, 
  GIFT_CARD_TIERS, 
  GALLERY_PHOTOS 
} from '../data/mockData';
import {
  loadDatabase,
  saveDatabase,
  DatabaseState,
  loadSequenceCounters,
  saveSequenceCounters,
  formatSequenceNumber,
  extractMaxSequence,
} from '../services/dataStore';
import { 
  googleSignIn, 
  googleSignOut, 
  getAccessToken, 
  initAuth 
} from '../services/firebaseAuth';
import { 
  createMasterSpreadsheet, 
  syncAllDataToGoogleSheets, 
  appendRowToGoogleSheet 
} from '../services/googleSheets';
import {
  exportDonationsToCsv,
  exportMembershipsToCsv,
  exportVolunteersToCsv,
  exportGiftCardsToCsv,
  exportSubscribersToCsv,
  exportPillarsToCsv,
  exportCampaignsToCsv,
  exportNoticesToCsv,
  downloadCsvFile,
  parseCsv
} from '../services/csvExport';
import {
  testConnection,
  isAuthorizedAdminUser,
  saveVolunteerToFirestore,
  saveMembershipToFirestore,
  saveDonationToFirestore,
  findNextAvailableMemberSequence,
  subscribePublicDonors,
  subscribeAdminVolunteers,
  subscribeAdminMemberships,
  subscribeAdminDonations,
  updateVolunteerStatusInFirestore,
  updateMembershipStatusInFirestore,
  updateDonationStatusInFirestore,
  deleteVolunteerInFirestore,
  deleteMembershipInFirestore,
  deleteDonationInFirestore,
  syncLocalRecordsToFirestore
} from '../services/firestoreDb';
import { IMAGES, resolveAssetUrl } from '../assets/images';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  version: 1,
  lastUpdated: new Date().toISOString(),
  general: {
    trustName: TRUST_NAME,
    establishedYear: TRUST_ESTABLISHED,
    estYear: TRUST_ESTABLISHED,
    motto: TRUST_MOTTO,
    trustMotto: TRUST_MOTTO,
    logoSrc: TRUST_LOGO_SRC,
    membershipFeeBDT: MEMBERSHIP_FEE_BDT,
    taxExemptSRO: "SRO No. 192-Law/Income Tax/2023",
    trustDeedReg: "ACT-08",
    regNumber: "ACT-08",
    hotlinePhone: "09617401208",
    phone: "09617401208",
    contactEmail: "info@afzalcharitabletrust.org",
    email: "info@afzalcharitabletrust.org",
    supportGmail: "support.afzaltrust@gmail.com",
    hqAddress: "Chalkshutrapur, Bogura Sadar, Bogura-5800, Bangladesh",
    address: "Chalkshutrapur, Bogura Sadar, Bogura-5800, Bangladesh",
    bankName: "Islami Bank Bangladesh PLC",
    bankBranch: "Kawran Bazar Corporate Branch, Dhaka",
    accountName: "Afzal Charitable Trust",
    accountNumber: "2050 1840 2001 8899",
    routingNumber: "125263124",
    swiftCode: "IBBLBDDH",
    bkashMerchant: "01711-000000 (Merchant Pay)"
  },
  hero: {
    badgeText: "Official Non-Profit Humanitarian Charter · Bangladesh",
    headline: "Serving Humanity Across Bangladesh with",
    headlineHighlight: "Compassion & Dignity",
    subtitle: "Uplifting vulnerable families, destitute orphans, elderly widows, and underprivileged students through 19 foundational pillars of action, sustainable community relief, and institutional empowerment.",
    imageSrc: IMAGES.heroCommunityEmpowerment,
    imageAlt: "Afzal Charitable Trust humanitarian community relief and education in Bangladesh",
    captionTitle: "Real-World Field Impact · Habiganj, Sylhet",
    captionSubtitle: "Providing scholarships and digital education supplies for rural youth in under-served communities.",
    primaryCtaText: "Join as Lifetime Member (৳250)",
    secondaryCtaText: "Direct Relief & Zakat"
  },
  missionVision: {
    missionTitle: "Solemn Humanitarian Mission",
    missionStatement: MISSION_STATEMENT,
    missionKeyPrinciples: [
      "Uncompromising Transparency & Audited Allocations",
      "Non-Discrimination Across Faith, Ethnicity & Gender",
      "Sustainable Self-Reliance Over Temporary Dependence",
      "Preserving Inherent Human Dignity in Every Action"
    ],
    visionTitle: "Institutional Vision for 2030 & Beyond",
    visionStatement: VISION_STATEMENT,
    visionKeyGoals: [
      "Eradicate Extreme Cold & Hunger Deprivation in Char Islands",
      "Establish Permanent Sanctuary Homes for Widows & Orphans in 8 Divisions",
      "Equip 50,000 Rural Girls & Disadvantaged Youths with Digital Literacy",
      "Zero Untreated Preventable Blindness in Targeted Rural Upazilas"
    ]
  },
  pillars: TRUST_PILLARS,
  buildingProject: {
    title: "Sanctuary of Dignity: Orphanage & Widows Home",
    subtitle: "A 5-Storey Modern Living & Rehabilitation Complex in Habiganj, Sylhet",
    narrative: "Building a permanent sanctuary of security, healthcare, and education for 120 orphaned children and 60 destitute elderly widows with dignity.",
    targetBDT: 35000000,
    raisedBDT: 0,
    donorsCount: 0,
    location: "Baniachong, Habiganj District, Sylhet",
    currentPhase: "Phase 2: Structural Roof & Internal Masonry",
    completionTarget: "December 2026",
    imageSrc: IMAGES.buildingOrphanageWidows
  },
  campaigns: INITIAL_CAMPAIGNS,
  notices: INITIAL_NOTICES,
  giftCards: GIFT_CARD_TIERS,
  taxBenefits: {
    rebatePercent: 15,
    statutoryReference: "Section 76 & Sixth Schedule (Part B), Income Tax Act 2023 · SRO No. 192",
    legalRef: "NBR Statutory Recognition · Income Tax Act 2023 · SRO No. 192",
    title: "Tax Benefits for Donors in Bangladesh",
    subtitle: "Support life-changing humanitarian programs across Bangladesh while maximizing your fiscal efficiency. Contributions to Afzal Charitable Trust are eligible for legitimate income tax rebates for individual and corporate taxpayers.",
    description: "All donations to Afzal Charitable Trust qualify for statutory tax rebates under Bangladesh law. Individual taxpayers enjoy up to a 15% direct tax rebate on allowable donations, reducing income tax liability while transforming lives.",
    faqs: [
      {
        id: 'faq-1',
        q: 'Who is eligible for tax rebates by donating to Afzal Charitable Trust?',
        a: 'Any resident or non-resident individual or corporate entity paying income tax in Bangladesh under the Income Tax Act 2023 is eligible for statutory tax rebates.'
      },
      {
        id: 'faq-2',
        q: 'How much tax rebate can an individual donor claim?',
        a: 'Under the standard rate, individual donors receive a 15% direct rebate on eligible donation amounts against their total gross tax liability, subject to ceiling limits specified in the Sixth Schedule.'
      },
      {
        id: 'faq-3',
        q: 'How do I obtain my official NBR tax rebate certificate?',
        a: 'Upon making a donation on this website, an instant official tax-deductible receipt and verified serial certificate are issued and emailed to you for inclusion in your annual e-TIN tax return.'
      }
    ]
  },
  gallery: GALLERY_PHOTOS
};

const STORAGE_KEY = 'act_cms_content_v1';
const ADMIN_AUTH_KEY = 'act_cms_admin_session';
const DEFAULT_ADMIN_PASSKEY = 'admin2026';

export type CsvTableType = 'donations' | 'memberships' | 'volunteers' | 'giftCards' | 'subscribers' | 'pillars' | 'campaigns' | 'notices' | 'all';

interface ContentContextType {
  content: SiteContent;
  updateGeneral: (data: Partial<GeneralContent>) => void;
  updateHero: (data: Partial<HeroContent>) => void;
  updateMissionVision: (data: Partial<MissionVisionContent>) => void;
  updatePillars: (pillars: Pillar[]) => void;
  updatePillar: (id: string, pillar: Partial<Pillar>) => void;
  addPillar: (pillar: Pillar) => void;
  deletePillar: (id: string) => void;
  updateBuildingProject: (data: Partial<BuildingProjectContent>) => void;
  updateCampaigns: (campaigns: Campaign[]) => void;
  updateCampaign: (id: string, campaign: Partial<Campaign>) => void;
  addCampaign: (campaign: Campaign) => void;
  deleteCampaign: (id: string) => void;
  updateNotices: (notices: Notice[]) => void;
  updateNotice: (id: string, notice: Partial<Notice>) => void;
  addNotice: (notice: Notice) => void;
  deleteNotice: (id: string) => void;
  updateGiftCards: (tiers: GiftCardTier[]) => void;
  updateGiftCard: (id: string, tier: Partial<GiftCardTier>) => void;
  updateTaxBenefits: (data: Partial<TaxBenefitsContent>) => void;
  updateGallery: (photos: GalleryPhoto[]) => void;
  updateGalleryPhoto: (id: string, photo: Partial<GalleryPhoto>) => void;
  addGalleryPhoto: (photo: GalleryPhoto) => void;
  deleteGalleryPhoto: (id: string) => void;
  exportContentJson: () => string;
  importContentJson: (jsonString: string) => boolean;
  resetToDefaults: () => void;
  
  // Operational Database State
  donations: DonationRecord[];
  memberships: MemberRecord[];
  volunteers: VolunteerRegistration[];
  giftCards: PurchasedGiftCard[];
  subscribers: SubscriberRecord[];
  publicDonors: DonorContribution[];
  addDonationRecord: (donation: Omit<DonationRecord, 'id'>) => void;
  addMemberRecord: (member: MemberRecord) => Promise<MemberRecord>;
  addVolunteerRecord: (volunteer: VolunteerRegistration) => Promise<VolunteerRegistration>;
  addGiftCardRecord: (card: PurchasedGiftCard) => void;
  addSubscriberRecord: (email: string, source?: string) => void;
  getNextMemberIds: () => Promise<{ memberId: string; certificateSerial: string }>;
  getNextDonationReceiptNo: () => string;
  getNextBuildingCertNo: () => string;
  getNextGiftCardIds: (amountUSD: number) => { voucherCode: string; certificateNumber: string };
  getNextVolunteerId: () => string;

  // Cloud Firestore Database Engine
  authReady: boolean;
  firestoreConnected: boolean;
  isFirestoreAdmin: boolean;
  isSyncingFirestore: boolean;
  firestoreError: string | null;
  updateVolunteerRecordStatus: (volunteerId: string, status: 'Active' | 'Pending' | 'Verified') => Promise<void>;
  updateMembershipRecordStatus: (memberId: string, status: MemberRecord['status']) => Promise<void>;
  updateDonationRecordStatus: (donationId: string, status: 'Pending' | 'Verified') => Promise<void>;
  deleteVolunteerRecord: (volunteerId: string) => Promise<void>;
  deleteMembershipRecord: (memberId: string) => Promise<void>;
  deleteDonationRecord: (donationId: string) => Promise<void>;
  syncLocalDatabaseToFirestore: () => Promise<number>;

  // CSV Engine
  downloadTableCsv: (tableName: CsvTableType) => void;
  importTableCsv: (tableName: CsvTableType, csvContent: string) => { success: boolean; count: number; message: string };

  // Google Sheets Cloud Database
  googleUser: User | null;
  googleAccessToken: string | null;
  googleSheetConfig: DatabaseState['googleSheetConfig'];
  isSyncingGoogleSheet: boolean;
  syncStatusMessage: string | null;
  connectGoogleAccount: () => Promise<boolean>;
  disconnectGoogleAccount: () => Promise<void>;
  createAndSyncGoogleSpreadsheet: (customTitle?: string) => Promise<string>;
  syncNowToGoogleSheet: () => Promise<number>;
  setGoogleSpreadsheetId: (id: string) => void;

  // Admin & Editing State
  isAdminLoggedIn: boolean;
  loginAdmin: (passkey: string) => boolean;
  logoutAdmin: () => void;
  isAdminPanelOpen: boolean;
  setIsAdminPanelOpen: (open: boolean) => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  activeAdminTab: string;
  setActiveAdminTab: (tab: string) => void;
  openAdminTab: (tab: string) => void;
  openAdminPanel: (tab?: string) => void;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        let pillars: Pillar[] = Array.isArray(parsed.pillars) ? parsed.pillars : TRUST_PILLARS;
        const migrationKey = 'act_pillars_v19_migrated';
        if (!localStorage.getItem(migrationKey)) {
          const existingIds = new Set(pillars.map(p => p.id));
          const missingNewPillars = TRUST_PILLARS.filter(dp => !existingIds.has(dp.id));
          if (missingNewPillars.length > 0) {
            pillars = [...pillars, ...missingNewPillars];
          }
          localStorage.setItem(migrationKey, '1');
        }
        const savedHero = { ...DEFAULT_SITE_CONTENT.hero, ...parsed.hero };
        if (typeof savedHero.subtitle === 'string' && savedHero.subtitle.includes('16 foundational pillars')) {
          savedHero.subtitle = savedHero.subtitle.replace('16 foundational pillars', '19 foundational pillars');
        }
        const savedGeneral = { ...DEFAULT_SITE_CONTENT.general, ...parsed.general };
        const hqMigrationKey = 'act_hq_reg_bogura_v1_migrated';
        if (!localStorage.getItem(hqMigrationKey)) {
          savedGeneral.hqAddress = DEFAULT_SITE_CONTENT.general.hqAddress;
          savedGeneral.address = DEFAULT_SITE_CONTENT.general.address;
          savedGeneral.trustDeedReg = DEFAULT_SITE_CONTENT.general.trustDeedReg;
          savedGeneral.regNumber = DEFAULT_SITE_CONTENT.general.regNumber;
          localStorage.setItem(hqMigrationKey, '1');
        }
        const regMigrationKey = 'act_reg_act08_v1_migrated';
        if (!localStorage.getItem(regMigrationKey)) {
          savedGeneral.trustDeedReg = DEFAULT_SITE_CONTENT.general.trustDeedReg;
          savedGeneral.regNumber = DEFAULT_SITE_CONTENT.general.regNumber;
          localStorage.setItem(regMigrationKey, '1');
        }
        const phoneMigrationKey = 'act_phone_09617401208_v1_migrated';
        if (!localStorage.getItem(phoneMigrationKey)) {
          savedGeneral.hotlinePhone = DEFAULT_SITE_CONTENT.general.hotlinePhone;
          savedGeneral.phone = DEFAULT_SITE_CONTENT.general.phone;
          localStorage.setItem(phoneMigrationKey, '1');
        }
        const domainMigrationKey = 'act_domain_org_v1_migrated';
        if (!localStorage.getItem(domainMigrationKey)) {
          if (typeof savedGeneral.contactEmail === 'string' && savedGeneral.contactEmail.endsWith('.org.bd')) {
            savedGeneral.contactEmail = DEFAULT_SITE_CONTENT.general.contactEmail;
          }
          if (typeof savedGeneral.email === 'string' && savedGeneral.email.endsWith('.org.bd')) {
            savedGeneral.email = DEFAULT_SITE_CONTENT.general.email;
          }
          localStorage.setItem(domainMigrationKey, '1');
        }
        const normalizedCampaigns = (Array.isArray(parsed.campaigns) ? parsed.campaigns : INITIAL_CAMPAIGNS).map((c: Campaign) => ({
          ...c,
          image: resolveAssetUrl(c.image, IMAGES.projectWinterPovertyAid)
        }));
        const normalizedGallery = (Array.isArray(parsed.gallery) ? parsed.gallery : GALLERY_PHOTOS).map((p: GalleryPhoto) => ({
          ...p,
          imageSrc: resolveAssetUrl(p.imageSrc, IMAGES.heroCommunityEmpowerment)
        }));
        savedGeneral.logoSrc = resolveAssetUrl(savedGeneral.logoSrc, TRUST_LOGO_SRC);
        savedHero.imageSrc = resolveAssetUrl(savedHero.imageSrc, IMAGES.heroCommunityEmpowerment);
        const savedBuilding = {
          ...DEFAULT_SITE_CONTENT.buildingProject,
          ...parsed.buildingProject,
          imageSrc: resolveAssetUrl(parsed.buildingProject?.imageSrc, IMAGES.buildingOrphanageWidows)
        };
        const zeroTrackersMigrationKey = 'act_zero_content_trackers_v1_migrated';
        if (!localStorage.getItem(zeroTrackersMigrationKey)) {
          savedBuilding.raisedBDT = 0;
          savedBuilding.donorsCount = 0;
          for (const c of normalizedCampaigns) {
            c.raisedBDT = 0;
            c.donorsCount = 0;
          }
          localStorage.setItem(zeroTrackersMigrationKey, '1');
        }
        return {
          ...DEFAULT_SITE_CONTENT,
          ...parsed,
          pillars,
          general: savedGeneral,
          hero: savedHero,
          missionVision: { ...DEFAULT_SITE_CONTENT.missionVision, ...parsed.missionVision },
          buildingProject: savedBuilding,
          campaigns: normalizedCampaigns,
          gallery: normalizedGallery,
          taxBenefits: { ...DEFAULT_SITE_CONTENT.taxBenefits, ...parsed.taxBenefits }
        };
      }
    } catch (err) {
      console.warn('Error loading stored content, falling back to defaults:', err);
    }
    return DEFAULT_SITE_CONTENT;
  });

  // Operational Database State
  const [dbState, setDbState] = useState<DatabaseState>(() => loadDatabase());

  // Google Auth & Sheets State
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [isSyncingGoogleSheet, setIsSyncingGoogleSheet] = useState(false);
  const [syncStatusMessage, setSyncStatusMessage] = useState<string | null>(null);

  // Cloud Firestore Live Database State
  const [authReady, setAuthReady] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState(true);
  const [publicDonors, setPublicDonors] = useState<DonorContribution[]>([]);
  const [firestoreVolunteers, setFirestoreVolunteers] = useState<VolunteerRegistration[]>([]);
  const [firestoreMemberships, setFirestoreMemberships] = useState<MemberRecord[]>([]);
  const [firestoreDonations, setFirestoreDonations] = useState<DonationRecord[]>([]);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  const isFirestoreAdmin = isAuthorizedAdminUser(googleUser);

  // Admin login state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState('general');

  // Save database state
  useEffect(() => {
    saveDatabase(dbState);
  }, [dbState]);

  // Sync site content to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch (err) {
      console.error('Failed to save content to localStorage:', err);
    }
  }, [content]);

  // Listen to Google Firebase Auth
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleAccessToken(null);
      },
      () => {
        setAuthReady(true);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Test Firestore connectivity & subscribe to PII-free public donors feed
  useEffect(() => {
    let isMounted = true;
    testConnection().then((ok) => {
      if (isMounted) setFirestoreConnected(ok);
    });
    const unsubPublicDonors = subscribePublicDonors(
      (items) => {
        if (isMounted) setPublicDonors(items);
      },
      () => {
        // Logged internally via handleFirestoreError
      }
    );
    return () => {
      isMounted = false;
      unsubPublicDonors();
    };
  }, []);

  // Subscribe to Private Admin Firestore Collections only when authReady & verified Admin
  useEffect(() => {
    if (!authReady || !isFirestoreAdmin) {
      setFirestoreVolunteers([]);
      setFirestoreMemberships([]);
      setFirestoreDonations([]);
      return;
    }

    const unsubVol = subscribeAdminVolunteers(
      (items) => setFirestoreVolunteers(items),
      (err) => setFirestoreError(err instanceof Error ? err.message : 'Unable to load volunteers')
    );
    const unsubMem = subscribeAdminMemberships(
      (items) => setFirestoreMemberships(items),
      (err) => setFirestoreError(err instanceof Error ? err.message : 'Unable to load memberships')
    );
    const unsubDon = subscribeAdminDonations(
      (items) => setFirestoreDonations(items),
      (err) => setFirestoreError(err instanceof Error ? err.message : 'Unable to load donations')
    );

    return () => {
      unsubVol();
      unsubMem();
      unsubDon();
    };
  }, [authReady, isFirestoreAdmin]);

  // Merge Cloud Firestore live records with local state deduplicated by ID
  const mergedVolunteers = useMemo(() => {
    const seen = new Set(firestoreVolunteers.map((v) => v.volunteerId));
    return [...firestoreVolunteers, ...dbState.volunteers.filter((v) => !seen.has(v.volunteerId))];
  }, [firestoreVolunteers, dbState.volunteers]);

  const mergedMemberships = useMemo(() => {
    const seen = new Set(firestoreMemberships.map((m) => m.memberId));
    return [...firestoreMemberships, ...dbState.memberships.filter((m) => !seen.has(m.memberId))];
  }, [firestoreMemberships, dbState.memberships]);

  const mergedDonations = useMemo(() => {
    const seen = new Set(firestoreDonations.map((d) => d.id));
    return [...firestoreDonations, ...dbState.donations.filter((d) => !seen.has(d.id))];
  }, [firestoreDonations, dbState.donations]);

  // Discreet triggers: Keyboard shortcut (Ctrl+Shift+A) and URL parameter (?admin or #admin)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (isAdminLoggedIn) {
          setIsAdminPanelOpen(prev => !prev);
        } else {
          setIsLoginModalOpen(prev => !prev);
        }
      }
    };

    const checkUrlTrigger = () => {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('admin') || url.hash === '#admin' || url.hash === '#trustee') {
          if (!isAdminLoggedIn) {
            setIsLoginModalOpen(true);
          } else {
            setIsAdminPanelOpen(true);
          }
        }
      } catch {
        // ignore
      }
    };

    checkUrlTrigger();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', checkUrlTrigger);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', checkUrlTrigger);
    };
  }, [isAdminLoggedIn]);

  // Admin Auth
  const loginAdmin = (passkey: string): boolean => {
    const clean = passkey.trim();
    if (clean === DEFAULT_ADMIN_PASSKEY || clean === 'trustee2026' || clean === 'admin' || clean === '123456') {
      setIsAdminLoggedIn(true);
      try {
        localStorage.setItem(ADMIN_AUTH_KEY, 'true');
      } catch {
        // ignore
      }
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    setIsAdminPanelOpen(false);
    setFirestoreError(null);
    try {
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  const openAdminTab = (tab: string) => {
    setActiveAdminTab(tab);
    if (!isAdminLoggedIn) {
      setIsLoginModalOpen(true);
    } else {
      setIsAdminPanelOpen(true);
    }
  };

  const openAdminPanel = (tab?: string) => {
    if (tab) {
      setActiveAdminTab(tab);
    }
    if (!isAdminLoggedIn) {
      setIsLoginModalOpen(true);
    } else {
      setIsAdminPanelOpen(true);
    }
  };

  // Google Account Connect / Switch
  const connectGoogleAccount = async (): Promise<boolean> => {
    try {
      setFirestoreError(null);
      setSyncStatusMessage('Connecting to Google account...');
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleAccessToken(result.accessToken);
        setDbState(prev => ({
          ...prev,
          googleSheetConfig: {
            ...prev.googleSheetConfig,
            connectedEmail: result.user.email || null
          }
        }));
        setSyncStatusMessage(
          result.accessToken
            ? `Connected as ${result.user.email || 'Google User'}`
            : `Signed in as ${result.user.email || 'Google User'} (Re-authorize Sheets permissions to sync spreadsheets)`
        );
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error('Failed to connect Google account:', err);
      const message = err instanceof Error ? err.message : 'Access denied';
      setSyncStatusMessage(`Connection error: ${message}`);
      return false;
    }
  };

  const disconnectGoogleAccount = async () => {
    await googleSignOut();
    setGoogleUser(null);
    setGoogleAccessToken(null);
    setFirestoreError(null);
    setSyncStatusMessage('Disconnected from Google account');
  };

  // Google Sheets Master Database creation & Sync
  const createAndSyncGoogleSpreadsheet = async (customTitle?: string): Promise<string> => {
    let token = googleAccessToken;
    if (!token) {
      token = await getAccessToken();
    }
    if (!token) {
      const signInRes = await googleSignIn();
      if (signInRes) {
        setGoogleUser(signInRes.user);
        setGoogleAccessToken(signInRes.accessToken);
        token = signInRes.accessToken;
      }
    }
    if (!token) {
      throw new Error('Google Sheets access permission is required. Please authorize Google Sheets access when signing in.');
    }

    setIsSyncingGoogleSheet(true);
    setSyncStatusMessage('Creating Master Database spreadsheet in Google Drive...');

    try {
      const created = await createMasterSpreadsheet(token, customTitle);
      
      setSyncStatusMessage('Writing all 9 database tabs (Donations, Members, Volunteers, Gift Cards, Content)...');
      await syncAllDataToGoogleSheets(token, created.spreadsheetId, {
        donations: mergedDonations,
        memberships: mergedMemberships,
        volunteers: mergedVolunteers,
        giftCards: dbState.giftCards,
        subscribers: dbState.subscribers,
        pillars: content.pillars,
        campaigns: content.campaigns,
        notices: content.notices,
        general: content.general
      });

      const now = new Date().toLocaleString('en-US');
      setDbState(prev => ({
        ...prev,
        googleSheetConfig: {
          spreadsheetId: created.spreadsheetId,
          spreadsheetUrl: created.spreadsheetUrl,
          connectedEmail: googleUser?.email || prev.googleSheetConfig.connectedEmail,
          lastSyncedAt: now
        }
      }));

      setSyncStatusMessage(`Successfully created and synced: ${created.spreadsheetId}`);
      return created.spreadsheetId;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sync failed';
      setSyncStatusMessage(`Sync error: ${message}`);
      throw error;
    } finally {
      setIsSyncingGoogleSheet(false);
    }
  };

  const syncNowToGoogleSheet = async (): Promise<number> => {
    const spreadsheetId = dbState.googleSheetConfig.spreadsheetId;
    if (!spreadsheetId) {
      throw new Error('No Google Sheet linked yet. Click "Create & Sync Master Spreadsheet" first.');
    }

    let token = googleAccessToken;
    if (!token) {
      token = await getAccessToken();
    }
    if (!token) {
      const signInRes = await googleSignIn();
      if (signInRes) {
        setGoogleUser(signInRes.user);
        setGoogleAccessToken(signInRes.accessToken);
        token = signInRes.accessToken;
      }
    }
    if (!token) {
      throw new Error('Google Sheets authorization expired. Please click "Re-authorize Sheets Access" and grant permissions.');
    }

    setIsSyncingGoogleSheet(true);
    setSyncStatusMessage('Syncing all collections to Google Sheets...');

    try {
      const res = await syncAllDataToGoogleSheets(token, spreadsheetId, {
        donations: mergedDonations,
        memberships: mergedMemberships,
        volunteers: mergedVolunteers,
        giftCards: dbState.giftCards,
        subscribers: dbState.subscribers,
        pillars: content.pillars,
        campaigns: content.campaigns,
        notices: content.notices,
        general: content.general
      });

      const now = new Date().toLocaleString('en-US');
      setDbState(prev => ({
        ...prev,
        googleSheetConfig: {
          ...prev.googleSheetConfig,
          lastSyncedAt: now
        }
      }));

      setSyncStatusMessage(`Successfully synced ${res.totalUpdatedCells} cells at ${now}`);
      return res.totalUpdatedCells;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      setSyncStatusMessage(`Sync error: ${message}`);
      throw error;
    } finally {
      setIsSyncingGoogleSheet(false);
    }
  };

  const setGoogleSpreadsheetId = (id: string) => {
    const cleanId = id.trim();
    const url = cleanId.startsWith('http') 
      ? cleanId 
      : `https://docs.google.com/spreadsheets/d/${cleanId}/edit`;
    
    // Extract ID if full URL was pasted
    let finalId = cleanId;
    const match = cleanId.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (match) {
      finalId = match[1];
    }

    setDbState(prev => ({
      ...prev,
      googleSheetConfig: {
        ...prev.googleSheetConfig,
        spreadsheetId: finalId,
        spreadsheetUrl: url
      }
    }));
  };

  // Sequential ID & Certificate Number Generators (membership starts from 001; other trackers from 0001)
  const getNextMemberIds = async (): Promise<{ memberId: string; certificateSerial: string }> => {
    const counters = loadSequenceCounters();
    const maxMemberSeq = extractMaxSequence(
      mergedMemberships.map((m) => m.memberId),
      /^ACT-MEM-\d{4}-(\d+)$/i
    );
    const maxCertSeq = extractMaxSequence(
      mergedMemberships.map((m) => m.certificateSerial),
      /^CERT-BD-ACT-(\d+)$/i
    );
    const candidateStart = Math.max(counters.member, maxMemberSeq, maxCertSeq) + 1;
    const resolvedSeq = await findNextAvailableMemberSequence(candidateStart);
    saveSequenceCounters({
      ...loadSequenceCounters(),
      member: resolvedSeq,
    });
    const suffix = formatSequenceNumber(resolvedSeq, 3);
    return {
      memberId: `ACT-MEM-2026-${suffix}`,
      certificateSerial: `CERT-BD-ACT-${suffix}`,
    };
  };

  const getNextDonationReceiptNo = (): string => {
    const counters = loadSequenceCounters();
    const maxDonationSeq = extractMaxSequence(
      mergedDonations.map((d) => d.receiptNo),
      /^ACT-DON-(\d+)$/i
    );
    const nextSeq = Math.max(counters.donation, maxDonationSeq) + 1;
    saveSequenceCounters({
      ...counters,
      donation: nextSeq,
    });
    return `ACT-DON-${formatSequenceNumber(nextSeq)}`;
  };

  const getNextBuildingCertNo = (): string => {
    const counters = loadSequenceCounters();
    const maxBuildingSeq = extractMaxSequence(
      mergedDonations.map((d) => d.receiptNo),
      /^ACT-BLD-CERT-(\d+)$/i
    );
    const nextSeq = Math.max(counters.buildingCert, maxBuildingSeq) + 1;
    saveSequenceCounters({
      ...counters,
      buildingCert: nextSeq,
    });
    return `ACT-BLD-CERT-${formatSequenceNumber(nextSeq)}`;
  };

  const getNextGiftCardIds = (amountUSD: number): { voucherCode: string; certificateNumber: string } => {
    const counters = loadSequenceCounters();
    const maxCardSeq = extractMaxSequence(
      dbState.giftCards.map((c) => c.certificateNumber),
      /^ACT-GIFT-CERT-\d{4}-(\d+)$/i
    );
    const maxDonationGiftSeq = extractMaxSequence(
      mergedDonations.map((d) => d.receiptNo),
      /^ACT-GIFT-CERT-\d{4}-(\d+)$/i
    );
    const nextSeq = Math.max(counters.giftCard, maxCardSeq, maxDonationGiftSeq) + 1;
    saveSequenceCounters({
      ...counters,
      giftCard: nextSeq,
    });
    const suffix = formatSequenceNumber(nextSeq);
    return {
      voucherCode: `ACT-GIFT-${amountUSD}-${suffix}`,
      certificateNumber: `ACT-GIFT-CERT-2026-${suffix}`,
    };
  };

  const getNextVolunteerId = (): string => {
    const counters = loadSequenceCounters();
    const maxVolSeq = extractMaxSequence(
      mergedVolunteers.map((v) => v.volunteerId),
      /^ACT-VOL-\d{4}-(\d+)$/i
    );
    const nextSeq = Math.max(counters.volunteer, maxVolSeq) + 1;
    saveSequenceCounters({
      ...counters,
      volunteer: nextSeq,
    });
    return `ACT-VOL-2026-${formatSequenceNumber(nextSeq)}`;
  };

  // Operational Database Mutators (persists to Cloud Firestore, local storage & Google Sheet if configured)
  const addDonationRecord = (donation: Omit<DonationRecord, 'id'>) => {
    const record: DonationRecord = {
      ...donation,
      id: `don-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
    };
    setDbState(prev => ({
      ...prev,
      donations: [record, ...prev.donations]
    }));

    saveDonationToFirestore(record).catch((err) => {
      setFirestoreError(err instanceof Error ? err.message : 'Failed to save donation to Cloud Firestore');
    });

    // Background auto-append to Google Sheet
    if (googleAccessToken && dbState.googleSheetConfig.spreadsheetId) {
      appendRowToGoogleSheet(googleAccessToken, dbState.googleSheetConfig.spreadsheetId, 'Donations_Pledges', [
        record.receiptNo,
        record.date,
        record.donorName,
        record.donorEmail || '',
        record.donorPhone || '',
        record.amountBDT,
        record.campaignTitle,
        record.paymentMethod || 'Online',
        record.status || 'Verified',
        record.isAnonymous ? 'Yes' : 'No'
      ]);
    }
  };

  const addMemberRecord = async (member: MemberRecord): Promise<MemberRecord> => {
    setDbState(prev => ({
      ...prev,
      memberships: [member, ...prev.memberships]
    }));

    let finalMember = member;
    try {
      const resolved = await saveMembershipToFirestore(member);
      if (resolved.memberId !== member.memberId || resolved.certificateSerial !== member.certificateSerial) {
        finalMember = {
          ...member,
          memberId: resolved.memberId,
          certificateSerial: resolved.certificateSerial,
        };
        setDbState(prev => ({
          ...prev,
          memberships: prev.memberships.map(m =>
            m.memberId === member.memberId ? finalMember : m
          )
        }));
        const resolvedSeq = extractMaxSequence([resolved.memberId], /^ACT-MEM-\d{4}-(\d+)$/i);
        if (resolvedSeq > 0) {
          const c = loadSequenceCounters();
          if (resolvedSeq > c.member) {
            saveSequenceCounters({ ...c, member: resolvedSeq });
          }
        }
      }
    } catch (err) {
      setFirestoreError(err instanceof Error ? err.message : 'Failed to save membership to Cloud Firestore');
    }

    if (googleAccessToken && dbState.googleSheetConfig.spreadsheetId) {
      appendRowToGoogleSheet(googleAccessToken, dbState.googleSheetConfig.spreadsheetId, 'Lifetime_Memberships', [
        finalMember.memberId,
        finalMember.certificateSerial,
        finalMember.fullName,
        finalMember.email,
        finalMember.phone,
        finalMember.district,
        finalMember.occupation,
        finalMember.bloodGroup,
        finalMember.membershipFeeBDT,
        finalMember.registrationDate,
        finalMember.status
      ]);
    }

    return finalMember;
  };

  const addVolunteerRecord = async (volunteer: VolunteerRegistration): Promise<VolunteerRegistration> => {
    const volunteerWithStatus: VolunteerRegistration = {
      ...volunteer,
      status: volunteer.status || 'Verified',
    };
    setDbState(prev => ({
      ...prev,
      volunteers: [volunteerWithStatus, ...prev.volunteers]
    }));

    let finalVolunteer = volunteerWithStatus;
    try {
      const resolvedId = await saveVolunteerToFirestore(volunteerWithStatus);
      if (resolvedId !== volunteerWithStatus.volunteerId) {
        finalVolunteer = { ...volunteerWithStatus, volunteerId: resolvedId };
        setDbState(prev => ({
          ...prev,
          volunteers: prev.volunteers.map(v =>
            v.volunteerId === volunteerWithStatus.volunteerId ? finalVolunteer : v
          )
        }));
        const resolvedSeq = extractMaxSequence([resolvedId], /^ACT-VOL-\d{4}-(\d+)$/i);
        if (resolvedSeq > 0) {
          const c = loadSequenceCounters();
          if (resolvedSeq > c.volunteer) {
            saveSequenceCounters({ ...c, volunteer: resolvedSeq });
          }
        }
      }
    } catch (err) {
      setFirestoreError(err instanceof Error ? err.message : 'Failed to save volunteer to Cloud Firestore');
    }

    if (googleAccessToken && dbState.googleSheetConfig.spreadsheetId) {
      appendRowToGoogleSheet(googleAccessToken, dbState.googleSheetConfig.spreadsheetId, 'Volunteer_Corps', [
        finalVolunteer.volunteerId,
        finalVolunteer.fullName,
        finalVolunteer.email,
        finalVolunteer.phone,
        finalVolunteer.district,
        finalVolunteer.primaryExpertise,
        finalVolunteer.secondarySkills || '',
        Array.isArray(finalVolunteer.selectedFocusAreas) ? finalVolunteer.selectedFocusAreas.join('; ') : finalVolunteer.selectedFocusAreas,
        finalVolunteer.availability,
        finalVolunteer.joinedDate,
        finalVolunteer.motivationNote || ''
      ]);
    }

    return finalVolunteer;
  };

  // Cloud Firestore Admin CRUD Actions
  const updateVolunteerRecordStatus = async (volunteerId: string, status: 'Active' | 'Pending' | 'Verified') => {
    setDbState(prev => ({
      ...prev,
      volunteers: prev.volunteers.map(v => v.volunteerId === volunteerId ? { ...v, status } : v)
    }));
    if (isFirestoreAdmin && firestoreVolunteers.some(v => v.volunteerId === volunteerId)) {
      await updateVolunteerStatusInFirestore(volunteerId, status);
    }
  };

  const updateMembershipRecordStatus = async (memberId: string, status: MemberRecord['status']) => {
    setDbState(prev => ({
      ...prev,
      memberships: prev.memberships.map(m => m.memberId === memberId ? { ...m, status } : m)
    }));
    if (isFirestoreAdmin && firestoreMemberships.some(m => m.memberId === memberId)) {
      await updateMembershipStatusInFirestore(memberId, status);
    }
  };

  const updateDonationRecordStatus = async (donationId: string, status: 'Pending' | 'Verified') => {
    setDbState(prev => ({
      ...prev,
      donations: prev.donations.map(d => d.id === donationId ? { ...d, status } : d)
    }));
    if (isFirestoreAdmin && firestoreDonations.some(d => d.id === donationId)) {
      await updateDonationStatusInFirestore(donationId, status);
    }
  };

  const deleteVolunteerRecord = async (volunteerId: string) => {
    setDbState(prev => ({
      ...prev,
      volunteers: prev.volunteers.filter(v => v.volunteerId !== volunteerId)
    }));
    if (isFirestoreAdmin && firestoreVolunteers.some(v => v.volunteerId === volunteerId)) {
      await deleteVolunteerInFirestore(volunteerId);
    }
  };

  const deleteMembershipRecord = async (memberId: string) => {
    setDbState(prev => ({
      ...prev,
      memberships: prev.memberships.filter(m => m.memberId !== memberId)
    }));
    if (isFirestoreAdmin && firestoreMemberships.some(m => m.memberId === memberId)) {
      await deleteMembershipInFirestore(memberId);
    }
  };

  const deleteDonationRecord = async (donationId: string) => {
    setDbState(prev => ({
      ...prev,
      donations: prev.donations.filter(d => d.id !== donationId)
    }));
    if (isFirestoreAdmin && firestoreDonations.some(d => d.id === donationId)) {
      await deleteDonationInFirestore(donationId);
    }
  };

  const syncLocalDatabaseToFirestore = async (): Promise<number> => {
    setIsSyncingFirestore(true);
    setFirestoreError(null);
    try {
      const count = await syncLocalRecordsToFirestore({
        volunteers: dbState.volunteers,
        memberships: dbState.memberships,
        donations: dbState.donations,
      });
      return count;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to sync records to Cloud Firestore';
      setFirestoreError(msg);
      throw err;
    } finally {
      setIsSyncingFirestore(false);
    }
  };

  const addGiftCardRecord = (card: PurchasedGiftCard) => {
    setDbState(prev => ({
      ...prev,
      giftCards: [card, ...prev.giftCards]
    }));

    if (googleAccessToken && dbState.googleSheetConfig.spreadsheetId) {
      appendRowToGoogleSheet(googleAccessToken, dbState.googleSheetConfig.spreadsheetId, 'Gift_Certificates', [
        card.certificateNumber,
        card.voucherCode,
        card.tierName,
        card.amountUSD,
        card.approxBDT,
        card.charitableCause,
        card.causePillar,
        card.purchaserName,
        card.purchaserEmail,
        card.recipientName,
        card.recipientEmail,
        card.datePurchased
      ]);
    }
  };

  const addSubscriberRecord = (email: string, source = 'Website') => {
    const newSub: SubscriberRecord = {
      id: `sub-${Date.now()}`,
      email: email.trim().toLowerCase(),
      subscribedAt: new Date().toISOString().split('T')[0],
      source
    };
    setDbState(prev => ({
      ...prev,
      subscribers: [newSub, ...prev.subscribers.filter(s => s.email !== newSub.email)]
    }));

    if (googleAccessToken && dbState.googleSheetConfig.spreadsheetId) {
      appendRowToGoogleSheet(googleAccessToken, dbState.googleSheetConfig.spreadsheetId, 'Newsletter_Subscribers', [
        newSub.id,
        newSub.email,
        newSub.subscribedAt,
        newSub.source
      ]);
    }
  };

  // CSV Engine Actions
  const downloadTableCsv = (tableName: CsvTableType) => {
    const timestamp = new Date().toISOString().split('T')[0];
    switch (tableName) {
      case 'donations':
        downloadCsvFile(`Afzal_Trust_Donations_${timestamp}.csv`, exportDonationsToCsv(mergedDonations));
        break;
      case 'memberships':
        downloadCsvFile(`Afzal_Trust_Memberships_${timestamp}.csv`, exportMembershipsToCsv(mergedMemberships));
        break;
      case 'volunteers':
        downloadCsvFile(`Afzal_Trust_Volunteers_${timestamp}.csv`, exportVolunteersToCsv(mergedVolunteers));
        break;
      case 'giftCards':
        downloadCsvFile(`Afzal_Trust_GiftCards_${timestamp}.csv`, exportGiftCardsToCsv(dbState.giftCards));
        break;
      case 'subscribers':
        downloadCsvFile(`Afzal_Trust_Subscribers_${timestamp}.csv`, exportSubscribersToCsv(dbState.subscribers));
        break;
      case 'pillars':
        downloadCsvFile(`Afzal_Trust_${content.pillars.length}_Pillars_${timestamp}.csv`, exportPillarsToCsv(content.pillars));
        break;
      case 'campaigns':
        downloadCsvFile(`Afzal_Trust_Campaigns_${timestamp}.csv`, exportCampaignsToCsv(content.campaigns));
        break;
      case 'notices':
        downloadCsvFile(`Afzal_Trust_Notices_${timestamp}.csv`, exportNoticesToCsv(content.notices));
        break;
      case 'all': {
        // Multi-table combined CSV archive
        const parts = [
          '=== AFZAL CHARITABLE TRUST MASTER DATABASE ===',
          `Generated: ${new Date().toLocaleString()}`,
          '',
          '--- TABLE: DONATIONS & PLEDGES ---',
          exportDonationsToCsv(mergedDonations),
          '',
          '--- TABLE: LIFETIME MEMBERSHIPS ---',
          exportMembershipsToCsv(mergedMemberships),
          '',
          '--- TABLE: VOLUNTEER CORPS ---',
          exportVolunteersToCsv(mergedVolunteers),
          '',
          '--- TABLE: CHARITABLE GIFT CARDS ---',
          exportGiftCardsToCsv(dbState.giftCards),
          '',
          '--- TABLE: SUBSCRIBERS ---',
          exportSubscribersToCsv(dbState.subscribers),
          '',
          `--- TABLE: ${content.pillars.length} CORE PILLARS ---`,
          exportPillarsToCsv(content.pillars)
        ];
        downloadCsvFile(`Afzal_Trust_Complete_Database_${timestamp}.csv`, parts.join('\r\n'));
        break;
      }
    }
  };

  const importTableCsv = (tableName: CsvTableType, csvContent: string): { success: boolean; count: number; message: string } => {
    try {
      const parsedRows = parseCsv(csvContent);
      if (parsedRows.length <= 1) {
        return { success: false, count: 0, message: 'CSV file is empty or contains only header row.' };
      }

      const dataRows = parsedRows.slice(1);

      if (tableName === 'donations') {
        const imported: DonationRecord[] = dataRows.map((r, i) => ({
          id: `don-csv-${Date.now()}-${i}`,
          receiptNo: r[0] || getNextDonationReceiptNo(),
          date: r[1] || new Date().toLocaleDateString('en-US'),
          donorName: r[2] || 'Supporter',
          donorEmail: r[3] || undefined,
          donorPhone: r[4] || undefined,
          amountBDT: parseInt(r[5] || '0', 10) || 1000,
          campaignTitle: r[6] || 'General Relief Fund',
          paymentMethod: r[7] || 'bKash Pay',
          status: r[8] || 'Verified',
          isAnonymous: r[9]?.toLowerCase() === 'yes'
        }));
        setDbState(prev => ({ ...prev, donations: [...imported, ...prev.donations] }));
        return { success: true, count: imported.length, message: `Successfully imported ${imported.length} donation records.` };
      }

      if (tableName === 'memberships') {
        const baseCounters = loadSequenceCounters();
        let nextMemSeq = Math.max(
          baseCounters.member,
          extractMaxSequence(mergedMemberships.map((m) => m.memberId), /^ACT-MEM-\d{4}-(\d+)$/i),
          extractMaxSequence(mergedMemberships.map((m) => m.certificateSerial), /^CERT-BD-ACT-(\d+)$/i)
        );
        const imported: MemberRecord[] = dataRows.map((r) => {
          const hasExplicitMemberId = Boolean(r[0]?.trim());
          const hasExplicitCertSerial = Boolean(r[1]?.trim());
          if (!hasExplicitMemberId || !hasExplicitCertSerial) {
            nextMemSeq += 1;
          }
          const suffix = formatSequenceNumber(Math.max(1, nextMemSeq), 3);
          const isCompactSheetRow = r.length <= 11;
          const rawValidUntil = isCompactSheetRow ? 'Lifetime Member' : (r[10] || 'Lifetime Member');
          const rawPaymentMethod = isCompactSheetRow ? 'bKash' : (r[11] || 'bKash');
          const rawStatus = isCompactSheetRow ? r[10] : r[12];
          return {
            memberId: r[0] || `ACT-MEM-2026-${suffix}`,
            certificateSerial: r[1] || `CERT-BD-ACT-${suffix}`,
            fullName: r[2] || 'Member',
            email: r[3] || 'member@example.com',
            phone: r[4] || '+880 1711 000000',
            district: r[5] || 'Dhaka',
            occupation: r[6] || 'Professional',
            bloodGroup: r[7] || 'B+',
            membershipFeeBDT: parseInt(r[8] || '250', 10) || 250,
            registrationDate: r[9] || new Date().toLocaleDateString('en-US'),
            validUntil: rawValidUntil,
            paymentMethod: rawPaymentMethod,
            status: (['Active', 'Pending', 'Verified'].includes(rawStatus) ? (rawStatus as 'Active' | 'Pending' | 'Verified') : 'Verified')
          };
        });
        saveSequenceCounters({ ...baseCounters, member: nextMemSeq });
        setDbState(prev => ({ ...prev, memberships: [...imported, ...prev.memberships] }));
        return { success: true, count: imported.length, message: `Successfully imported ${imported.length} lifetime member records.` };
      }

      if (tableName === 'subscribers') {
        const imported: SubscriberRecord[] = dataRows.map((r, i) => ({
          id: `sub-csv-${Date.now()}-${i}`,
          email: r[1] || r[0] || '',
          subscribedAt: r[2] || new Date().toISOString().split('T')[0],
          source: r[3] || 'CSV Import'
        })).filter(s => s.email.includes('@'));
        setDbState(prev => ({ ...prev, subscribers: [...imported, ...prev.subscribers] }));
        return { success: true, count: imported.length, message: `Successfully imported ${imported.length} email subscribers.` };
      }

      return { success: false, count: 0, message: `Import not supported for ${tableName}.` };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return { success: false, count: 0, message: `Error parsing CSV: ${message}` };
    }
  };

  // Section Updaters
  const updateGeneral = (data: Partial<GeneralContent>) => {
    setContent(prev => {
      const merged = { ...prev.general, ...data };
      if (data.hqAddress !== undefined && data.address === undefined) {
        merged.address = data.hqAddress;
      } else if (data.address !== undefined && data.hqAddress === undefined) {
        merged.hqAddress = data.address;
      }
      if (data.trustDeedReg !== undefined && data.regNumber === undefined) {
        merged.regNumber = data.trustDeedReg;
      } else if (data.regNumber !== undefined && data.trustDeedReg === undefined) {
        merged.trustDeedReg = data.regNumber;
      }
      if (data.hotlinePhone !== undefined && data.phone === undefined) {
        merged.phone = data.hotlinePhone;
      } else if (data.phone !== undefined && data.hotlinePhone === undefined) {
        merged.hotlinePhone = data.phone;
      }
      return {
        ...prev,
        lastUpdated: new Date().toISOString(),
        general: merged
      };
    });
  };

  const updateHero = (data: Partial<HeroContent>) => {
    const normalized = data.imageSrc !== undefined ? { ...data, imageSrc: resolveAssetUrl(data.imageSrc, '') } : data;
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      hero: { ...prev.hero, ...normalized }
    }));
  };

  const updateMissionVision = (data: Partial<MissionVisionContent>) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      missionVision: { ...prev.missionVision, ...data }
    }));
  };

  const updatePillars = (pillars: Pillar[]) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      pillars
    }));
  };

  const updatePillar = (id: string, updatedPillar: Partial<Pillar>) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      pillars: prev.pillars.map(p => p.id === id ? { ...p, ...updatedPillar } : p)
    }));
  };

  const addPillar = (pillar: Pillar) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      pillars: [...prev.pillars, pillar]
    }));
  };

  const deletePillar = (id: string) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      pillars: prev.pillars.filter(p => p.id !== id)
    }));
  };

  const updateBuildingProject = (data: Partial<BuildingProjectContent>) => {
    const normalized = data.imageSrc !== undefined ? { ...data, imageSrc: resolveAssetUrl(data.imageSrc, '') } : data;
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      buildingProject: { ...prev.buildingProject, ...normalized }
    }));
  };

  const updateCampaigns = (campaigns: Campaign[]) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      campaigns
    }));
  };

  const updateCampaign = (id: string, updatedCampaign: Partial<Campaign>) => {
    const normalized = updatedCampaign.image !== undefined ? { ...updatedCampaign, image: resolveAssetUrl(updatedCampaign.image, '') } : updatedCampaign;
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      campaigns: prev.campaigns.map(c => c.id === id ? { ...c, ...normalized } : c)
    }));
  };

  const addCampaign = (campaign: Campaign) => {
    const normalized: Campaign = {
      ...campaign,
      image: resolveAssetUrl(campaign.image, IMAGES.projectWinterPovertyAid)
    };
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      campaigns: [normalized, ...prev.campaigns]
    }));
  };

  const deleteCampaign = (id: string) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      campaigns: prev.campaigns.filter(c => c.id !== id)
    }));
  };

  const updateNotices = (notices: Notice[]) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      notices
    }));
  };

  const updateNotice = (id: string, updatedNotice: Partial<Notice>) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      notices: prev.notices.map(n => n.id === id ? { ...n, ...updatedNotice } : n)
    }));
  };

  const addNotice = (notice: Notice) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      notices: [notice, ...prev.notices]
    }));
  };

  const deleteNotice = (id: string) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      notices: prev.notices.filter(n => n.id !== id)
    }));
  };

  const updateGiftCards = (tiers: GiftCardTier[]) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      giftCards: tiers
    }));
  };

  const updateGiftCard = (id: string, updatedTier: Partial<GiftCardTier>) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      giftCards: prev.giftCards.map(g => g.id === id ? { ...g, ...updatedTier } : g)
    }));
  };

  const updateTaxBenefits = (data: Partial<TaxBenefitsContent>) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      taxBenefits: { ...prev.taxBenefits, ...data }
    }));
  };

  const updateGallery = (photos: GalleryPhoto[]) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      gallery: photos
    }));
  };

  const updateGalleryPhoto = (id: string, updatedPhoto: Partial<GalleryPhoto>) => {
    const normalized = updatedPhoto.imageSrc !== undefined ? { ...updatedPhoto, imageSrc: resolveAssetUrl(updatedPhoto.imageSrc, '') } : updatedPhoto;
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      gallery: prev.gallery.map(p => p.id === id ? { ...p, ...normalized } : p)
    }));
  };

  const addGalleryPhoto = (photo: GalleryPhoto) => {
    const normalized: GalleryPhoto = {
      ...photo,
      imageSrc: resolveAssetUrl(photo.imageSrc, IMAGES.heroCommunityEmpowerment)
    };
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      gallery: [normalized, ...prev.gallery]
    }));
  };

  const deleteGalleryPhoto = (id: string) => {
    setContent(prev => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      gallery: prev.gallery.filter(p => p.id !== id)
    }));
  };

  // Backup & Restore
  const exportContentJson = (): string => {
    return JSON.stringify(content, null, 2);
  };

  const importContentJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') return false;
      const mergedGeneral = {
        ...DEFAULT_SITE_CONTENT.general,
        ...parsed.general,
        logoSrc: resolveAssetUrl(parsed.general?.logoSrc, TRUST_LOGO_SRC)
      };
      const mergedHero = {
        ...DEFAULT_SITE_CONTENT.hero,
        ...parsed.hero,
        imageSrc: resolveAssetUrl(parsed.hero?.imageSrc, IMAGES.heroCommunityEmpowerment)
      };
      const mergedBuilding = {
        ...DEFAULT_SITE_CONTENT.buildingProject,
        ...parsed.buildingProject,
        imageSrc: resolveAssetUrl(parsed.buildingProject?.imageSrc, IMAGES.buildingOrphanageWidows)
      };
      const mergedCampaigns = Array.isArray(parsed.campaigns)
        ? parsed.campaigns.map((c: Campaign) => ({ ...c, image: resolveAssetUrl(c.image, IMAGES.projectWinterPovertyAid) }))
        : DEFAULT_SITE_CONTENT.campaigns;
      const mergedGallery = Array.isArray(parsed.gallery)
        ? parsed.gallery.map((p: GalleryPhoto) => ({ ...p, imageSrc: resolveAssetUrl(p.imageSrc, IMAGES.heroCommunityEmpowerment) }))
        : DEFAULT_SITE_CONTENT.gallery;

      const merged: SiteContent = {
        ...DEFAULT_SITE_CONTENT,
        ...parsed,
        lastUpdated: new Date().toISOString(),
        general: mergedGeneral,
        hero: mergedHero,
        missionVision: { ...DEFAULT_SITE_CONTENT.missionVision, ...parsed.missionVision },
        buildingProject: mergedBuilding,
        campaigns: mergedCampaigns,
        gallery: mergedGallery,
        taxBenefits: { ...DEFAULT_SITE_CONTENT.taxBenefits, ...parsed.taxBenefits }
      };
      setContent(merged);
      return true;
    } catch (e) {
      console.error('Failed to import JSON content:', e);
      return false;
    }
  };

  const resetToDefaults = () => {
    setContent({
      ...DEFAULT_SITE_CONTENT,
      lastUpdated: new Date().toISOString()
    });
  };

  return (
    <ContentContext.Provider value={{
      content,
      updateGeneral,
      updateHero,
      updateMissionVision,
      updatePillars,
      updatePillar,
      addPillar,
      deletePillar,
      updateBuildingProject,
      updateCampaigns,
      updateCampaign,
      addCampaign,
      deleteCampaign,
      updateNotices,
      updateNotice,
      addNotice,
      deleteNotice,
      updateGiftCards,
      updateGiftCard,
      updateTaxBenefits,
      updateGallery,
      updateGalleryPhoto,
      addGalleryPhoto,
      deleteGalleryPhoto,
      exportContentJson,
      importContentJson,
      resetToDefaults,

      // Operational Database State
      donations: mergedDonations,
      memberships: mergedMemberships,
      volunteers: mergedVolunteers,
      giftCards: dbState.giftCards,
      subscribers: dbState.subscribers,
      publicDonors,
      addDonationRecord,
      addMemberRecord,
      addVolunteerRecord,
      addGiftCardRecord,
      addSubscriberRecord,
      getNextMemberIds,
      getNextDonationReceiptNo,
      getNextBuildingCertNo,
      getNextGiftCardIds,
      getNextVolunteerId,

      // Cloud Firestore Database Engine
      authReady,
      firestoreConnected,
      isFirestoreAdmin,
      isSyncingFirestore,
      firestoreError,
      updateVolunteerRecordStatus,
      updateMembershipRecordStatus,
      updateDonationRecordStatus,
      deleteVolunteerRecord,
      deleteMembershipRecord,
      deleteDonationRecord,
      syncLocalDatabaseToFirestore,

      // CSV Engine
      downloadTableCsv,
      importTableCsv,

      // Google Sheets
      googleUser,
      googleAccessToken,
      googleSheetConfig: dbState.googleSheetConfig,
      isSyncingGoogleSheet,
      syncStatusMessage,
      connectGoogleAccount,
      disconnectGoogleAccount,
      createAndSyncGoogleSpreadsheet,
      syncNowToGoogleSheet,
      setGoogleSpreadsheetId,

      // Admin & Editing State
      isAdminLoggedIn,
      loginAdmin,
      logoutAdmin,
      isAdminPanelOpen,
      setIsAdminPanelOpen,
      isLoginModalOpen,
      setIsLoginModalOpen,
      activeAdminTab,
      setActiveAdminTab,
      openAdminTab,
      openAdminPanel
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = (): ContentContextType => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
