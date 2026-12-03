import type { Review } from '@smart/product-data';
import type { ExpertiseLevel } from './ai-content.ts';

const LEVEL_KEYWORDS: Record<ExpertiseLevel, RegExp> = {
  beginner:
    /début|premi|facile|simple|confort|prise en main|ampoule|taille|prix/i,
  intermediate: /semaine|régul|entraîn|itinéran|km|saison|lavage|réglage/i,
  expert:
    /sram|cassette|hydraul|mm\b|kg\b|rigidit|géométr|tubeless|carbone|composition|respirant|match/i,
};

export interface RankedReview {
  review: Review;
  score: number;
  /** Why it is ranked here, in French (UI copy). */
  reasons: string[];
}

/**
 * Smart review sorting: same-level reviewers first, then reviews mentioning what this level cares about,
 * critical-but-constructive reviews (3★) are kept visible, helpfulness and recency break ties.
 */
export function rankReviews(
  reviews: Review[],
  level: ExpertiseLevel,
  now = new Date(),
): RankedReview[] {
  return reviews
    .map((review) => {
      const reasons: string[] = [];
      let score = 0;
      if (review.authorLevel === level) {
        score += 3;
        reasons.push('écrit par un pratiquant de votre niveau');
      }
      if (LEVEL_KEYWORDS[level].test(`${review.title} ${review.body}`)) {
        score += 2;
        reasons.push(
          level === 'expert'
            ? 'détails techniques'
            : 'répond aux questions de votre niveau',
        );
      }
      if (review.rating <= 3) {
        score += 1;
        reasons.push('avis critique utile');
      }
      score += Math.min(review.helpfulVotes / 20, 1.5);
      const ageDays =
        (now.getTime() - new Date(review.date).getTime()) / 86_400_000;
      score += ageDays < 60 ? 0.5 : 0;
      return { review, score: Math.round(score * 100) / 100, reasons };
    })
    .sort((a, b) => b.score - a.score);
}
