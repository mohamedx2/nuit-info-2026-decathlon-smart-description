/**
 * Provider-agnostic contract for Level 4 (contextual AI personalisation).
 * The API app implements it (LLM call server-side, key never shipped to the browser);
 * the web app only talks to `/api/ai/*`.
 */
export type ExpertiseLevel = 'beginner' | 'intermediate' | 'expert';

export interface AdaptContentRequest {
  productId: string;
  level: ExpertiseLevel;
  /** Optional free-text context, e.g. "first bikepacking trip". */
  intent?: string;
}

export interface AdaptContentResponse {
  productId: string;
  level: ExpertiseLevel;
  headline: string;
  summary: string;
  highlights: string[];
  audioScript?: string;
  source: 'llm' | 'fallback';
}

export interface ProductAdaptationInput {
  id: string;
  name: string;
  brand: string;
  profile: 'everyday' | 'technical';
  catchline: string;
  designedFor: string;
  weight: string;
  price?: number;
  guaranteeYears: number;
  benefits: { label: string; value: string }[];
  features: { label: string; value: string }[];
  specs: { label: string; value: string }[];
  practiceLevels: string[];
  sports: string[];
  climateImpactKgCO2e?: number;
}

export const LEVEL_LABELS: Record<ExpertiseLevel, string> = {
  beginner: 'Débutant',
  intermediate: 'Pratiquant régulier',
  expert: 'Expert',
};

export function isExpertiseLevel(value: unknown): value is ExpertiseLevel {
  return value === 'beginner' || value === 'intermediate' || value === 'expert';
}

/** System prompt shared by every provider implementation. */
export function buildSystemPrompt(level: ExpertiseLevel): string {
  return [
    'Tu es un conseiller vendeur Decathlon passionné de sport.',
    `Adapte la fiche produit pour un pratiquant de niveau "${LEVEL_LABELS[level]}".`,
    level === 'beginner'
      ? 'Vulgarise : bénéfices concrets, pas de jargon, phrases courtes.'
      : level === 'expert'
        ? 'Sois technique : composants, géométrie, chiffres précis.'
        : 'Équilibre bénéfices et caractéristiques clés.',
    'Réponds uniquement en JSON {"headline","summary","highlights":[...]}, en français.',
  ].join('\n');
}

export function buildUserPrompt(
  product: ProductAdaptationInput,
  level: ExpertiseLevel,
  intent?: string,
): string {
  const cleanIntent = intent?.trim();
  const topBenefits = product.benefits
    .slice(0, 4)
    .map((b) => `- ${b.label}: ${b.value}`)
    .join('\n');
  const topSpecs = product.specs
    .slice(0, 6)
    .map((s) => `- ${s.label}: ${s.value}`)
    .join('\n');
  const topFeatures = product.features
    .slice(0, 4)
    .map((f) => `- ${f.label}: ${f.value}`)
    .join('\n');

  return [
    `Produit : ${product.name} (${product.brand})`,
    `Profil : ${product.profile}`,
    `Niveau demandé : ${LEVEL_LABELS[level]}`,
    cleanIntent ? `Objectif / usage déclaré : ${cleanIntent}` : null,
    `Accroche : ${product.catchline}`,
    `Conçu pour : ${product.designedFor}`,
    `Poids : ${product.weight || 'non précisé'}`,
    product.price ? `Prix indicatif : ${product.price} €` : null,
    `Garantie : ${product.guaranteeYears} an(s)`,
    topBenefits ? `Bénéfices :\n${topBenefits}` : null,
    topSpecs ? `Spécifications :\n${topSpecs}` : null,
    topFeatures ? `Conception :\n${topFeatures}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

function summarizeText(text: string, maxLength = 190): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLength) return compact;
  return `${compact.slice(0, maxLength - 1).trimEnd()}…`;
}

/** Deterministic, zero-key adaptation matching the exact Level 4 contract. */
export function adaptProductDeterministically(
  product: ProductAdaptationInput,
  level: ExpertiseLevel,
  intent?: string,
): AdaptContentResponse {
  const cleanIntent = intent?.trim();
  const intentPrefix = cleanIntent
    ? `Pour votre projet « ${cleanIntent} » : `
    : '';
  const sportsSample = product.sports.slice(0, 3).join(', ');

  if (level === 'beginner') {
    const headline =
      product.profile === 'technical'
        ? `${product.name} — prise en main sereine et sécurisante`
        : `${product.name} — l'essentiel confort au quotidien`;
    const summary = `${intentPrefix}${summarizeText(product.catchline, 200)} Pensé pour démarrer sans prise de tête${sportsSample ? ` (${sportsSample})` : ''}.`;
    const highlights = [
      ...product.benefits
        .slice(0, 3)
        .map((b) => `${b.label} : ${summarizeText(b.value, 110)}`),
      product.guaranteeYears > 0
        ? `Tranquillité : garantie ${product.guaranteeYears} an${product.guaranteeYears > 1 ? 's' : ''}`
        : null,
      product.price
        ? `Tarif accessible : ${product.price.toFixed(2).replace('.', ',')} €`
        : null,
    ].filter((h): h is string => Boolean(h));

    return {
      productId: product.id,
      level,
      headline,
      summary,
      highlights: highlights.slice(0, 5),
      audioScript: `${headline}. ${summary} Points clés : ${highlights.slice(0, 3).join('. ')}.`,
      source: 'fallback',
    };
  }

  if (level === 'expert') {
    const headline =
      product.profile === 'technical'
        ? `${product.name} — architecture, composants & rendement`
        : `${product.name} — construction textile & endurance`;
    const baseSummary = product.designedFor || product.catchline;
    const weightNote = product.weight
      ? ` Masse annoncée : ${product.weight} kg.`
      : '';
    const summary = `${intentPrefix}${summarizeText(baseSummary, 210)}${weightNote}`;
    const rawItems =
      product.specs.length > 0 ? product.specs : product.features;
    const highlights = [
      ...rawItems
        .slice(0, 4)
        .map((s) => `${s.label} : ${summarizeText(s.value, 115)}`),
      product.climateImpactKgCO2e
        ? `Empreinte carbone mesurée : ${product.climateImpactKgCO2e.toFixed(2)} kg CO₂e`
        : null,
    ].filter((h): h is string => Boolean(h));

    return {
      productId: product.id,
      level,
      headline,
      summary,
      highlights: highlights.slice(0, 5),
      audioScript: `${headline}. ${summary} Données techniques : ${highlights.slice(0, 3).join('. ')}.`,
      source: 'fallback',
    };
  }

  // intermediate
  const headline = `${product.name} — équilibre performance & polyvalence`;
  const summary = `${intentPrefix}${summarizeText(product.catchline, 175)} ${
    product.practiceLevels.length > 0
      ? `Niveaux adaptés : ${product.practiceLevels.join(', ')}.`
      : ''
  }`.trim();
  const highlights = [
    ...product.benefits
      .slice(0, 2)
      .map((b) => `${b.label} : ${summarizeText(b.value, 110)}`),
    ...product.specs
      .slice(0, 2)
      .map((s) => `${s.label} : ${summarizeText(s.value, 110)}`),
    ...product.features
      .slice(0, 1)
      .map((f) => `${f.label} : ${summarizeText(f.value, 110)}`),
  ].slice(0, 5);

  return {
    productId: product.id,
    level,
    headline,
    summary,
    highlights,
    audioScript: `${headline}. ${summary} À retenir : ${highlights.slice(0, 3).join('. ')}.`,
    source: 'fallback',
  };
}

/** Parses LLM JSON output (including markdown code fences) or falls back cleanly. */
export function parseLlmAdaptation(
  rawText: string,
  product: ProductAdaptationInput,
  level: ExpertiseLevel,
  intent?: string,
): AdaptContentResponse {
  const fallback = adaptProductDeterministically(product, level, intent);
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '');
    const parsed = JSON.parse(cleaned) as Partial<{
      headline: unknown;
      summary: unknown;
      highlights: unknown;
    }>;

    const headline =
      typeof parsed.headline === 'string' && parsed.headline.trim()
        ? parsed.headline.trim()
        : fallback.headline;
    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : fallback.summary;
    const highlights = Array.isArray(parsed.highlights)
      ? parsed.highlights
          .filter(
            (item): item is string =>
              typeof item === 'string' && item.trim().length > 0,
          )
          .map((item) => item.trim())
          .slice(0, 5)
      : fallback.highlights;

    return {
      productId: product.id,
      level,
      headline,
      summary,
      highlights: highlights.length > 0 ? highlights : fallback.highlights,
      audioScript: `${headline}. ${summary}`,
      source: 'llm',
    };
  } catch {
    return fallback;
  }
}
