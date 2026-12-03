import { useEffect, useId, useState } from 'react';
import {
  EXPERTISE_LEVELS,
  LEVEL_LABELS,
  adaptContent,
  rankReviews,
  type AdaptContentResponse,
  type ExpertiseLevel,
} from '@smart/ai-content';
import { getReviews, type Product } from '@smart/product-data';
import { Badge, Disclosure, IconSparkles, Section } from '@smart/ui';
import styles from './smart-description.module.css';

export function LevelPicker({
  level,
  onChange,
}: {
  level: ExpertiseLevel;
  onChange: (level: ExpertiseLevel) => void;
}) {
  const name = useId();
  return (
    <fieldset className={styles.levels}>
      <legend>Mon niveau</legend>
      {EXPERTISE_LEVELS.map((l) => (
        <label key={l} data-checked={level === l || undefined}>
          <input
            type="radio"
            name={name}
            value={l}
            checked={level === l}
            onChange={() => onChange(l)}
          />
          {LEVEL_LABELS[l]}
        </label>
      ))}
    </fieldset>
  );
}

export interface PersonalizedBlockProps {
  product: Product;
  level: ExpertiseLevel;
  /** POST endpoint for AI personalisation. Omit to hide the AI button. */
  aiEndpoint?: string;
}

export function PersonalizedBlock({
  product,
  level,
  aiEndpoint,
}: PersonalizedBlockProps) {
  const intentId = useId();
  const [intent, setIntent] = useState('');
  const [content, setContent] = useState<AdaptContentResponse>(() =>
    adaptContent(product, level),
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  useEffect(() => {
    setContent(adaptContent(product, level));
    setStatus('idle');
  }, [product, level]);

  const personalize = async () => {
    if (!aiEndpoint) return;
    setStatus('loading');
    try {
      const res = await fetch(aiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          level,
          intent: intent || undefined,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setContent((await res.json()) as AdaptContentResponse);
      setStatus('idle');
    } catch {
      setContent(adaptContent(product, level, intent || undefined));
      setStatus('error');
    }
  };

  return (
    <Section id="for-you" title={`Pour vous — ${LEVEL_LABELS[level]}`}>
      <div aria-live="polite" aria-busy={status === 'loading'}>
        <p>
          <Badge tone={content.source === 'llm' ? 'success' : 'neutral'}>
            {content.source === 'llm' && <IconSparkles size={14} />}
            {content.source === 'llm'
              ? 'Rédigé par IA'
              : 'Adapté automatiquement'}
          </Badge>
        </p>
        <h3>{content.headline}</h3>
        <p>{content.summary}</p>
        <ul className={styles.highlights}>
          {content.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        {content.advice.length > 0 && (
          <div className={styles.advice}>
            <strong>Nos conseils</strong>
            <ul>
              {content.advice.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        )}
        {content.glossary.length > 0 && (
          <Disclosure
            title={`Mots techniques expliqués (${content.glossary.length})`}
          >
            <dl>
              {content.glossary.map((g) => (
                <div key={g.term}>
                  <dt>{g.term}</dt>
                  <dd>{g.explanation}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
      </div>
      {aiEndpoint && (
        <form
          className={styles.aiForm}
          onSubmit={(e) => {
            e.preventDefault();
            void personalize();
          }}
        >
          <label htmlFor={intentId}>
            Votre projet <span className={styles.optional}>(facultatif)</span>
          </label>
          <input
            id={intentId}
            type="text"
            maxLength={300}
            placeholder={
              product.profile === 'technical'
                ? 'ex. premier voyage en bikepacking'
                : 'ex. tennis 3 fois par semaine'
            }
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
          />
          <button
            type="submit"
            className="sd-btn sd-btn--accent"
            disabled={status === 'loading'}
          >
            <IconSparkles
              className={status === 'loading' ? 'sd-spin' : undefined}
            />
            {status === 'loading'
              ? 'Personnalisation…'
              : 'Personnaliser avec l’IA'}
          </button>
          {status === 'error' && (
            <p role="alert" className={styles.alert}>
              IA indisponible : contenu adapté automatiquement.
            </p>
          )}
        </form>
      )}
    </Section>
  );
}

export function ReviewsBlock({
  product,
  level,
}: {
  product: Product;
  level: ExpertiseLevel;
}) {
  const ranked = rankReviews(getReviews(product.id), level);
  if (ranked.length === 0) return null;
  return (
    <Section id="reviews" title="Avis triés pour vous" priority="secondary">
      <p className={styles.note}>
        Triés pour un profil « {LEVEL_LABELS[level]} ». Avis d’exemple rédigés
        pour la démo ({product.rating.count.toLocaleString('fr-FR')} avis réels,
        note {product.rating.average.toFixed(1)}/5).
      </p>
      <ol className={styles.reviews}>
        {ranked.slice(0, 4).map(({ review, reasons }) => (
          <li key={review.id}>
            <p className={styles.reviewHead}>
              <strong>{review.title}</strong>
              <span>
                {review.rating}/5 · {LEVEL_LABELS[review.authorLevel]}
              </span>
            </p>
            <p>{review.body}</p>
            {reasons.length > 0 && (
              <p className={styles.note}>Mis en avant : {reasons.join(', ')}</p>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}
