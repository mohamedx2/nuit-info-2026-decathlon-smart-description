import { useState } from 'react';
import { PRODUCTS } from '@smart/product-data';
import { SmartDescription } from '@smart/feature-smart-description';

export function App() {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  return (
    <>
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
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
      <main id="main">
        <SmartDescription product={product} />
      </main>
    </>
  );
}

export default App;
