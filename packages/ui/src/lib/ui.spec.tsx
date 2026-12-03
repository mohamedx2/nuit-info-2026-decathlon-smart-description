import { render, screen } from '@testing-library/react';
import { Section } from './ui';

describe('Section', () => {
  it('exposes a labelled region', () => {
    render(
      <Section id="x" title="Caractéristiques">
        contenu
      </Section>,
    );
    expect(
      screen.getByRole('region', { name: 'Caractéristiques' }),
    ).toBeTruthy();
  });
});
