import type { ExpertiseLevel } from '@smart/ai-content';
import type { Product } from '@smart/product-data';

export interface EcosystemItem {
  title: string;
  reason: string;
  category: string;
}

export interface CommunityReview {
  id: string;
  author: string;
  level: ExpertiseLevel;
  terrain: string;
  rating: number;
  title: string;
  comment: string;
}

const RACKET_SPORTS = new Set([
  'tennis',
  'badminton',
  'padel',
  'squash',
  'pickleball',
]);

const CYCLING_SPORTS = new Set([
  'gravel',
  'cyclotourisme',
  'vélo route',
  'vtt',
]);

/** Derives contextual accessories purely from product profile and sports. */
export function getContextualEcosystem(product: Product): EcosystemItem[] {
  const lowerSports = product.sports.map((s) => s.toLowerCase());
  const isRacket = lowerSports.some((s) => RACKET_SPORTS.has(s));
  const isCycling = lowerSports.some((s) => CYCLING_SPORTS.has(s));

  if (isCycling || product.profile === 'technical') {
    return [
      {
        title: 'Casque gravel / route ventilé',
        reason: 'Protection indispensable hors route et sur bitume.',
        category: 'Sécurité',
      },
      {
        title: 'Sacoche de cadre étanche bikepacking',
        reason:
          'Exploite les œillets de fixation pour vos sorties longue distance.',
        category: 'Bagagerie',
      },
      {
        title: 'Kit réparation tubeless & mini-pompe',
        reason: 'Pour repartir en autonomie sur chemins caillouteux.',
        category: 'Atelier terrain',
      },
    ];
  }

  if (isRacket) {
    return [
      {
        title: 'Chaussures de tennis multi-surfaces',
        reason: 'Maintien latéral complémentaire à la bouclette amortissante.',
        category: 'Chaussant',
      },
      {
        title: 'Surgrips absorbants (lot de 3)',
        reason: 'Évacue la transpiration lors des échanges prolongés.',
        category: 'Prise en main',
      },
      {
        title: 'Tube de balles pressurisées',
        reason: 'Rebond régulier sur dur comme sur terre battue.',
        category: 'Terrain',
      },
    ];
  }

  return [
    {
      title: 'Gourde isotherme sport 750 ml',
      reason: 'Hydratation adaptée à toutes vos séances.',
      category: 'Hydratation',
    },
    {
      title: 'Sac de sport compartimenté',
      reason: 'Sépare le linge humide du reste de votre équipement.',
      category: 'Transport',
    },
  ];
}

/** Recommends a frame size from rider height (cm) against available sizes. */
export function recommendTechnicalSize(
  heightCm: number,
  availableSizes: string[],
): { size: string; note: string } {
  const brackets: { maxCm: number; code: string; range: string }[] = [
    { maxCm: 164, code: 'XS', range: '155 – 164 cm' },
    { maxCm: 172, code: 'S', range: '165 – 172 cm' },
    { maxCm: 180, code: 'M', range: '173 – 180 cm' },
    { maxCm: 188, code: 'L', range: '181 – 188 cm' },
    { maxCm: 195, code: 'XL', range: '189 – 195 cm' },
    { maxCm: 230, code: 'XXL', range: '196 cm et +' },
  ];
  const match = brackets.find((b) => heightCm <= b.maxCm) ?? brackets[2];
  const resolved = availableSizes.includes(match.code)
    ? match.code
    : (availableSizes[Math.floor(availableSizes.length / 2)] ?? match.code);
  return {
    size: resolved,
    note: `Taille recommandée pour ${heightCm} cm (plage ${match.range}). Entre deux tailles : choisissez la plus petite pour l'agilité, la plus grande pour le confort.`,
  };
}

/** Recommends a shoe/sock size from foot length (cm) against available EU sizes. */
export function recommendEverydaySize(
  footCm: number,
  availableSizes: string[],
): { size: string; note: string } {
  const code = footCm < 24.3 ? '35/38' : footCm < 27.0 ? '39/42' : '43/46';
  const resolved = availableSizes.includes(code)
    ? code
    : (availableSizes[0] ?? code);
  return {
    size: resolved,
    note: `Pour un pied de ${footCm.toFixed(1).replace('.', ',')} cm, la plage ${resolved} assure un bon maintien sans comprimer les orteils.`,
  };
}

/** Generates representative community reviews aligned with the product profile. */
export function getProfileCommunityReviews(
  product: Product,
): CommunityReview[] {
  const sport = product.sports[0] ?? 'sport';
  if (product.profile === 'technical') {
    return [
      {
        id: 'rev-tech-expert',
        author: 'Camille D.',
        level: 'expert',
        terrain: `Chemins & ${sport}`,
        rating: 5,
        title: 'Géométrie saine et transmission précise',
        comment:
          'Le passage des vitesses reste franc même dans la boue et le dégagement pour pneus larges donne une vraie confiance en descente.',
      },
      {
        id: 'rev-tech-inter',
        author: 'Thomas L.',
        level: 'intermediate',
        terrain: 'Sorties week-end 60 km',
        rating: 4,
        title: 'Très polyvalent route et pistes forestières',
        comment:
          'Confortable sur les longues sorties grâce aux pneus larges. Pensez à vérifier la pression avant les portions engagées.',
      },
      {
        id: 'rev-tech-beg',
        author: 'Nadia B.',
        level: 'beginner',
        terrain: 'Voie verte & gravier léger',
        rating: 5,
        title: 'Rassurant pour un premier passage au gravel',
        comment:
          'Les freins à disque hydrauliques demandent peu d’effort aux mains et la position reste accessible sans douleur aux épaules.',
      },
    ];
  }

  return [
    {
      id: 'rev-day-beg',
      author: 'Lucas M.',
      level: 'beginner',
      terrain: `Entraînement ${sport}`,
      rating: 5,
      title: 'Confortables dès la première séance',
      comment:
        'Aucune ampoule après 2 heures de jeu, la bouclette sous le pied amortit bien les appuis répétés.',
    },
    {
      id: 'rev-day-inter',
      author: 'Sarah K.',
      level: 'intermediate',
      terrain: '3 séances / semaine',
      rating: 5,
      title: 'Ne glissent pas dans la chaussure',
      comment:
        'La bande élastique au milieu du pied tient bien même après plusieurs lavages à 40 °C.',
    },
    {
      id: 'rev-day-expert',
      author: 'Julien R.',
      level: 'expert',
      terrain: 'Tournois intensifs',
      rating: 4,
      title: 'Excellent rapport durabilité / prix',
      comment:
        'Renfort talon-pointe efficace pour les reprises d’appui agressives ; le lot de 3 paires permet une bonne rotation.',
    },
  ];
}
