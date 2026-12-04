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

const ASSET_FILENAME_MAP: Record<string, string> = {
  'building_orphanage_widows_1791220922823.jpg': buildingOrphanageWidows,
  'hero_community_empowerment_1791208356769.jpg': heroCommunityEmpowerment,
  'hero_humanitarian_bangladesh_1791220911416.jpg': heroHumanitarianBangladesh,
  'medical_camp_bangladesh_1791220934334.jpg': medicalCampBangladesh,
  'orphanage_widows_building_1791209984914.jpg': orphanageWidowsBuilding,
  'project_medical_relief_1791208375776.jpg': projectMedicalRelief,
  'project_vocational_skills_1791208393498.jpg': projectVocationalSkills,
  'project_winter_poverty_aid_1791208410622.jpg': projectWinterPovertyAid,
  'trust_emblem_logo_1791220901781.jpg': trustEmblemLogo,
  'trust_logo_est_2026_1791221984888.jpg': trustLogoEst2026,
  'trust_official_logo_1791209319086.jpg': trustOfficialLogo,
  'vocational_training_center_1791220945792.jpg': vocationalTrainingCenter,
  'winter_poverty_aid_1791220961101.jpg': winterPovertyAid,
};

/**
 * Resolves any legacy `/src/assets/images/<filename>` string (from localStorage, CMS, or JSON backup)
 * to the Vite-bundled asset URL so images work in both dev and production builds.
 */
export function resolveAssetUrl(src: string | undefined | null, fallback = ''): string {
  if (!src || typeof src !== 'string') return fallback;
  const trimmed = src.trim();
  if (!trimmed) return fallback;

  // Match either `/src/assets/images/<file>` or `src/assets/images/<file>`
  const match = trimmed.match(/assets\/images\/([^/?#]+)$/i);
  if (match && ASSET_FILENAME_MAP[match[1]]) {
    return ASSET_FILENAME_MAP[match[1]];
  }

  return trimmed;
}
