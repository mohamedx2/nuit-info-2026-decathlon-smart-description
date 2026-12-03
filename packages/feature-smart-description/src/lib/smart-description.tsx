import type { Product } from '@smart/product-data';
import {
  DisclosureList,
  Rating,
  Section,
  SpeakButton,
  SpecList,
} from '@smart/ui';
import {
  AccessoriesBlock,
  OfferBlock,
  SecondLifeBlock,
  SizeGuideBlock,
} from './blocks';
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
      <header className={styles.hero}>
        {product.images[0] && (
          <img
            src={product.images[0]}
            alt={product.name}
            width={320}
            height={320}
          />
        )}
        <div>
          <p className={styles.brand}>{product.brand}</p>
          <h1 id="product-title">{product.name}</h1>
          <Rating
            average={product.rating.average}
            count={product.rating.count}
          />
          <OfferBlock product={product} />
          <p>{product.catchline}</p>
          <SpeakButton text={buildSpokenSummary(product)} />
        </div>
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
      <SizeGuideBlock product={product} />
      <AccessoriesBlock product={product} />
      <SecondLifeBlock product={product} />
    </>
  );
}

function TechnicalLayout({ product }: { product: Product }) {
  return (
    <>
      <Section id="specs" title="Fiche technique">
        <SpecList items={product.specs} />
      </Section>
      <SizeGuideBlock product={product} />
      <Section
        id="features"
        title="Composants & conception"
        priority="secondary"
      >
        <DisclosureList
          items={product.features.filter((f) => !/taille/i.test(f.label))}
        />
      </Section>
      <AccessoriesBlock product={product} />
      <SecondLifeBlock product={product} />
      {product.usageRestriction && (
        <Section id="safety" title="Sécurité">
          <p>{product.usageRestriction}</p>
        </Section>
      )}
    </>
  );
}

/** Short text for the audio summary: name, price, then the 3 key points. */
export function buildSpokenSummary(product: Product): string {
  const points = product.benefits.slice(0, 3);
  return [
    `${product.name}.`,
    `Prix : ${product.offer.price.toLocaleString('fr-FR')} euros.`,
    `Note : ${product.rating.average.toFixed(1)} sur 5.`,
    ...points.map((p) => `${p.label} : ${p.value}.`),
  ].join(' ');
}
