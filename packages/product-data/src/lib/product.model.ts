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

export interface Product {
  id: string;
  name: string;
  brand: string;
  profile: ProductProfile;
  nature: string;
  catchline: string;
  designedFor: string;
  weight: string;
  guaranteeYears: number;
  guaranteeDetails?: string;
  rating: { average: number; count: number };
  benefits: ProductSpec[];
  features: ProductSpec[];
  specs: ProductSpec[];
  practiceLevels: string[];
  sports: string[];
  colors: { label: string; hex: string }[];
  images: string[];
  care?: string;
  storage?: string;
  usageRestriction?: string;
  manualUrl?: string;
  labTests?: string;
  climateImpactKgCO2e?: number;
}
