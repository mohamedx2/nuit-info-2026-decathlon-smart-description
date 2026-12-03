import { render, screen } from '@testing-library/react';
import App from './app';

describe('App', () => {
  it('renders a product page with a product picker', () => {
    render(<App />);
    expect(screen.getByLabelText('Produit :')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
  });
});
