import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { vi } from 'vitest';
import App from './app';

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Offline in unit test')),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders a product page with a product picker and switches profiles', async () => {
    render(<App />);
    const picker = screen.getByLabelText('Produit :');
    expect(picker).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();

    fireEvent.change(picker, { target: { value: '342976' } });
    await waitFor(() => {
      expect(
        screen.getByRole('region', { name: 'Fiche technique' }),
      ).toBeTruthy();
    });
  });

  it('toggles Level 3 accessibility controls and Level 4 expertise level', async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Réglages typographie & thème' }),
    );
    expect(screen.getByRole('group', { name: 'Taille du texte' })).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: 'Mode lecture épurée' }),
    );
    expect(
      screen.queryByRole('region', { name: 'Écosystème sport' }),
    ).toBeNull();

    const levelGroup = screen.getByRole('group', {
      name: 'Niveau de pratique',
    });
    fireEvent.click(within(levelGroup).getByRole('button', { name: 'Expert' }));
    await waitFor(() => {
      expect(screen.getByText(/endurance/i)).toBeTruthy();
    });
  });
});
