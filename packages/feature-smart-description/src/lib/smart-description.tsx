import { useEffect, useId, useMemo, useState } from 'react';
import {
  LEVEL_LABELS,
  adaptProductDeterministically,
  type AdaptContentResponse,
  type ExpertiseLevel,
} from '@smart/ai-content';
import type { Product } from '@smart/product-data';
import { NoticeBox, Rating, Section, SpecList, TagList } from '@smart/ui';
import {
  getContextualEcosystem,
  getProfileCommunityReviews,
  recommendEverydaySize,
  recommendTechnicalSize,
} from './ecosystem';
import styles from './smart-description.module.css';

export interface SmartDescriptionProps {
  product: Product;
  expertiseLevel?: ExpertiseLevel;
  onExpertiseLevelChange?: (level: ExpertiseLevel) => void;
  intent?: string;
  onIntentChange?: (intent: string) => void;
  onAdaptSubmit?: (intent: string) => void;
  adaptedContent?: AdaptContentResponse | null;
  isAdapting?: boolean;
  cleanReading?: boolean;
  onSpeak?: (text: string) => void;
  isSpeaking?: boolean;
  speechSupported?: boolean;
}

const LEVELS: ExpertiseLevel[] = ['beginner', 'intermediate', 'expert'];

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

/**
 * Chameleon product page: same normalized `Product` contract, layout and tools
 * chosen dynamically by `product.profile` (`everyday` | `technical`).
 */
export function SmartDescription({
  product,
  expertiseLevel: controlledLevel,
  onExpertiseLevelChange,
  intent: controlledIntent,
  onIntentChange,
  onAdaptSubmit,
  adaptedContent,
  isAdapting = false,
  cleanReading = false,
  onSpeak,
  isSpeaking = false,
  speechSupported = false,
}: SmartDescriptionProps) {
  const [internalLevel, setInternalLevel] =
    useState<ExpertiseLevel>('intermediate');
  const [internalIntent, setInternalIntent] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? '');

  const level = controlledLevel ?? internalLevel;
  const intent = controlledIntent ?? internalIntent;

  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedColorIndex(0);
    setSelectedSize(product.sizes[0] ?? '');
  }, [product.id, product.sizes]);

  const resolvedAdaptation = useMemo(
    () =>
      adaptedContent ?? adaptProductDeterministically(product, level, intent),
    [adaptedContent, product, level, intent],
  );

  const handleLevelChange = (next: ExpertiseLevel) => {
    if (onExpertiseLevelChange) {
      onExpertiseLevelChange(next);
    } else {
      setInternalLevel(next);
    }
  };

  const handleIntentChange = (next: string) => {
    if (onIntentChange) {
      onIntentChange(next);
    } else {
      setInternalIntent(next);
    }
  };

  const mainImage = product.images[activeImageIndex] ?? product.images[0];
  const galleryThumbs = product.images.slice(0, 5);
  const intentInputId = useId();

  return (
    <article
      className={styles.page}
      data-profile={product.profile}
      data-clean-reading={cleanReading ? 'true' : 'false'}
      aria-labelledby="product-title"
    >
      <header className={styles.hero}>
        <div className={styles.heroInfo}>
          <div className={styles.metaRow}>
            <span className={styles.brand}>{product.brand}</span>
            <span className={styles.profileBadge}>
              {product.profile === 'technical'
                ? 'Profil technique & équipement'
                : 'Profil essentiel & quotidien'}
            </span>
          </div>

          <h1 id="product-title" className={styles.title} tabIndex={-1}>
            {product.name}
          </h1>

          <div className={styles.ratingPriceRow}>
            <Rating
              average={product.rating.average}
              count={product.rating.count}
            />
            {typeof product.price === 'number' && (
              <p className={styles.price}>{formatEuro(product.price)}</p>
            )}
          </div>

          <p className={styles.catchline}>{product.catchline}</p>

          {!cleanReading && (
            <>
              <TagList
                label="Sports et niveaux associés"
                items={[
                  ...product.practiceLevels,
                  ...product.sports.slice(0, 4),
                ]}
              />

              {product.colors.length > 0 && (
                <div className={styles.swatches}>
                  <span className={styles.swatchLabel}>
                    Coloris :{' '}
                    <strong>
                      {product.colors[selectedColorIndex]?.label ??
                        product.colors[0].label}
                    </strong>
                  </span>
                  <div
                    className={styles.swatchList}
                    role="group"
                    aria-label="Coloris disponibles"
                  >
                    {product.colors.map((color, idx) => (
                      <button
                        key={`${color.label}-${idx}`}
                        type="button"
                        className={styles.swatchButton}
                        aria-label={`Coloris ${color.label}`}
                        aria-pressed={selectedColorIndex === idx}
                        onClick={() => setSelectedColorIndex(idx)}
                      >
                        <span
                          className={styles.swatchDot}
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {!cleanReading && mainImage && (
          <div className={styles.gallery}>
            <div className={styles.heroImageFrame}>
              <img
                src={mainImage}
                alt={`${product.name} — vue ${activeImageIndex + 1}`}
                width={520}
                height={520}
                fetchPriority="high"
                className={styles.heroImage}
              />
            </div>
            {galleryThumbs.length > 1 && (
              <div
                className={styles.thumbStrip}
                role="group"
                aria-label="Galerie d'images du produit"
              >
                {galleryThumbs.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    className={styles.thumbButton}
                    aria-label={`Afficher la vue ${idx + 1} de ${product.name}`}
                    aria-pressed={activeImageIndex === idx}
                    onClick={() => setActiveImageIndex(idx)}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                      width={72}
                      height={72}
                      loading="lazy"
                      className={styles.thumbImage}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      <section aria-labelledby="ai-adapt-title" className={styles.aiPanel}>
        <div className={styles.aiHeader}>
          <div>
            <h2 id="ai-adapt-title" className={styles.aiHeading}>
              Description adaptée à votre niveau
            </h2>
            <p className={styles.aiSubtext}>
              Personnalisez le vocabulaire et les informations clés selon votre
              pratique.
            </p>
          </div>
          <span className={styles.aiSourceBadge} aria-live="polite">
            {isAdapting
              ? 'Adaptation en cours…'
              : resolvedAdaptation.source === 'llm'
                ? 'IA en direct'
                : 'Mode hors-ligne intelligent'}
          </span>
        </div>

        <div className={styles.aiControls}>
          <div
            className={styles.levelGroup}
            role="group"
            aria-label="Niveau de pratique"
          >
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={styles.levelButton}
                aria-pressed={level === lvl}
                onClick={() => handleLevelChange(lvl)}
              >
                {LEVEL_LABELS[lvl]}
              </button>
            ))}
          </div>

          <form
            className={styles.intentForm}
            onSubmit={(e) => {
              e.preventDefault();
              onAdaptSubmit?.(intent);
            }}
          >
            <label htmlFor={intentInputId} className={styles.intentLabel}>
              Contexte d&apos;usage (optionnel)
            </label>
            <div className={styles.intentRow}>
              <input
                id={intentInputId}
                type="text"
                className={styles.intentInput}
                value={intent}
                onChange={(e) => handleIntentChange(e.target.value)}
                placeholder={
                  product.profile === 'technical'
                    ? 'Ex. premier bikepacking, chemins humides'
                    : 'Ex. tournoi sur terre battue, reprise'
                }
              />
              {onAdaptSubmit && (
                <button type="submit" className={styles.primaryButton}>
                  Adapter
                </button>
              )}
            </div>
          </form>
        </div>

        <div className={styles.aiCard} aria-busy={isAdapting}>
          <h3 className={styles.aiCardHeadline}>
            {resolvedAdaptation.headline}
          </h3>
          <p className={styles.aiCardSummary}>{resolvedAdaptation.summary}</p>
          <ul className={styles.aiHighlights}>
            {resolvedAdaptation.highlights.map((item, idx) => (
              <li key={`${item}-${idx}`}>{item}</li>
            ))}
          </ul>
          {onSpeak && (
            <div className={styles.audioRow}>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={!speechSupported}
                aria-pressed={isSpeaking}
                onClick={() =>
                  onSpeak(
                    resolvedAdaptation.audioScript ??
                      `${resolvedAdaptation.headline}. ${resolvedAdaptation.summary}`,
                  )
                }
              >
                {isSpeaking
                  ? 'Arrêter la lecture audio'
                  : 'Écouter le résumé audio'}
              </button>
              {!speechSupported && (
                <span className={styles.mutedNote}>
                  Synthèse vocale indisponible sur ce navigateur.
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {product.profile === 'technical' ? (
        <TechnicalLayout
          product={product}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          cleanReading={cleanReading}
        />
      ) : (
        <EverydayLayout
          product={product}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          cleanReading={cleanReading}
        />
      )}

      {!cleanReading && (
        <SmartReviewsSection product={product} activeLevel={level} />
      )}
    </article>
  );
}

interface ProfileLayoutProps {
  product: Product;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  cleanReading: boolean;
}

function EverydayLayout({
  product,
  selectedSize,
  onSelectSize,
  cleanReading,
}: ProfileLayoutProps) {
  const [packCount, setPackCount] = useState<1 | 3 | 5>(3);
  const [footCm, setFootCm] = useState(25.5);
  const footInputId = useId();

  const unitPrice = product.price ?? 0;
  const discount = packCount === 5 ? 0.85 : packCount === 3 ? 0.9 : 1;
  const totalPrice = unitPrice * packCount * discount;
  const sizeAdvice = useMemo(
    () => recommendEverydaySize(footCm, product.sizes),
    [footCm, product.sizes],
  );
  const ecosystem = useMemo(() => getContextualEcosystem(product), [product]);

  return (
    <div className={styles.layoutGrid}>
      <Section id="benefits" title="Pourquoi vous allez l'aimer">
        <SpecList items={product.benefits} />
      </Section>

      <Section id="pack-simulator" title="Achat malin & pointure">
        <div className={styles.simulatorGrid}>
          <div>
            <p className={styles.subTitle}>Choisissez votre lot</p>
            <div
              className={styles.chipGroup}
              role="group"
              aria-label="Quantité par lot"
            >
              {([1, 3, 5] as const).map((qty) => (
                <button
                  key={qty}
                  type="button"
                  className={styles.chipButton}
                  aria-pressed={packCount === qty}
                  onClick={() => setPackCount(qty)}
                >
                  {qty === 1
                    ? 'À l’unité'
                    : qty === 3
                      ? 'Lot de 3 (-10 %)'
                      : 'Lot de 5 (-15 %)'}
                </button>
              ))}
            </div>
            {unitPrice > 0 && (
              <p className={styles.totalLine}>
                Total estimé : <strong>{formatEuro(totalPrice)}</strong>{' '}
                <span className={styles.mutedNote}>
                  ({formatEuro(totalPrice / packCount)} / lot)
                </span>
              </p>
            )}
          </div>

          {product.sizes.length > 0 && (
            <div>
              <p className={styles.subTitle}>Pointures disponibles</p>
              <div
                className={styles.chipGroup}
                role="group"
                aria-label="Pointure"
              >
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={styles.chipButton}
                    aria-pressed={selectedSize === size}
                    onClick={() => onSelectSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles.calculatorBox}>
          <label htmlFor={footInputId} className={styles.calcLabel}>
            Guide taille malin — longueur du pied (cm) :{' '}
            <strong>{footCm.toFixed(1).replace('.', ',')} cm</strong>
          </label>
          <input
            id={footInputId}
            type="range"
            min={21.5}
            max={30.5}
            step={0.5}
            value={footCm}
            onChange={(e) => setFootCm(Number(e.target.value))}
            className={styles.rangeInput}
          />
          <NoticeBox title={`Pointure conseillée : ${sizeAdvice.size}`}>
            <p>{sizeAdvice.note}</p>
          </NoticeBox>
        </div>
      </Section>

      <Section id="durability" title="Composition, durabilité & impact">
        {product.composition && (
          <p className={styles.leadText}>
            <strong>Composition :</strong> {product.composition}
          </p>
        )}
        <p>
          <strong>Garantie :</strong> {product.guaranteeYears} an
          {product.guaranteeYears > 1 ? 's' : ''}{' '}
          {product.guaranteeDetails ? `— ${product.guaranteeDetails}` : ''}
        </p>
        {typeof product.climateImpactKgCO2e === 'number' && (
          <NoticeBox
            tone="eco"
            title={`Empreinte climat : ${product.climateImpactKgCO2e.toFixed(2).replace('.', ',')} kg CO₂e`}
          >
            <p>
              Évaluation du cycle de vie complet (production, transport, usage
              et fin de vie). Pensez au lavage à 30–40 °C sans sèche-linge pour
              prolonger les fibres et déposer vos textiles usagés en borne
              Decathlon Seconde Vie.
            </p>
          </NoticeBox>
        )}
      </Section>

      <Section id="care" title="Entretien">
        {product.care && <p>{product.care}</p>}
        {product.careSteps && product.careSteps.length > 0 && (
          <ul className={styles.bulletList}>
            {product.careSteps.map((step, idx) => (
              <li key={`${step}-${idx}`}>{step}</li>
            ))}
          </ul>
        )}
      </Section>

      {!cleanReading && (
        <Section id="ecosystem" title="Écosystème sport">
          <ul className={styles.ecosystemGrid}>
            {ecosystem.map((item) => (
              <li key={item.title} className={styles.ecosystemCard}>
                <span className={styles.ecoCategory}>{item.category}</span>
                <strong>{item.title}</strong>
                <p>{item.reason}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function TechnicalLayout({
  product,
  selectedSize,
  onSelectSize,
  cleanReading,
}: ProfileLayoutProps) {
  const [heightCm, setHeightCm] = useState(176);
  const [inseamCm, setInseamCm] = useState(83);
  const heightId = useId();
  const inseamId = useId();

  const sizeGuide = useMemo(
    () => recommendTechnicalSize(heightCm, product.sizes),
    [heightCm, product.sizes],
  );
  const saddleHeightMm = Math.round(inseamCm * 8.85);
  const ecosystem = useMemo(() => getContextualEcosystem(product), [product]);

  return (
    <div className={styles.layoutGrid}>
      <Section id="specs" title="Fiche technique">
        <div className={styles.quickMetrics}>
          {product.weight && (
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Masse</span>
              <strong className={styles.metricValue}>
                {product.weight} kg
              </strong>
            </div>
          )}
          {product.composition && (
            <div className={styles.metricTile}>
              <span className={styles.metricLabel}>Matériau</span>
              <strong className={styles.metricValue}>
                {product.composition}
              </strong>
            </div>
          )}
          <div className={styles.metricTile}>
            <span className={styles.metricLabel}>Garantie</span>
            <strong className={styles.metricValue}>
              {product.guaranteeYears} ans+
            </strong>
          </div>
        </div>
        <SpecList items={product.specs} />
      </Section>

      <Section id="size-guide" title="Guide des tailles & géométrie">
        {product.sizes.length > 0 && (
          <div
            className={styles.chipGroup}
            role="group"
            aria-label="Tailles de cadre disponibles"
          >
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                className={styles.chipButton}
                aria-pressed={selectedSize === size}
                onClick={() => onSelectSize(size)}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        <div className={styles.calculatorGrid}>
          <div className={styles.calculatorBox}>
            <label htmlFor={heightId} className={styles.calcLabel}>
              Votre taille (cm) : <strong>{heightCm} cm</strong>
            </label>
            <input
              id={heightId}
              type="range"
              min={155}
              max={200}
              step={1}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className={styles.rangeInput}
            />
          </div>

          <div className={styles.calculatorBox}>
            <label htmlFor={inseamId} className={styles.calcLabel}>
              Entrejambe (cm) : <strong>{inseamCm} cm</strong>
            </label>
            <input
              id={inseamId}
              type="range"
              min={70}
              max={98}
              step={1}
              value={inseamCm}
              onChange={(e) => setInseamCm(Number(e.target.value))}
              className={styles.rangeInput}
            />
          </div>
        </div>

        <NoticeBox title={`Taille conseillée : ${sizeGuide.size}`}>
          <p>{sizeGuide.note}</p>
          <p>
            Hauteur de selle de départ estimée (axe de pédalier → creux de
            selle) : <strong>{saddleHeightMm} mm</strong>.
          </p>
        </NoticeBox>
      </Section>

      <Section id="features" title="Composants & conception">
        <div className={styles.accordionList}>
          {product.features.map((feature, idx) => (
            <details
              key={`${feature.label}-${idx}`}
              className={styles.accordionItem}
              open={idx < 2}
            >
              <summary className={styles.accordionSummary}>
                {feature.label}
              </summary>
              <div className={styles.accordionBody}>
                <p>{feature.value}</p>
              </div>
            </details>
          ))}
        </div>
      </Section>

      <Section id="workshop" title="Atelier, réparabilité & Seconde Vie">
        <p>
          <strong>Garantie constructeur :</strong> {product.guaranteeYears} an
          {product.guaranteeYears > 1 ? 's' : ''}{' '}
          {product.guaranteeDetails ? `— ${product.guaranteeDetails}` : ''}
        </p>
        {product.care && (
          <p>
            <strong>Entretien atelier :</strong> {product.care}
          </p>
        )}
        {product.storage && (
          <p>
            <strong>Stockage :</strong> {product.storage}
          </p>
        )}
        {product.labTests && (
          <NoticeBox title="Validation laboratoire & terrain">
            <p>{product.labTests}</p>
          </NoticeBox>
        )}
        <div className={styles.linksRow}>
          {product.manualUrl && (
            <a
              href={product.manualUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.actionLink}
            >
              Télécharger la notice technique (PDF)
            </a>
          )}
          {product.sparePartsPath && (
            <span className={styles.spareBadge}>
              Pièces détachées disponibles en Atelier Decathlon
            </span>
          )}
        </div>
      </Section>

      {product.usageRestriction && (
        <Section id="safety" title="Sécurité">
          <NoticeBox tone="warning" title="Précautions d'usage">
            <p>{product.usageRestriction}</p>
          </NoticeBox>
        </Section>
      )}

      {!cleanReading && (
        <Section id="ecosystem" title="Équipement complémentaire terrain">
          <ul className={styles.ecosystemGrid}>
            {ecosystem.map((item) => (
              <li key={item.title} className={styles.ecosystemCard}>
                <span className={styles.ecoCategory}>{item.category}</span>
                <strong>{item.title}</strong>
                <p>{item.reason}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function SmartReviewsSection({
  product,
  activeLevel,
}: {
  product: Product;
  activeLevel: ExpertiseLevel;
}) {
  const [filterLevel, setFilterLevel] = useState<'all' | ExpertiseLevel>('all');
  const [query, setQuery] = useState('');
  const searchId = useId();

  const reviews = useMemo(() => {
    const base = getProfileCommunityReviews(product);
    const normalizedQuery = query.trim().toLowerCase();
    return base
      .filter((r) => (filterLevel === 'all' ? true : r.level === filterLevel))
      .filter((r) =>
        normalizedQuery
          ? `${r.title} ${r.comment} ${r.terrain}`
              .toLowerCase()
              .includes(normalizedQuery)
          : true,
      )
      .sort((a, b) => {
        if (a.level === activeLevel && b.level !== activeLevel) return -1;
        if (b.level === activeLevel && a.level !== activeLevel) return 1;
        return b.rating - a.rating;
      });
  }, [product, filterLevel, query, activeLevel]);

  return (
    <Section id="reviews" title="Avis triés par pratique">
      <div className={styles.reviewsControls}>
        <div
          className={styles.chipGroup}
          role="group"
          aria-label="Filtrer les avis par niveau"
        >
          <button
            type="button"
            className={styles.chipButton}
            aria-pressed={filterLevel === 'all'}
            onClick={() => setFilterLevel('all')}
          >
            Tous les niveaux
          </button>
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={styles.chipButton}
              aria-pressed={filterLevel === lvl}
              onClick={() => setFilterLevel(lvl)}
            >
              {LEVEL_LABELS[lvl]}
            </button>
          ))}
        </div>

        <div className={styles.reviewSearch}>
          <label htmlFor={searchId} className={styles.visuallyHidden}>
            Rechercher dans les avis
          </label>
          <input
            id={searchId}
            type="search"
            className={styles.intentInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer par terrain ou mot-clé…"
          />
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className={styles.mutedNote}>
          Aucun avis ne correspond à ce filtre.
        </p>
      ) : (
        <ul className={styles.reviewsList}>
          {reviews.map((review) => (
            <li key={review.id} className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <strong>{review.author}</strong>
                <span className={styles.ecoCategory}>
                  {LEVEL_LABELS[review.level]} · {review.terrain}
                </span>
                <span aria-label={`Note ${review.rating} sur 5`}>
                  {'★'.repeat(review.rating)}
                </span>
              </div>
              <p className={styles.reviewTitle}>{review.title}</p>
              <p className={styles.reviewBody}>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
