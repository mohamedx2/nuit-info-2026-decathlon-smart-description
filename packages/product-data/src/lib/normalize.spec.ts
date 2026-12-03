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
});
