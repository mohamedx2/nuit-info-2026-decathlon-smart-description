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

describe('Personalisation', () => {
  it('adapts content to the selected level without network', () => {
    render(<SmartDescription product={bike} />);
    fireEvent.click(screen.getByLabelText('Débutant'));
    expect(
      screen.getByRole('region', { name: 'Pour vous — Débutant' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Mots techniques expliqués/ }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Personnaliser avec/ }),
    ).toBeNull();
  });

  it('calls the AI endpoint and shows the LLM badge', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        productId: bike.id,
        level: 'expert',
        headline: 'Titre IA',
        summary: 'Résumé',
        highlights: [],
        advice: [],
        glossary: [],
        source: 'llm',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<SmartDescription product={bike} aiEndpoint="/api/ai/adapt" />);
    fireEvent.click(screen.getByRole('button', { name: /Personnaliser avec/ }));
    expect(await screen.findByText('Titre IA')).toBeTruthy();
    expect(screen.getByText('✨ Rédigé par IA')).toBeTruthy();
    vi.unstubAllGlobals();
  });
});
