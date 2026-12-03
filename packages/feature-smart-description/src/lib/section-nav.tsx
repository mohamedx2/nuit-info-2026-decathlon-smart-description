import { useEffect, useState } from 'react';
import styles from './smart-description.module.css';

export interface NavItem {
  id: string;
  label: string;
  /** Secondary links are hidden in clean-reading mode, like their sections. */
  secondary?: boolean;
}

/** Sticky in-page navigation with scroll-spy (aria-current on the section in view). */
export function SectionNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className={styles.sectionNav} aria-label="Sections de la fiche">
      <ul>
        {items.map((item) => (
          <li
            key={item.id}
            data-priority={item.secondary ? 'secondary' : undefined}
          >
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'true' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
