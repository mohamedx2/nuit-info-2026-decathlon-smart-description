import { useId, useState, type ReactNode } from 'react';
import { IconChevronDown, IconStar } from './icons';
import styles from './ui.module.css';
import './tokens.css';

export interface SectionProps {
  id: string;
  title: string;
  /** Secondary sections are hidden in "clean reading" mode (anti cognitive overload). */
  priority?: 'primary' | 'secondary';
  children: ReactNode;
}

/** Semantic, labelled section (a11y: region landmark with a heading). */
export function Section({
  id,
  title,
  priority = 'primary',
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={styles.section}
      data-priority={priority}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

export function Rating({ average, count }: { average: number; count: number }) {
  const rounded = Math.round(average);
  return (
    <p className={styles.rating}>
      <span className={styles.stars} aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <IconStar
            key={i}
            size={18}
            fill={i <= rounded ? 'currentColor' : 'none'}
          />
        ))}
      </span>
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

/** Accessible disclosure (button + aria-expanded/aria-controls). */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <div className={styles.disclosure}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>{title}</span>
          <IconChevronDown className={styles.chevron} />
        </button>
      </h3>
      <div id={panelId} hidden={!open}>
        {children}
      </div>
    </div>
  );
}

/** Collapsible list: one disclosure per item (long technical texts). */
export function DisclosureList({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div>
      {items.map((item, i) => (
        <Disclosure key={`${item.label}-${i}`} title={item.label}>
          <p className={styles.prewrap}>{item.value}</p>
        </Disclosure>
      ))}
    </div>
  );
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  );
}
