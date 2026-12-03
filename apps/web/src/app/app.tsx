import { useState } from 'react';
import { PRODUCTS } from '@smart/product-data';
import { SmartDescription } from '@smart/feature-smart-description';
import { A11yProvider, A11yToolbar } from '@smart/ui';

export function App() {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  return (
    <A11yProvider>
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <header className="app-bar">
        <nav aria-label="Choix du produit">
          <label htmlFor="product-picker">Produit : </label>
          <select
            id="product-picker"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            {PRODUCTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </nav>
        <A11yToolbar />
      </header>
      <main id="main">
        <SmartDescription product={product} />
      </main>
    </A11yProvider>
  );
}

export default App;
