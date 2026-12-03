import { GRAVEL_BIKE_ID, SOCKS_ID, getProductById } from './catalog.ts';
import { recommendSize } from './size-guide.ts';
import type { Product } from './product.model.ts';

const socks = getProductById(SOCKS_ID) as Product;
const bike = getProductById(GRAVEL_BIKE_ID) as Product;

describe('recommendSize', () => {
  it('maps a shoe size to a sock size', () => {
    expect(recommendSize(socks, 41).size?.label).toBe('39/42');
  });

  it('handles uncovered shoe sizes', () => {
    expect(recommendSize(socks, 30).size).toBeUndefined();
  });

  it('maps rider height to frame size', () => {
    expect(recommendSize(bike, 176).size?.label).toBe('M');
  });

  it('recommends the smaller frame between two sizes', () => {
    const rec = recommendSize(bike, 180);
    expect(rec.betweenSizes).toBe(true);
    expect(rec.size?.label).toBe('M');
  });

  it('suggests workshop advice when out of range', () => {
    expect(recommendSize(bike, 140).size).toBeUndefined();
  });
});
