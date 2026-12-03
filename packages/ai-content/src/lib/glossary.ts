import type { GlossaryEntry } from './ai-content.ts';

/** Plain-French explanations of sport-tech jargon, matched case-insensitively. */
export const GLOSSARY: (GlossaryEntry & { pattern: RegExp })[] = [
  {
    term: '1x12',
    pattern: /\b1\s?x\s?12\b|mono\s?plateau/i,
    explanation:
      'Un seul plateau devant et 12 vitesses derrière : moins de réglages, moins de pannes.',
  },
  {
    term: 'Cassette 11/44',
    pattern: /cassette\s*11\s*\/\s*44|11-44/i,
    explanation:
      'Grand écart entre le plus petit et le plus grand pignon : de quoi monter les côtes raides sans forcer.',
  },
  {
    term: 'Freins à disque hydrauliques',
    pattern:
      /disques?\s+hydrauliques?|freins? à disques? hydrauliques?|hydraulique/i,
    explanation:
      'Freinage puissant et dosable même sous la pluie, avec peu d’effort sur les leviers.',
  },
  {
    term: 'Fourche carbone',
    pattern: /fourche\s+carbone/i,
    explanation:
      'Plus légère et absorbe mieux les vibrations qu’une fourche en métal.',
  },
  {
    term: 'Tubeless',
    pattern: /tubeless/i,
    explanation:
      'Pneu sans chambre à air : moins de crevaisons et on peut rouler moins gonflé pour le confort.',
  },
  {
    term: 'Géométrie',
    pattern: /géométrie/i,
    explanation:
      'Les dimensions du cadre, qui décident si vous êtes plutôt droit (confort) ou allongé (vitesse).',
  },
  {
    term: 'Gravel',
    pattern: /\bgravel\b/i,
    explanation:
      'Vélo à mi-chemin entre route et VTT, fait pour les chemins comme pour le bitume.',
  },
  {
    term: 'Bikepacking',
    pattern: /bikepacking/i,
    explanation:
      'Voyage à vélo avec des sacoches fixées directement sur le cadre.',
  },
  {
    term: 'Bouclette',
    pattern: /bouclette/i,
    explanation:
      'Tricot en petites boucles sous le pied : plus épais, donc plus d’amorti et moins d’ampoules.',
  },
  {
    term: 'Élasthanne',
    pattern: /élasthanne/i,
    explanation: 'Fibre élastique qui garde la chaussette bien en place.',
  },
  {
    term: 'Pneus 45 mm',
    pattern: /45\s?mm/i,
    explanation:
      'Pneus larges : plus d’adhérence et de confort sur terre et graviers.',
  },
  {
    term: 'Aluminium 6061',
    pattern: /6061/i,
    explanation:
      'Alliage d’aluminium léger et solide, très utilisé pour les cadres.',
  },
];

/** Glossary entries whose term appears in any of the given texts (each term once). */
export function findJargon(texts: string[]): GlossaryEntry[] {
  const joined = texts.join('\n');
  return GLOSSARY.filter((g) => g.pattern.test(joined)).map(
    ({ term, explanation }) => ({ term, explanation }),
  );
}
