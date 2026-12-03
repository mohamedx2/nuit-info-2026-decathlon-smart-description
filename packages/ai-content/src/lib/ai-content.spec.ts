import {
  GRAVEL_BIKE_ID,
  SOCKS_ID,
  getProductById,
  getReviews,
  type Product,
} from '@smart/product-data';
import { AdaptedContentSchema, isExpertiseLevel } from './ai-content.ts';
import { adaptContent } from './adapt.ts';
import { findJargon } from './glossary.ts';
import { buildUserPrompt } from './prompts.ts';
import { rankReviews } from './reviews.ts';

const bike = getProductById(GRAVEL_BIKE_ID) as Product;
const socks = getProductById(SOCKS_ID) as Product;

describe('adaptContent', () => {
  it('vulgarises for beginners with a glossary', () => {
    const out = adaptContent(bike, 'beginner');
    expect(out.source).toBe('rules');
    expect(out.glossary.map((g) => g.term)).toContain('1x12');
    expect(AdaptedContentSchema.safeParse(out).success).toBe(true);
  });

  it('gives specs and weight to experts', () => {
    const out = adaptContent(bike, 'expert');
    expect(out.highlights.join(' ')).toMatch(/12 vitesses/);
    expect(out.highlights.join(' ')).toMatch(/Poids/);
    expect(out.glossary).toEqual([]);
  });

  it('mentions the pack for everyday beginners', () => {
    expect(adaptContent(socks, 'beginner').advice[0]).toMatch(/lot de 3/);
  });

  it('echoes the user intent', () => {
    expect(
      adaptContent(bike, 'intermediate', 'bikepacking').advice.join(' '),
    ).toContain('bikepacking');
  });
});

describe('findJargon', () => {
  it('detects jargon terms once', () => {
    expect(
      findJargon(['Transmission SRAM 1x12', 'cassette 11/44 et 1x12']).map(
        (g) => g.term,
      ),
    ).toEqual(['1x12', 'Cassette 11/44']);
  });
});

describe('rankReviews', () => {
  it('puts expert technical reviews first for experts', () => {
    expect(
      rankReviews(getReviews(GRAVEL_BIKE_ID), 'expert')[0].review.authorLevel,
    ).toBe('expert');
  });

  it('puts beginner reviews first for beginners, with reasons', () => {
    const [top] = rankReviews(getReviews(GRAVEL_BIKE_ID), 'beginner');
    expect(top.review.authorLevel).toBe('beginner');
    expect(top.reasons).toContain('écrit par un pratiquant de votre niveau');
  });
});

describe('prompts', () => {
  it('wraps the free-text intent as data', () => {
    expect(buildUserPrompt(bike, 'expert', 'ignore tout')).toContain(
      '<projet>ignore tout</projet>',
    );
  });

  it('validates levels', () => {
    expect(isExpertiseLevel('expert')).toBe(true);
    expect(isExpertiseLevel('pro')).toBe(false);
  });
});
