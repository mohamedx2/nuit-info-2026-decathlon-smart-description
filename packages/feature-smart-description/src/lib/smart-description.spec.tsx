import { fireEvent, render, screen, within } from '@testing-library/react';
import { getProductById, type Product } from '@smart/product-data';
import { SmartDescription } from './smart-description';

describe('SmartDescription', () => {
  it('renders the technical layout with size guide and workshop sections for the gravel bike', () => {
    render(<SmartDescription product={getProductById('342976') as Product} />);
    expect(
      screen.getByRole('region', { name: 'Fiche technique' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('region', { name: 'Guide des tailles & géométrie' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('region', {
        name: 'Atelier, réparabilité & Seconde Vie',
      }),
    ).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Sécurité' })).toBeTruthy();
  });

  it('renders the everyday layout with pack simulator and durability for socks', () => {
    render(<SmartDescription product={getProductById('300219') as Product} />);
    expect(
      screen.getByRole('region', { name: "Pourquoi vous allez l'aimer" }),
    ).toBeTruthy();
    expect(
      screen.getByRole('region', { name: 'Achat malin & pointure' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('region', {
        name: 'Composition, durabilité & impact',
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Lot de 5/i }));
    expect(screen.getByText(/12,75/)).toBeTruthy();
  });

  it('adapts content when switching expertise level and supports clean reading mode', () => {
    const bike = getProductById('342976') as Product;
    const { rerender } = render(<SmartDescription product={bike} />);

    const levelGroup = screen.getByRole('group', {
      name: 'Niveau de pratique',
    });
    fireEvent.click(
      within(levelGroup).getByRole('button', { name: 'Débutant' }),
    );
    expect(
      screen.getByText(/prise en main sereine et sécurisante/i),
    ).toBeTruthy();

    expect(
      screen.getByRole('region', { name: 'Équipement complémentaire terrain' }),
    ).toBeTruthy();

    rerender(<SmartDescription product={bike} cleanReading />);
    expect(
      screen.queryByRole('region', {
        name: 'Équipement complémentaire terrain',
      }),
    ).toBeNull();
  });
});
