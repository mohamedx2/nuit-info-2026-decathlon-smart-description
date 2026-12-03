import { render, screen } from '@testing-library/react';
import { getProductById, type Product } from '@smart/product-data';
import { SmartDescription } from './smart-description';

describe('SmartDescription', () => {
  it('renders the technical layout for the gravel bike', () => {
    render(<SmartDescription product={getProductById('342976') as Product} />);
    expect(
      screen.getByRole('region', { name: 'Fiche technique' }),
    ).toBeTruthy();
  });

  it('renders the everyday layout for socks', () => {
    render(<SmartDescription product={getProductById('300219') as Product} />);
    expect(
      screen.getByRole('region', { name: "Pourquoi vous allez l'aimer" }),
    ).toBeTruthy();
  });
});
