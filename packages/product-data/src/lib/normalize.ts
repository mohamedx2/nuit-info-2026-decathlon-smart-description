import type { RawDecathlonProduct, RawSku } from './raw-product.ts';
import type {
  HeightRange,
  Product,
  ProductOffer,
  ProductProfile,
  ProductSize,
  ProductSpec,
  SecondLife,
  SizeGuide,
} from './product.model.ts';

const IGNORED_SPEC_VALUES = new Set(['non concerné', 'non concerne']);
const LEVEL_TYPE = 'niveau de pratique';
const DECATHLON_BASE_URL = 'https://www.decathlon.fr/';

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Heuristic used to pick the layout. Keep it pure & unit-tested. */
export function detectProfile(raw: RawDecathlonProduct): ProductProfile {
  const isEquipment =
    raw.parentProductNatureLabel?.toUpperCase() === 'MATERIEL';
  const weightKg = parseFloat(
    raw.communicationWeight?.replace(',', '.') ?? '0',
  );
  const levels = raw.structurationValues
    .filter((s) => s.structurationTypeLabel === LEVEL_TYPE)
    .map((s) => s.structurationValueLabel.toLowerCase());
  const isAdvanced = levels.some((l) => ['confirmé', 'expert'].includes(l));
  return isEquipment || weightKg > 2 || isAdvanced ? 'technical' : 'everyday';
}

export function buildOffer(skus: RawSku[]): ProductOffer {
  const ref = skus.find((s) => s.availability) ?? skus[0];
  const packQuantity =
    ref?.itemQuantity && ref.itemQuantity > 0 ? ref.itemQuantity : 1;
  const price = ref?.price ?? 0;
  const previousPrice =
    ref?.previousPrice && ref.previousPrice > price
      ? ref.previousPrice
      : undefined;
  return {
    price,
    previousPrice,
    discountPercent: previousPrice
      ? Math.round((1 - price / previousPrice) * 100)
      : undefined,
    currency: ref?.currency ?? 'EUR',
    packQuantity,
    unitPrice: round2(price / packQuantity),
  };
}

/** Merge SKUs of every model by size label, keeping the best availability. */
export function buildSizes(raw: RawDecathlonProduct): ProductSize[] {
  const bySize = new Map<string, ProductSize & { order: number }>();
  for (const sku of raw.models.flatMap((m) => m.skus)) {
    const covers = sku.sizeGroups?.flatMap((g) =>
      g.sizeGroupItems.map((i) => i.label),
    ) ?? [sku.size];
    const current = bySize.get(sku.size);
    bySize.set(sku.size, {
      label: sku.size,
      covers: current
        ? Array.from(new Set([...current.covers, ...covers]))
        : covers,
      availableOnline: (current?.availableOnline ?? false) || sku.availability,
      storesWithStock: Math.max(
        current?.storesWithStock ?? 0,
        sku.availableInStores?.length ?? 0,
      ),
      order: sku.sizeValueSortOrder ?? current?.order ?? bySize.size,
    });
  }
  return [...bySize.values()]
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      label: s.label,
      covers: s.covers,
      availableOnline: s.availableOnline,
      storesWithStock: s.storesWithStock,
    }));
}

/** Parses lines such as "M : 173 - 180 cm" from free-text size advice. */
export function parseHeightRanges(text: string): HeightRange[] {
  const ranges: HeightRange[] = [];
  for (const match of text.matchAll(
    /^\s*([A-Z0-9]{1,4})\s*:\s*(\d{3})\s*-\s*(\d{3})\s*cm/gm,
  )) {
    ranges.push({
      size: match[1],
      minCm: Number(match[2]),
      maxCm: Number(match[3]),
    });
  }
  return ranges;
}

export function buildSizeGuide(
  raw: RawDecathlonProduct,
  sizes: ProductSize[],
): SizeGuide {
  const advice = raw.functionalities.find((f) =>
    /taille/i.test(f.functionalityTitle),
  )?.functionalityValue;
  const heightRanges = advice ? parseHeightRanges(advice) : [];
  if (heightRanges.length > 0)
    return { kind: 'rider-height', advice, heightRanges };
  return {
    kind: sizes.some((s) => s.covers.length > 1) ? 'shoe-size' : 'rider-height',
    advice,
    heightRanges,
  };
}

export function buildSecondLife(raw: RawDecathlonProduct): SecondLife {
  const [years, ...rest] = raw.guarantee.split('\n');
  const guaranteeYears = Number(years) || 0;
  const sparePartsUrl = raw.models.find((m) => m.sparePartsUrl)?.sparePartsUrl;
  const score =
    Math.min(guaranteeYears, 5) + // up to 5 pts for warranty length
    (sparePartsUrl ? 2 : 0) +
    (raw.maintenanceAdv ? 1 : 0) +
    (raw.notice ? 1 : 0) +
    (/vie/i.test(raw.guarantee) ? 1 : 0); // lifetime frame warranty, etc.
  return {
    guaranteeYears,
    guaranteeDetails: rest.join(' ').trim() || undefined,
    sparePartsUrl: sparePartsUrl
      ? new URL(sparePartsUrl, DECATHLON_BASE_URL).toString()
      : undefined,
    repairabilityScore: Math.min(score, 10),
    climateImpactKgCO2e: raw.climateImpactKgCO2e
      ? round2(Number(raw.climateImpactKgCO2e.total))
      : undefined,
    care: raw.maintenanceAdv,
    storage: raw.storageAdv,
  };
}

export function normalizeProduct(raw: RawDecathlonProduct): Product {
  const specs: ProductSpec[] = raw.structurationValues
    .filter((s) => s.structurationTypeLabel !== LEVEL_TYPE)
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
  const sizes = buildSizes(raw);

  return {
    id: raw.supermodelId,
    name: raw.webLabel,
    brand: raw.brandLabel,
    profile: detectProfile(raw),
    nature: raw.natureLabel,
    catchline: raw.catchline,
    designedFor: raw.designedFor,
    weight: raw.communicationWeight,
    url: raw.url ? new URL(raw.url, DECATHLON_BASE_URL).toString() : undefined,
    rating: { average: raw.reviews.notation, count: raw.reviews.count },
    offer: buildOffer(raw.models.flatMap((m) => m.skus)),
    variants: raw.models.map((m) => ({
      modelId: m.modelId,
      label: m.webLabel,
      color: {
        label: m.colors[0]?.colorLabel ?? '',
        hex: m.colors[0]?.colorHexa ?? '#000000',
      },
      image: m.medias?.images?.product?.[0]?.url,
    })),
    sizes,
    sizeGuide: buildSizeGuide(raw, sizes),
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
      .filter((s) => s.structurationTypeLabel === LEVEL_TYPE)
      .map((s) => s.structurationValueLabel),
    sports: raw.sports.map((s) => s.sportLabel),
    images: raw.models.flatMap(
      (m) => m.medias?.images?.product?.map((i) => i.url) ?? [],
    ),
    secondLife: buildSecondLife(raw),
    usageRestriction: raw.usageRestriction,
    manualUrl: raw.notice,
    labTests: raw.labTests,
  };
}
