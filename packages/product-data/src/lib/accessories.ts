import type { Product } from './product.model.ts';

export interface Accessory {
  id: string;
  name: string;
  /** Why it is suggested, in French (UI copy). */
  reason: string;
  /** Which products it fits: matched against `product.sports` and `product.nature`. */
  matches: string[];
  priceFrom: number;
  /** Search link on decathlon.fr (illustrative curated list, not live catalog data). */
  url: string;
}

const search = (q: string) =>
  `https://www.decathlon.fr/search?Ntt=${encodeURIComponent(q)}`;

/** Curated, illustrative accessory catalog. Extend freely. */
export const ACCESSORIES: Accessory[] = [
  {
    id: 'gravel-helmet',
    name: 'Casque vélo gravel',
    reason: 'Indispensable dès la première sortie.',
    matches: ['gravel', 'cyclotourisme'],
    priceFrom: 39.99,
    url: search('casque gravel'),
  },
  {
    id: 'bikepacking-bags',
    name: 'Sacoches bikepacking',
    reason: 'Le GRVL AF accepte une charge : partez en itinérance.',
    matches: ['gravel', 'cyclotourisme'],
    priceFrom: 29.99,
    url: search('sacoche bikepacking'),
  },
  {
    id: 'repair-kit',
    name: 'Kit réparation tubeless',
    reason: 'Crevaison sur les chemins ? Réparez en 2 minutes.',
    matches: ['gravel'],
    priceFrom: 9.99,
    url: search('kit réparation tubeless'),
  },
  {
    id: 'bike-lights',
    name: 'Éclairage avant/arrière',
    reason: 'Obligatoire et utile en sous-bois.',
    matches: ['gravel', 'cyclotourisme'],
    priceFrom: 19.99,
    url: search('eclairage velo'),
  },
  {
    id: 'gravel-socks',
    name: 'Chaussettes vélo respirantes',
    reason: 'Le confort se joue aussi aux pieds.',
    matches: ['gravel', 'cyclotourisme'],
    priceFrom: 6.99,
    url: search('chaussettes velo'),
  },
  {
    id: 'tennis-wristband',
    name: 'Poignets éponge',
    reason: 'Le duo classique avec des chaussettes de tennis.',
    matches: ['tennis', 'badminton', 'padel', 'squash'],
    priceFrom: 3.99,
    url: search('poignet eponge tennis'),
  },
  {
    id: 'tennis-balls',
    name: 'Balles de tennis (tube de 4)',
    reason: 'Prêt pour le prochain match.',
    matches: ['tennis'],
    priceFrom: 5.99,
    url: search('balles tennis'),
  },
  {
    id: 'insoles',
    name: 'Semelles de confort',
    reason: 'Complète l’amorti de la bouclette.',
    matches: ['chaussettes'],
    priceFrom: 9.99,
    url: search('semelles sport'),
  },
];

/** Accessories relevant to a product, best matches first. */
export function recommendAccessories(product: Product, limit = 3): Accessory[] {
  const keys = new Set(
    [...product.sports, product.nature].map((k) => k.toLowerCase()),
  );
  return ACCESSORIES.map((a) => ({
    a,
    score: a.matches.filter((m) => keys.has(m)).length,
  }))
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map(({ a }) => a);
}
