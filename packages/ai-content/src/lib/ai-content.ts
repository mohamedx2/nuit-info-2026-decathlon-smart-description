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
  source: 'llm' | 'fallback';
}

export const LEVEL_LABELS: Record<ExpertiseLevel, string> = {
  beginner: 'Débutant',
  intermediate: 'Pratiquant régulier',
  expert: 'Expert',
};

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
