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

export interface RawSizeGroup {
  label: string;
  sizeGroupItems: { label: string; order: number }[];
}

export interface RawSku {
  skuCode: string;
  size: string;
  sizeValueSortOrder?: number;
  price: number;
  previousPrice?: number;
  currency: string;
  availability: boolean;
  availableInStores?: string[];
  itemQuantity?: number;
  sizeGroups?: RawSizeGroup[];
}

export interface RawModel {
  modelId: string;
  webLabel: string;
  composition?: string;
  sparePartsUrl?: string;
  colors: { colorLabel: string; colorHexa: string }[];
  medias?: { images?: { product?: { url: string }[] } };
  skus: RawSku[];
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
  url?: string;
  climateImpactKgCO2e?: { total: string };
  reviews: { notation: number; count: number };
  productBenefits: RawProductBenefit[];
  functionalities: RawFunctionality[];
  structurationValues: RawStructurationValue[];
  sports: { sportLabel: string }[];
  models: RawModel[];
}
