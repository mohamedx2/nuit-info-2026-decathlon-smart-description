import { useState } from 'react';
import { PRODUCTS } from '@smart/product-data';
import {
  SmartDescription,
  themeForProfile,
} from '@smart/feature-smart-description';
import { A11yProvider } from '@smart/ui';
import { DisplayMenu } from './display-menu';

const AI_ENDPOINT = `${import.meta.env.VITE_API_URL ?? ''}/api/ai/adapt`;

export function App() {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  return (
    <A11yProvider>
      <div className="app" data-theme={themeForProfile(product.profile)}>
        <a className="skip-link" href="#main">
          Aller au contenu
        </a>
        <header className="app-bar">
          <p className="app-brand">
            <span className="app-logo" aria-hidden="true">
              SD
            </span>
            <span>
              Smart <span className="app-brand-accent">Description</span>
            </span>
          </p>
          <nav aria-label="Choix du produit" className="app-picker">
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
          <DisplayMenu />
        </header>
        <main id="main">
          <SmartDescription
            key={product.id}
            product={product}
            aiEndpoint={AI_ENDPOINT}
          />
        </main>
      </div>
    </A11yProvider>
  );
}

export default App;
