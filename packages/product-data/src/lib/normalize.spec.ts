import { PRODUCTS, getProductById } from './catalog.ts';

describe('product-data', () => {
  it('loads both challenge products', () => {
    expect(PRODUCTS).toHaveLength(2);
  });

  it('classifies socks as everyday and the gravel bike as technical', () => {
    expect(getProductById('300219')?.profile).toBe('everyday');
    expect(getProductById('342976')?.profile).toBe('technical');
  });

  it('drops "non concerné" specs', () => {
    const bike = getProductById('342976');
    expect(
      bike?.specs.some((s) => s.value.toLowerCase() === 'non concerné'),
    ).toBe(false);
  });

  it('extracts price, sizes, and composition from models', () => {
    const socks = getProductById('300219');
    const bike = getProductById('342976');
    expect(socks?.price).toBe(3);
    expect(socks?.sizes).toContain('39/42');
    expect(socks?.composition).toContain('Coton');
    expect(bike?.price).toBe(1149.99);
    expect(bike?.sizes).toEqual(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
  });
});
