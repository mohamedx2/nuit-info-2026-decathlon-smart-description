import type { Product, ProductSize } from './product.model.ts';

export interface SizeRecommendation {
  size?: ProductSize;
  /** Human-readable explanation, in French (UI copy). */
  reason: string;
  /** True when the input sits on a boundary between two sizes. */
  betweenSizes: boolean;
}

/**
 * Smart size guide.
 * - `shoe-size` products (socks): `input` is the EU shoe size.
 * - `rider-height` products (bikes): `input` is the rider height in cm; between two sizes we
 *   recommend the smaller one (Decathlon's own advice for gravel handling).
 */
export function recommendSize(
  product: Product,
  input: number,
): SizeRecommendation {
  const { sizeGuide, sizes } = product;

  if (sizeGuide.kind === 'shoe-size') {
    const size = sizes.find((s) => s.covers.includes(String(input)));
    return size
      ? {
          size,
          reason: `Pointure ${input} → taille ${size.label}.`,
          betweenSizes: false,
        }
      : {
          reason: `Pointure ${input} non couverte par ce modèle.`,
          betweenSizes: false,
        };
  }

  const matches = sizeGuide.heightRanges.filter(
    (r) => input >= r.minCm && input <= r.maxCm,
  );
  if (matches.length === 0) {
    return {
      reason: `Aucune taille prévue pour ${input} cm : demandez conseil en atelier.`,
      betweenSizes: false,
    };
  }
  const chosen = matches[0];
  const size = sizes.find((s) => s.label === chosen.size);
  const betweenSizes = matches.length > 1;
  return {
    size,
    betweenSizes,
    reason: betweenSizes
      ? `Entre ${matches.map((m) => m.size).join(' et ')} : on conseille ${chosen.size}, plus maniable sur les chemins.`
      : `${input} cm → cadre ${chosen.size} (${chosen.minCm}–${chosen.maxCm} cm).`,
  };
}
