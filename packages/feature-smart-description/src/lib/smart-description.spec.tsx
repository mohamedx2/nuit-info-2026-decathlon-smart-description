import { fireEvent, render, screen } from '@testing-library/react';
import {
  GRAVEL_BIKE_ID,
  SOCKS_ID,
  getProductById,
  type Product,
} from '@smart/product-data';
import { SmartDescription } from './smart-description';

const bike = getProductById(GRAVEL_BIKE_ID) as Product;
const socks = getProductById(SOCKS_ID) as Product;

describe('SmartDescription', () => {
  it('renders the technical layout for the gravel bike', () => {
    render(<SmartDescription product={bike} />);
    expect(
      screen.getByRole('region', { name: 'Fiche technique' }),
    ).toBeTruthy();
    expect(screen.getByText('-15 %')).toBeTruthy();
  });

  it('renders the everyday layout for socks with the pack unit price', () => {
    render(<SmartDescription product={socks} />);
    expect(
      screen.getByRole('region', { name: "Pourquoi vous allez l'aimer" }),
    ).toBeTruthy();
    expect(screen.getByText(/la paire/)).toBeTruthy();
  });

  it('recommends a frame size from rider height', () => {
    render(<SmartDescription product={bike} />);
    fireEvent.change(screen.getByLabelText('Votre taille (cm)'), {
      target: { value: '176' },
    });
    expect(screen.getByRole('status').textContent).toContain('cadre M');
  });

  it('shows second-life info and accessories', () => {
    render(<SmartDescription product={bike} />);
    expect(
      screen.getByRole('region', { name: 'Seconde vie & réparabilité' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('region', { name: 'Complétez votre équipement' }),
    ).toBeTruthy();
  });
});
