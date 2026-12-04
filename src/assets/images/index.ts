import buildingOrphanageWidows from './building_orphanage_widows_1791220922823.jpg';
import heroCommunityEmpowerment from './hero_community_empowerment_1791208356769.jpg';
import heroHumanitarianBangladesh from './hero_humanitarian_bangladesh_1791220911416.jpg';
import medicalCampBangladesh from './medical_camp_bangladesh_1791220934334.jpg';
import orphanageWidowsBuilding from './orphanage_widows_building_1791209984914.jpg';
import projectMedicalRelief from './project_medical_relief_1791208375776.jpg';
import projectVocationalSkills from './project_vocational_skills_1791208393498.jpg';
import projectWinterPovertyAid from './project_winter_poverty_aid_1791208410622.jpg';
import trustEmblemLogo from './trust_emblem_logo_1791220901781.jpg';
import trustLogoEst2026 from './trust_logo_est_2026_1791221984888.jpg';
import trustOfficialLogo from './trust_official_logo_1791209319086.jpg';
import vocationalTrainingCenter from './vocational_training_center_1791220945792.jpg';
import winterPovertyAid from './winter_poverty_aid_1791220961101.jpg';

export const IMAGES = {
  buildingOrphanageWidows,
  heroCommunityEmpowerment,
  heroHumanitarianBangladesh,
  medicalCampBangladesh,
  orphanageWidowsBuilding,
  projectMedicalRelief,
  projectVocationalSkills,
  projectWinterPovertyAid,
  trustEmblemLogo,
  trustLogoEst2026,
  trustOfficialLogo,
  vocationalTrainingCenter,
  winterPovertyAid,
} as const;

const ASSET_STEM_MAP: Array<[string, string]> = [
  ['building_orphanage_widows_1791220922823', buildingOrphanageWidows],
  ['hero_community_empowerment_1791208356769', heroCommunityEmpowerment],
  ['hero_humanitarian_bangladesh_1791220911416', heroHumanitarianBangladesh],
  ['medical_camp_bangladesh_1791220934334', medicalCampBangladesh],
  ['orphanage_widows_building_1791209984914', orphanageWidowsBuilding],
  ['project_medical_relief_1791208375776', projectMedicalRelief],
  ['project_vocational_skills_1791208393498', projectVocationalSkills],
  ['project_winter_poverty_aid_1791208410622', projectWinterPovertyAid],
  ['trust_emblem_logo_1791220901781', trustEmblemLogo],
  ['trust_logo_est_2026_1791221984888', trustLogoEst2026],
  ['trust_official_logo_1791209319086', trustOfficialLogo],
  ['vocational_training_center_1791220945792', vocationalTrainingCenter],
  ['winter_poverty_aid_1791220961101', winterPovertyAid],
];

/**
 * Resolves any legacy `/src/assets/images/<filename>`, bare filename,
 * or stale Vite hashed `/assets/<stem>-<hash>.jpg` string (from localStorage or JSON backup)
 * to the current Vite-bundled asset URL so images work in both dev and production builds.
 */
export function resolveAssetUrl(src: string | undefined | null, fallback = ''): string {
  if (!src || typeof src !== 'string') return fallback;
  const trimmed = src.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  const normalizedPath = trimmed.replace(/\\/g, '/').split(/[?#]/)[0];
  const fileName = normalizedPath.split('/').pop()?.toLowerCase() || '';

  for (const [stem, bundledUrl] of ASSET_STEM_MAP) {
    if (fileName === `${stem}.jpg` || fileName.startsWith(`${stem}-`)) {
      return bundledUrl;
    }
  }

  return trimmed;
}

/**
 * Prevents broken image icons by swapping to a guaranteed bundled fallback once if loading fails.
 */
export function applyImageFallback(
  img: HTMLImageElement,
  fallback: string = heroCommunityEmpowerment
): void {
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  if (fallback && img.src !== fallback) {
    img.src = fallback;
  }
}
