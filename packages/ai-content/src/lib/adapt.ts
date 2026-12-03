import type { Product, ProductSpec } from '@smart/product-data';
import type { AdaptContentResponse, ExpertiseLevel } from './ai-content.ts';
import { findJargon } from './glossary.ts';

const firstSentence = (text: string) =>
  text.split(/(?<=[.!?])\s/)[0]?.trim() ?? text;
const asLine = (s: ProductSpec) => `${capitalize(s.label)} : ${s.value}`;
const capitalize = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/**
 * Deterministic personalisation ("rules" engine). Used instantly in the browser and as the
 * server fallback when the LLM is unavailable, so the page never depends on a network call.
 */
export function adaptContent(
  product: Product,
  level: ExpertiseLevel,
  intent?: string,
): AdaptContentResponse {
  const technical = product.profile === 'technical';
  const base = { productId: product.id, level, source: 'rules' as const };

  if (level === 'beginner') {
    const highlights = product.benefits
      .slice(0, 4)
      .map((b) => `${capitalize(b.label)} — ${firstSentence(b.value)}`);
    return {
      ...base,
      headline: technical
        ? `Un ${product.nature} pour vous lancer en confiance`
        : `L'essentiel, sans prise de tête`,
      summary: firstSentence(product.designedFor || product.catchline),
      highlights,
      advice: [
        technical
          ? 'Faites régler la selle et le cintre en atelier à l’achat : c’est gratuit et ça change tout.'
          : `En lot de ${product.offer.packQuantity}, vous avez de quoi tenir toute la semaine.`,
        ...(intent
          ? [
              `Pour « ${intent} » : commencez progressivement et demandez conseil en magasin.`,
            ]
          : []),
      ],
      glossary: findJargon([
        ...product.benefits.map((b) => b.value),
        product.catchline,
      ]),
    };
  }

  if (level === 'expert') {
    const specs = product.specs.slice(0, 8).map(asLine);
    return {
      ...base,
      headline: technical
        ? `${product.name} — fiche technique`
        : `${product.name} — composition et tests`,
      summary: technical
        ? (product.features
            .find((f) => /transmission/i.test(f.label))
            ?.value.split('\n')[0] ?? product.catchline)
        : (product.labTests ?? product.catchline),
      highlights: technical
        ? [...specs, `Poids annoncé : ${product.weight}`]
        : [...specs, `Poids lot : ${product.weight}`],
      advice: [
        ...(product.usageRestriction ? [product.usageRestriction] : []),
        ...(product.secondLife.sparePartsUrl
          ? ['Pièces détachées référencées : entretien et upgrades facilités.']
          : []),
        ...(intent
          ? [
              `Contexte « ${intent} » pris en compte : vérifiez développement et charge maximale.`,
            ]
          : []),
      ],
      glossary: [],
    };
  }

  return {
    ...base,
    headline: product.name,
    summary: product.catchline,
    highlights: [
      ...product.benefits.slice(0, 3).map(asLine),
      ...product.specs.slice(0, 3).map(asLine),
    ],
    advice: intent
      ? [
          `Pour « ${intent} », regardez les avis des pratiquants réguliers ci-dessous.`,
        ]
      : [],
    glossary: findJargon(product.benefits.map((b) => b.value)).slice(0, 3),
  };
}
