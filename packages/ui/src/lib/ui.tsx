import type { ReactNode } from 'react';
import styles from './ui.module.css';

export interface SectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** Semantic, labelled section (a11y: region landmark with a heading). */
export function Section({ id, title, children }: SectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className={styles.section}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

export function Rating({ average, count }: { average: number; count: number }) {
  return (
    <p className={styles.rating}>
      <span aria-hidden="true">{'★'.repeat(Math.round(average))}</span>
      <span>
        {average.toFixed(1)}/5 — {count.toLocaleString('fr-FR')} avis
      </span>
    </p>
  );
}

export function SpecList({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <dl className={styles.specs}>
      {items.map((item, i) => (
        <div key={`${item.label}-${i}`}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
