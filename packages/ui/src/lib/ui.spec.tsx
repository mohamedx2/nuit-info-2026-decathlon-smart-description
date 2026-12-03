import { fireEvent, render, screen } from '@testing-library/react';
import { Disclosure, Rating, Section } from './ui';

describe('Section', () => {
  it('exposes a labelled region with its priority', () => {
    render(
      <Section id="x" title="Caractéristiques" priority="secondary">
        contenu
      </Section>,
    );
    expect(
      screen
        .getByRole('region', { name: 'Caractéristiques' })
        .getAttribute('data-priority'),
    ).toBe('secondary');
  });
});

describe('Rating', () => {
  it('gives a text alternative to the stars', () => {
    render(<Rating average={4.46} count={137} />);
    expect(screen.getByText('4.5/5 — 137 avis')).toBeTruthy();
  });
});

describe('Disclosure', () => {
  it('toggles aria-expanded and the panel', () => {
    render(<Disclosure title="Freinage">Disques 160 mm</Disclosure>);
    const button = screen.getByRole('button', { name: /Freinage/ });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect((screen.getByText('Disques 160 mm') as HTMLElement).hidden).toBe(
      true,
    );
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect((screen.getByText('Disques 160 mm') as HTMLElement).hidden).toBe(
      false,
    );
  });
});
