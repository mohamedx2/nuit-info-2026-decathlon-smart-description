import { useId, useState } from 'react';
import {
  recommendAccessories,
  recommendSize,
  type Product,
} from '@smart/product-data';
import { Badge, Section } from '@smart/ui';
import styles from './smart-description.module.css';

const eur = (n: number) =>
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
        <p>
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
      <label htmlFor={inputId}>
        {isShoe ? 'Votre pointure' : 'Votre taille (cm)'}
      </label>{' '}
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={isShoe ? 30 : 120}
        max={isShoe ? 50 : 220}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <p role="status" aria-live="polite">
        {rec?.reason}
      </p>
      <ul className={styles.sizes}>
        {product.sizes.map((s) => (
          <li
            key={s.label}
            data-recommended={rec?.size?.label === s.label || undefined}
          >
            <strong>{s.label}</strong>{' '}
            {isShoe
              ? s.availableOnline
                ? 'en stock'
                : 'épuisé en ligne'
              : s.storesWithStock > 0
                ? `en magasin/atelier (${s.storesWithStock})`
                : s.availableOnline
                  ? 'en ligne uniquement'
                  : 'indisponible'}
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
            <a href={a.url} target="_blank" rel="noreferrer">
              {a.name}
            </a>
            <p>{a.reason}</p>
            <p>dès {eur(a.priceFrom)}</p>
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
      <p>
        Indice de réparabilité : <strong>{s.repairabilityScore}/10</strong>
      </p>
      <meter
        min={0}
        max={10}
        value={s.repairabilityScore}
        aria-label="Indice de réparabilité"
      />
      <ul>
        <li>
          Garantie {s.guaranteeYears} an{s.guaranteeYears > 1 ? 's' : ''}
          {s.guaranteeDetails ? ` — ${s.guaranteeDetails}` : ''}
        </li>
        {s.sparePartsUrl && (
          <li>
            <a href={s.sparePartsUrl} target="_blank" rel="noreferrer">
              Pièces détachées disponibles
            </a>
          </li>
        )}
        {s.climateImpactKgCO2e !== undefined && (
          <li>Impact climat : {s.climateImpactKgCO2e} kg CO₂e</li>
        )}
        {s.care && <li>Entretien : {s.care}</li>}
      </ul>
    </Section>
  );
}
