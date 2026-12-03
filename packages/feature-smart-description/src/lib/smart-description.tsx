import { useMemo, useState } from 'react';
import type { ExpertiseLevel } from '@smart/ai-content';
import {
  getReviews,
  recommendAccessories,
  type Product,
  type ProductProfile,
} from '@smart/product-data';
import {
  DisclosureList,
  IconArrowRight,
  IconShield,
  IconStore,
  IconWrench,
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
  eur,
} from './blocks';
import { Gallery } from './gallery';
import {
  LevelPicker,
  PersonalizedBlock,
  ReviewsBlock,
} from './personalization';
import { SectionNav, type NavItem } from './section-nav';
import styles from './smart-description.module.css';

export interface SmartDescriptionProps {
  product: Product;
  /** POST endpoint for AI personalisation (e.g. "/api/ai/adapt"). Omit to disable the AI button. */
  aiEndpoint?: string;
}

/** Visual theme per profile: the page literally changes skin with the product. */
export function themeForProfile(
  profile: ProductProfile,
): 'performance' | 'everyday' {
  return profile === 'technical' ? 'performance' : 'everyday';
}

const PROFILE_TAG: Record<ProductProfile, string> = {
  technical: 'Équipement technique',
  everyday: 'Essentiel du quotidien',
};

/**
 * Chameleon product page: same data contract, layout and theme chosen by `product.profile`.
 * Add new profiles by adding a layout component and a case below.
 */
export function SmartDescription({
  product,
  aiEndpoint,
}: SmartDescriptionProps) {
  const [level, setLevel] = useState<ExpertiseLevel>(
    product.profile === 'technical' ? 'intermediate' : 'beginner',
  );
  const technical = product.profile === 'technical';
  const navItems = useMemo(() => buildNav(product), [product]);
  const sizeCta =
    product.sizeGuide.kind === 'shoe-size'
      ? 'Choisir ma taille'
      : 'Trouver ma taille de cadre';

  return (
    <article
      className={styles.page}
      data-profile={product.profile}
      data-theme={themeForProfile(product.profile)}
      aria-labelledby="product-title"
    >
      <header className={styles.hero}>
        <div className={styles.heroMedia}>
          <Gallery images={product.images} name={product.name} />
        </div>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <span className={styles.brand}>{product.brand}</span>
            <span className={styles.tag}>{PROFILE_TAG[product.profile]}</span>
          </p>
          <h1 id="product-title">{product.name}</h1>
          <Rating
            average={product.rating.average}
            count={product.rating.count}
          />
          <p className={styles.catchline}>{product.catchline}</p>
          <OfferBlock product={product} />
          <div className={styles.actions}>
            <a className="sd-btn sd-btn--cta" href="#size-guide">
              {sizeCta}
              <IconArrowRight />
            </a>
            <SpeakButton text={buildSpokenSummary(product)} />
          </div>
          <TrustRow product={product} />
        </div>
      </header>

      <StatBento product={product} />
      <SectionNav items={navItems} />

      <div className={styles.flow}>
        <div className={styles.personal}>
          <LevelPicker level={level} onChange={setLevel} />
          <PersonalizedBlock
            product={product}
            level={level}
            aiEndpoint={aiEndpoint}
          />
        </div>
        {technical ? (
          <TechnicalLayout product={product} />
        ) : (
          <EverydayLayout product={product} />
        )}
        <ReviewsBlock product={product} level={level} />
      </div>

      <div className={styles.buyBar} aria-label="Achat rapide" role="region">
        <p>
          <strong>{eur(product.offer.price)}</strong>
          <span>{product.name}</span>
        </p>
        <a className="sd-btn sd-btn--cta" href="#size-guide">
          {sizeCta}
        </a>
      </div>
    </article>
  );
}

function buildNav(product: Product): NavItem[] {
  const technical = product.profile === 'technical';
  const items: NavItem[] = [
    { id: 'for-you', label: 'Pour vous' },
    technical
      ? { id: 'specs', label: 'Fiche technique' }
      : { id: 'benefits', label: 'Points forts' },
    { id: 'size-guide', label: 'Taille' },
  ];
  if (technical) {
    items.push({ id: 'features', label: 'Conception', secondary: true });
  }
  if (recommendAccessories(product).length > 0) {
    items.push({ id: 'accessories', label: 'Équipement', secondary: true });
  }
  items.push({ id: 'second-life', label: 'Seconde vie', secondary: true });
  if (technical && product.usageRestriction) {
    items.push({ id: 'safety', label: 'Sécurité' });
  }
  if (getReviews(product.id).length > 0) {
    items.push({ id: 'reviews', label: 'Avis', secondary: true });
  }
  return items;
}

function StatBento({ product }: { product: Product }) {
  const { rating, offer, secondLife, sizes } = product;
  const stores = Math.max(0, ...sizes.map((s) => s.storesWithStock));
  const stats = [
    {
      value: rating.average.toFixed(1),
      unit: '/5',
      label: `${rating.count.toLocaleString('fr-FR')} avis clients`,
    },
    offer.discountPercent
      ? {
          value: `-${offer.discountPercent}`,
          unit: '%',
          label: `soit ${eur((offer.previousPrice ?? offer.price) - offer.price)} économisés`,
        }
      : offer.packQuantity > 1
        ? {
            value: eur(offer.unitPrice),
            unit: '',
            label: `l'unité, en lot de ${offer.packQuantity}`,
          }
        : null,
    {
      value: String(secondLife.repairabilityScore),
      unit: '/10',
      label: 'indice de réparabilité',
    },
    {
      value: String(secondLife.guaranteeYears),
      unit: secondLife.guaranteeYears > 1 ? ' ans' : ' an',
      label: 'de garantie',
    },
    stores > 0
      ? { value: String(stores), unit: '', label: 'magasins avec du stock' }
      : null,
  ].filter((s) => s !== null);

  return (
    <ul className={styles.bento} aria-label="En chiffres">
      {stats.slice(0, 4).map((s) => (
        <li key={s.label}>
          <span className={styles.statValue}>
            {s.value}
            <small>{s.unit}</small>
          </span>
          <span className={styles.statLabel}>{s.label}</span>
        </li>
      ))}
    </ul>
  );
}

function TrustRow({ product }: { product: Product }) {
  const { guaranteeYears, repairabilityScore } = product.secondLife;
  const stores = Math.max(0, ...product.sizes.map((s) => s.storesWithStock));
  return (
    <ul className={styles.trust} aria-label="Engagements">
      <li>
        <IconShield />
        Garantie {guaranteeYears} an{guaranteeYears > 1 ? 's' : ''}
      </li>
      <li>
        <IconWrench />
        Réparabilité {repairabilityScore}/10
      </li>
      {stores > 0 && (
        <li>
          <IconStore />
          En stock dans {stores} magasin{stores > 1 ? 's' : ''}
        </li>
      )}
    </ul>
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
