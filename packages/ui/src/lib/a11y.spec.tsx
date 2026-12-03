import { fireEvent, render, screen } from '@testing-library/react';
import { A11yProvider, A11yToolbar } from './a11y';

describe('A11yToolbar', () => {
  beforeEach(() => localStorage.clear());

  it('toggles clean reading on <html> and persists it', () => {
    render(
      <A11yProvider>
        <A11yToolbar />
      </A11yProvider>,
    );
    const button = screen.getByRole('button', { name: 'Lecture épurée' });
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.hasAttribute('data-clean-reading')).toBe(
      true,
    );
    expect(
      JSON.parse(localStorage.getItem('sd:a11y') ?? '{}').cleanReading,
    ).toBe(true);
  });

  it('scales the root font size', () => {
    render(
      <A11yProvider>
        <A11yToolbar />
      </A11yProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /taille 150/ }));
    expect(document.documentElement.style.fontSize).toBe('150%');
  });
});
