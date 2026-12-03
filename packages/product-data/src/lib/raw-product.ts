/**
 * Subset of the raw Decathlon product payload (see src/data/*.json).
 * Only the fields we actually consume are typed; add more as needed.
 */
export interface RawStructurationValue {
  structurationTypeLabel: string;
  structurationValueLabel: string;
}

export interface RawProductBenefit {
  productBenefitLabel: string;
  productBenefitValue: string;
}

export interface RawFunctionality {
  functionalityTitle: string;
  functionalityValue: string;
}

export interface RawSku {
  size?: string;
  price?: number;
  availableOnline?: boolean;
}

export interface RawModel {
  modelId: string;
  webLabel: string;
  composition?: string;
  sparePartsUrl?: string;
  skus?: RawSku[];
  colors: { colorLabel: string; colorHexa: string }[];
  medias?: { images?: { product?: { url: string }[] } };
}

export interface RawClimateImpact {
  total: string;
  production?: string;
  transport?: string;
  use?: string;
  endOfLife?: string;
}

export interface RawDecathlonProduct {
  supermodelId: string;
  webLabel: string;
  brandLabel: string;
  catchline: string;
  designedFor: string;
  natureLabel: string;
  parentProductNatureLabel: string;
  productNatureGroupLevel1: { id: string; label: string };
  communicationWeight: string;
  guarantee: string;
  labTests?: string;
  maintenanceAdv?: string;
  storageAdv?: string;
  usageRestriction?: string;
  notice?: string;
  climateImpactKgCO2e?: RawClimateImpact;
  careInstructions?: { id: string; name: string }[];
  careSymbols?: { careSymbolId: string; careSymbolLabel: string }[];
  reviews: { notation: number; count: number };
  productBenefits: RawProductBenefit[];
  functionalities: RawFunctionality[];
  structurationValues: RawStructurationValue[];
  sports: { sportLabel: string }[];
  models: RawModel[];
}
