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

export function TagList({ items, label }: { items: string[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={styles.tags} aria-label={label}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className={styles.tag}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function NoticeBox({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warning' | 'eco';
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.notice} data-tone={tone}>
      {title && <p className={styles.noticeTitle}>{title}</p>}
      <div className={styles.noticeBody}>{children}</div>
    </div>
  );
}
