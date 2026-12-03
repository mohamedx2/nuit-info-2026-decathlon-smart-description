/**
 * Customer reviews. The challenge JSON only ships aggregates (average + count), so these texts are
 * ILLUSTRATIVE samples written for the demo, flagged with `illustrative: true` and shown as such in the UI.
 */
export interface Review {
  id: string;
  productId: string;
  rating: number;
  title: string;
  body: string;
  /** ISO date. */
  date: string;
  /** Self-declared practice level of the reviewer. */
  authorLevel: 'beginner' | 'intermediate' | 'expert';
  helpfulVotes: number;
  illustrative: true;
}

const r = (review: Omit<Review, 'illustrative'>): Review => ({
  ...review,
  illustrative: true,
});

export const REVIEWS: Review[] = [
  r({
    id: 's1',
    productId: '300219',
    rating: 5,
    title: 'Confortables et solides',
    body: 'Je joue au tennis deux fois par semaine, la bouclette amortit bien et le talon renforcé tient après des mois.',
    date: '2026-09-12',
    authorLevel: 'intermediate',
    helpfulVotes: 41,
  }),
  r({
    id: 's2',
    productId: '300219',
    rating: 5,
    title: 'Parfait pour débuter',
    body: 'Premières chaussettes de sport, aucune ampoule, faciles à laver. Prix imbattable pour un lot de 3.',
    date: '2026-10-03',
    authorLevel: 'beginner',
    helpfulVotes: 18,
  }),
  r({
    id: 's3',
    productId: '300219',
    rating: 3,
    title: 'Taille un peu grand',
    body: 'Bonne qualité mais je fais du 39 et elles plissent un peu. Prenez la taille du dessous si vous êtes entre deux.',
    date: '2026-08-20',
    authorLevel: 'beginner',
    helpfulVotes: 27,
  }),
  r({
    id: 's4',
    productId: '300219',
    rating: 4,
    title: 'Bon rapport qualité/prix',
    body: 'Coton majoritaire donc moins respirant que du technique en match long, mais très bien pour l’entraînement.',
    date: '2026-07-15',
    authorLevel: 'expert',
    helpfulVotes: 12,
  }),
  r({
    id: 's5',
    productId: '300219',
    rating: 5,
    title: 'Résistent au lavage',
    body: 'Lavées à 40° des dizaines de fois, toujours en bon état. Le lot de 3 dure une saison entière.',
    date: '2026-11-02',
    authorLevel: 'intermediate',
    helpfulVotes: 9,
  }),
  r({
    id: 'b1',
    productId: '342976',
    rating: 5,
    title: 'Polyvalent et fiable',
    body: 'Transmission SRAM Apex 1x12 précise, cassette 11-44 qui passe partout. Les freins hydrauliques 160 mm sont rassurants en descente chargée.',
    date: '2026-10-21',
    authorLevel: 'expert',
    helpfulVotes: 33,
  }),
  r({
    id: 'b2',
    productId: '342976',
    rating: 4,
    title: 'Mon premier gravel',
    body: 'Je venais du VTC : position confortable, facile à prendre en main. Un peu lourd dans les côtes mais on s’y fait vite.',
    date: '2026-09-30',
    authorLevel: 'beginner',
    helpfulVotes: 25,
  }),
  r({
    id: 'b3',
    productId: '342976',
    rating: 4,
    title: 'Bikepacking réussi',
    body: '600 km en itinérance avec sacoches, pneus 45 mm parfaits sur chemins. J’ai changé la selle, le reste est top pour le prix.',
    date: '2026-08-14',
    authorLevel: 'intermediate',
    helpfulVotes: 21,
  }),
  r({
    id: 'b4',
    productId: '342976',
    rating: 3,
    title: 'Réglages à prévoir',
    body: 'Géométrie un peu longue pour moi entre M et L, j’ai dû raccourcir la potence. L’atelier Decathlon a été efficace.',
    date: '2026-07-02',
    authorLevel: 'intermediate',
    helpfulVotes: 30,
  }),
  r({
    id: 'b5',
    productId: '342976',
    rating: 5,
    title: 'Cadre alu et fourche carbone',
    body: 'Rigidité latérale correcte, la fourche carbone filtre bien. Passage tubeless sans souci, poids 10,5 kg mesuré en M.',
    date: '2026-11-10',
    authorLevel: 'expert',
    helpfulVotes: 15,
  }),
  r({
    id: 'b6',
    productId: '342976',
    rating: 5,
    title: 'Simple et efficace',
    body: 'Un seul plateau, donc pas de dérailleur avant à régler : idéal quand on débute. Je fais 40 km le week-end avec plaisir.',
    date: '2026-10-05',
    authorLevel: 'beginner',
    helpfulVotes: 11,
  }),
];

export function getReviews(productId: string): Review[] {
  return REVIEWS.filter((review) => review.productId === productId);
}
