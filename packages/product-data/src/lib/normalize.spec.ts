import {
  GRAVEL_BIKE_ID,
  PRODUCTS,
  SOCKS_ID,
  getProductById,
} from './catalog.ts';
import { parseHeightRanges } from './normalize.ts';
import type { Product } from './product.model.ts';

const socks = getProductById(SOCKS_ID) as Product;
const bike = getProductById(GRAVEL_BIKE_ID) as Product;

describe('normalizeProduct', () => {
  it('loads both challenge products', () => {
    expect(PRODUCTS).toHaveLength(2);
  });

  it('classifies socks as everyday and the gravel bike as technical', () => {
    expect(socks.profile).toBe('everyday');
    expect(bike.profile).toBe('technical');
  });

  it('drops "non concerné" specs', () => {
    expect(
      bike.specs.some(
        (s: { value: string }) => s.value.toLowerCase() === 'non concerné',
      ),
    ).toBe(false);
  });

  it('computes the pack unit price for socks', () => {
    expect(socks.offer).toMatchObject({
      price: 3.79,
      packQuantity: 3,
      unitPrice: 1.26,
    });
  });

  it('computes the bike discount', () => {
    expect(bike.offer).toMatchObject({
      price: 1149.99,
      previousPrice: 1349.99,
      discountPercent: 15,
    });
  });

  it('merges sizes across models, ordered', () => {
    expect(socks.sizes.map((s) => s.label)).toEqual([
      '35/38',
      '39/42',
      '43/46',
    ]);
    expect(socks.sizes[1].covers).toEqual(['39', '40', '41', '42']);
    expect(bike.sizes.map((s) => s.label)).toEqual([
      'XS',
      'S',
      'M',
      'L',
      'XL',
      'XXL',
    ]);
    expect(bike.sizes.find((s) => s.label === 'L')?.storesWithStock).toBe(18);
  });

  it('builds the right size guide kind', () => {
    expect(socks.sizeGuide.kind).toBe('shoe-size');
    expect(bike.sizeGuide.kind).toBe('rider-height');
    expect(bike.sizeGuide.heightRanges).toHaveLength(5);
  });

  it('scores the bike as more repairable than socks', () => {
    expect(bike.secondLife.repairabilityScore).toBeGreaterThan(
      socks.secondLife.repairabilityScore,
    );
    expect(bike.secondLife.sparePartsUrl).toMatch(
      /^https:\/\/www\.decathlon\.fr\//,
    );
  });
});

describe('parseHeightRanges', () => {
  it('parses "SIZE : min - max cm" lines', () => {
    expect(
      parseHeightRanges('XS : 154 - 165 cm\nfoo\nM : 173 - 180 cm'),
    ).toEqual([
      { size: 'XS', minCm: 154, maxCm: 165 },
      { size: 'M', minCm: 173, maxCm: 180 },
    ]);
  });
});
