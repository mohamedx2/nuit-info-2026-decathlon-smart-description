import { GRAVEL_BIKE_ID, SOCKS_ID, getProductById } from './catalog.ts';
import { recommendAccessories } from './accessories.ts';
import type { Product } from './product.model.ts';

describe('recommendAccessories', () => {
  it('suggests cycling gear for the gravel bike', () => {
    const ids = recommendAccessories(
      getProductById(GRAVEL_BIKE_ID) as Product,
    ).map((a) => a.id);
    expect(ids).toContain('gravel-helmet');
    expect(ids).not.toContain('tennis-balls');
  });

  it('suggests racket-sport gear for tennis socks', () => {
    const ids = recommendAccessories(
      getProductById(SOCKS_ID) as Product,
      5,
    ).map((a) => a.id);
    expect(ids).toContain('tennis-wristband');
    expect(ids).not.toContain('gravel-helmet');
  });
});
