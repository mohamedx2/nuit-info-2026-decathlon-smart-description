import type { Product } from '@smart/product-data';
import { Rating, Section, SpecList } from '@smart/ui';
import styles from './smart-description.module.css';

/**
 * Chameleon product page: same data contract, layout chosen by `product.profile`.
 * Add new profiles by adding a layout component and a case below.
 */
export function SmartDescription({ product }: { product: Product }) {
  return (
    <article
      className={styles.page}
      data-profile={product.profile}
      aria-labelledby="product-title"
    >
      <header>
        <p className={styles.brand}>{product.brand}</p>
        <h1 id="product-title">{product.name}</h1>
        <Rating average={product.rating.average} count={product.rating.count} />
        <p>{product.catchline}</p>
      </header>
      {product.profile === 'technical' ? (
        <TechnicalLayout product={product} />
      ) : (
        <EverydayLayout product={product} />
      )}
    </article>
  );
}

function EverydayLayout({ product }: { product: Product }) {
  return (
    <>
      <Section id="benefits" title="Pourquoi vous allez l'aimer">
        <SpecList items={product.benefits} />
      </Section>
      <Section id="care" title="Entretien">
        <p>{product.care}</p>
      </Section>
    </>
  );
}

function TechnicalLayout({ product }: { product: Product }) {
  return (
    <>
      <Section id="specs" title="Fiche technique">
        <SpecList items={product.specs} />
      </Section>
      <Section id="features" title="Composants & conception">
        <SpecList items={product.features} />
      </Section>
      {product.usageRestriction && (
        <Section id="safety" title="Sécurité">
          <p>{product.usageRestriction}</p>
        </Section>
      )}
    </>
  );
}
