import type { RawDecathlonProduct } from './raw-product.ts';
import type { Product, ProductProfile, ProductSpec } from './product.model.ts';

const IGNORED_SPEC_VALUES = new Set(['non concerné', 'non concerne']);

/** Heuristic used to pick the layout. Keep it pure & unit-tested. */
export function detectProfile(raw: RawDecathlonProduct): ProductProfile {
  const isEquipment =
    raw.parentProductNatureLabel?.toUpperCase() === 'MATERIEL';
  const weightKg = parseFloat(
    raw.communicationWeight?.replace(',', '.') ?? '0',
  );
  const levels = raw.structurationValues
    .filter((s) => s.structurationTypeLabel === 'niveau de pratique')
    .map((s) => s.structurationValueLabel.toLowerCase());
  const isAdvanced = levels.some((l) => ['confirmé', 'expert'].includes(l));
  return isEquipment || weightKg > 2 || isAdvanced ? 'technical' : 'everyday';
}

export function normalizeProduct(raw: RawDecathlonProduct): Product {
  const [guaranteeYears, ...guaranteeRest] = raw.guarantee.split('\n');
  const specs: ProductSpec[] = raw.structurationValues
    .filter((s) => s.structurationTypeLabel !== 'niveau de pratique')
    .filter(
      (s) =>
        !IGNORED_SPEC_VALUES.has(
          s.structurationValueLabel.trim().toLowerCase(),
        ),
    )
    .map((s) => ({
      label: s.structurationTypeLabel,
      value: s.structurationValueLabel.trim(),
    }));

  return {
    id: raw.supermodelId,
    name: raw.webLabel,
    brand: raw.brandLabel,
    profile: detectProfile(raw),
    nature: raw.natureLabel,
    catchline: raw.catchline,
    designedFor: raw.designedFor,
    weight: raw.communicationWeight,
    guaranteeYears: Number(guaranteeYears) || 0,
    guaranteeDetails: guaranteeRest.join(' ').trim() || undefined,
    rating: { average: raw.reviews.notation, count: raw.reviews.count },
    benefits: raw.productBenefits.map((b) => ({
      label: b.productBenefitLabel,
      value: b.productBenefitValue,
    })),
    features: raw.functionalities.map((f) => ({
      label: f.functionalityTitle,
      value: f.functionalityValue,
    })),
    specs,
    practiceLevels: raw.structurationValues
      .filter((s) => s.structurationTypeLabel === 'niveau de pratique')
      .map((s) => s.structurationValueLabel),
    sports: raw.sports.map((s) => s.sportLabel),
    colors: raw.models.flatMap((m) =>
      m.colors.map((c) => ({ label: c.colorLabel, hex: c.colorHexa })),
    ),
    images: raw.models.flatMap(
      (m) => m.medias?.images?.product?.map((i) => i.url) ?? [],
    ),
    care: raw.maintenanceAdv,
    storage: raw.storageAdv,
    usageRestriction: raw.usageRestriction,
    manualUrl: raw.notice,
    labTests: raw.labTests,
    climateImpactKgCO2e: raw.climateImpactKgCO2e
      ? Number(raw.climateImpactKgCO2e.total)
      : undefined,
  };
}
