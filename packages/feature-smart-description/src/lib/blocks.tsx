import { useId, useState } from 'react';
import {
  recommendAccessories,
  recommendSize,
  type Product,
} from '@smart/product-data';
import {
  Badge,
  IconCheck,
  IconExternal,
  IconLeaf,
  IconRuler,
  IconShield,
  IconWrench,
  Section,
} from '@smart/ui';
import styles from './smart-description.module.css';

export const eur = (n: number) =>
  n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

export function OfferBlock({ product }: { product: Product }) {
  const { offer } = product;
  return (
    <div className={styles.offer} aria-label="Prix">
      <p className={styles.price}>
        {eur(offer.price)}
        {offer.previousPrice && (
          <>
            {' '}
            <del aria-label={`Ancien prix ${eur(offer.previousPrice)}`}>
              {eur(offer.previousPrice)}
            </del>{' '}
            <Badge tone="danger">-{offer.discountPercent} %</Badge>
          </>
        )}
      </p>
      {offer.packQuantity > 1 && (
        <p className={styles.unit}>
          Lot de {offer.packQuantity} — soit{' '}
          <strong>{eur(offer.unitPrice)}</strong> la paire
        </p>
      )}
    </div>
  );
}

export function SizeGuideBlock({ product }: { product: Product }) {
  const inputId = useId();
  const isShoe = product.sizeGuide.kind === 'shoe-size';
  const [value, setValue] = useState('');
  const rec = value ? recommendSize(product, Number(value)) : undefined;

  return (
    <Section
      id="size-guide"
      title={isShoe ? 'Quelle taille prendre ?' : 'Trouver la taille de cadre'}
    >
      <div className={styles.field}>
        <label htmlFor={inputId}>
          {isShoe ? 'Votre pointure' : 'Votre taille (cm)'}
        </label>
        <div className={styles.inputWrap}>
          <IconRuler />
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={isShoe ? 30 : 120}
            max={isShoe ? 50 : 220}
            placeholder={isShoe ? 'ex. 41' : 'ex. 176'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </div>
      <p className={styles.recommendation} role="status" aria-live="polite">
        {rec?.reason}
      </p>
      <ul className={styles.sizes}>
        {product.sizes.map((s) => (
          <li
            key={s.label}
            data-recommended={rec?.size?.label === s.label || undefined}
          >
            {rec?.size?.label === s.label && <IconCheck size={16} />}
            <strong>{s.label}</strong>
            <span>
              {isShoe
                ? s.availableOnline
                  ? 'en stock'
                  : 'épuisé en ligne'
                : s.storesWithStock > 0
                  ? `en magasin/atelier (${s.storesWithStock})`
                  : s.availableOnline
                    ? 'en ligne uniquement'
                    : 'indisponible'}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function AccessoriesBlock({ product }: { product: Product }) {
  const accessories = recommendAccessories(product);
  if (accessories.length === 0) return null;
  return (
    <Section
      id="accessories"
      title="Complétez votre équipement"
      priority="secondary"
    >
      <ul className={styles.cards}>
        {accessories.map((a) => (
          <li key={a.id}>
            <p className={styles.cardPrice}>dès {eur(a.priceFrom)}</p>
            <a href={a.url} target="_blank" rel="noreferrer">
              {a.name}
              <IconExternal size={16} />
              <span className="sd-visually-hidden"> (nouvel onglet)</span>
            </a>
            <p>{a.reason}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function SecondLifeBlock({ product }: { product: Product }) {
  const s = product.secondLife;
  return (
    <Section
      id="second-life"
      title="Seconde vie & réparabilité"
      priority="secondary"
    >
      <div className={styles.score}>
        <p>
          Indice de réparabilité : <strong>{s.repairabilityScore}/10</strong>
        </p>
        <meter
          min={0}
          max={10}
          low={4}
          high={7}
          optimum={10}
          value={s.repairabilityScore}
          aria-label="Indice de réparabilité"
        />
      </div>
      <ul className={styles.facts}>
        <li>
          <IconShield />
          Garantie {s.guaranteeYears} an{s.guaranteeYears > 1 ? 's' : ''}
          {s.guaranteeDetails ? ` — ${s.guaranteeDetails}` : ''}
        </li>
        {s.sparePartsUrl && (
          <li>
            <IconWrench />
            <a href={s.sparePartsUrl} target="_blank" rel="noreferrer">
              Pièces détachées disponibles
              <span className="sd-visually-hidden"> (nouvel onglet)</span>
            </a>
          </li>
        )}
        {s.climateImpactKgCO2e !== undefined && (
          <li>
            <IconLeaf />
            Impact climat : {s.climateImpactKgCO2e} kg CO₂e
          </li>
        )}
        {s.care && (
          <li>
            <IconCheck />
            <span className={styles.prewrap}>Entretien : {s.care}</span>
          </li>
        )}
      </ul>
    </Section>
  );
}
