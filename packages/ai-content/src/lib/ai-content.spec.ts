import {
  adaptProductDeterministically,
  buildSystemPrompt,
  isExpertiseLevel,
  parseLlmAdaptation,
  type ProductAdaptationInput,
} from './ai-content.ts';

const SAMPLE_PRODUCT: ProductAdaptationInput = {
  id: '342976',
  name: 'Vélo gravel SRAM Apex 1x12v',
  brand: 'VAN RYSEL',
  profile: 'technical',
  catchline: 'Un vélo polyvalent pour sortir des sentiers battus.',
  designedFor: 'Pratique gravel sportive sur chemins et routes.',
  weight: '10.6',
  price: 1149.99,
  guaranteeYears: 2,
  benefits: [{ label: 'Freinage', value: 'Disques hydrauliques puissants' }],
  features: [{ label: 'Cadre', value: 'Aluminium 6061 confortable' }],
  specs: [{ label: 'Transmission', value: 'SRAM Apex 1x12 vitesses' }],
  practiceLevels: ['confirmé'],
  sports: ['gravel', 'cyclotourisme'],
};

describe('ai-content', () => {
  it('mentions the requested level in the system prompt', () => {
    expect(buildSystemPrompt('expert')).toContain('Expert');
  });

  it('validates expertise levels', () => {
    expect(isExpertiseLevel('beginner')).toBe(true);
    expect(isExpertiseLevel('unknown')).toBe(false);
  });

  it('adapts deterministically for beginner and expert levels', () => {
    const beginner = adaptProductDeterministically(
      SAMPLE_PRODUCT,
      'beginner',
      'premier bikepacking',
    );
    const expert = adaptProductDeterministically(SAMPLE_PRODUCT, 'expert');
    expect(beginner.source).toBe('fallback');
    expect(beginner.summary).toContain('premier bikepacking');
    expect(expert.highlights.some((h) => h.includes('Transmission'))).toBe(
      true,
    );
  });

  it('parses fenced LLM JSON and falls back cleanly on invalid JSON', () => {
    const ok = parseLlmAdaptation(
      '```json\n{"headline":"Titre IA","summary":"Résumé IA","highlights":["Point 1"]}\n```',
      SAMPLE_PRODUCT,
      'intermediate',
    );
    expect(ok.source).toBe('llm');
    expect(ok.headline).toBe('Titre IA');

    const bad = parseLlmAdaptation(
      'not valid json',
      SAMPLE_PRODUCT,
      'intermediate',
    );
    expect(bad.source).toBe('fallback');
    expect(bad.headline).toContain(SAMPLE_PRODUCT.name);
  });
});
