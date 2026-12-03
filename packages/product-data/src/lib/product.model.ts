/**
 * Product "profile" drives the chameleon layout:
 * - `everyday`  : simple, low-commitment items (socks…) → packs, durability, quick buy
 * - `technical` : engaging equipment (gravel bike…) → geometry, components, workshop
 */
export type ProductProfile = 'everyday' | 'technical';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductOffer {
  price: number;
  previousPrice?: number;
  /** Rounded percentage, e.g. 15 for -15 %. */
  discountPercent?: number;
  currency: string;
  /** Items in one purchase unit (e.g. 3 for a pack of 3 pairs). */
  packQuantity: number;
  /** price / packQuantity, rounded to cents. */
  unitPrice: number;
}

export interface ProductVariant {
  modelId: string;
  label: string;
  color: { label: string; hex: string };
  image?: string;
}

export interface ProductSize {
  /** Size label as sold ("39/42", "M"…). */
  label: string;
  /** Finer labels this size covers (shoe sizes 39, 40, 41, 42…). */
  covers: string[];
  availableOnline: boolean;
  /** Number of physical stores holding stock (workshop pickup / try-on). */
  storesWithStock: number;
}

/** Height range (cm) for frame sizes, parsed from Decathlon's size advice. */
export interface HeightRange {
  size: string;
  minCm: number;
  maxCm: number;
}

export interface SizeGuide {
  kind: 'shoe-size' | 'rider-height';
  advice?: string;
  heightRanges: HeightRange[];
}

export interface SecondLife {
  guaranteeYears: number;
  guaranteeDetails?: string;
  sparePartsUrl?: string;
  /** 0–10, derived from guarantee, spare parts & care info. */
  repairabilityScore: number;
  climateImpactKgCO2e?: number;
  care?: string;
  storage?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  profile: ProductProfile;
  nature: string;
  catchline: string;
  designedFor: string;
  weight: string;
  url?: string;
  rating: { average: number; count: number };
  offer: ProductOffer;
  variants: ProductVariant[];
  sizes: ProductSize[];
  sizeGuide: SizeGuide;
  benefits: ProductSpec[];
  features: ProductSpec[];
  specs: ProductSpec[];
  practiceLevels: string[];
  sports: string[];
  images: string[];
  secondLife: SecondLife;
  usageRestriction?: string;
  manualUrl?: string;
  labTests?: string;
}
