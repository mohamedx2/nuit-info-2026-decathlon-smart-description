import { useState } from 'react';
import styles from './smart-description.module.css';

const MAX_IMAGES = 6;

/** Decathlon's CDN resizes on the fly: ~45 KB at 800 px instead of a 1.6 MB original. */
export function sizedImage(url: string, px: number): string {
  if (!/mediadecathlon\.com/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}format=auto&f=${px}x${px}`;
}

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const shown = [...new Set(images)].slice(0, MAX_IMAGES);
  const [index, setIndex] = useState(0);
  const current = shown[index];
  if (!current) return null;

  return (
    <div className={styles.gallery}>
      <div className={styles.stage}>
        <img
          key={current}
          src={sizedImage(current, 800)}
          srcSet={`${sizedImage(current, 400)} 400w, ${sizedImage(current, 800)} 800w, ${sizedImage(current, 1200)} 1200w`}
          sizes="(min-width: 64rem) 34rem, 100vw"
          alt={index === 0 ? name : `${name} — vue ${index + 1}`}
          width={800}
          height={800}
          fetchPriority={index === 0 ? 'high' : 'auto'}
        />
      </div>
      {shown.length > 1 && (
        <ul className={styles.thumbs} aria-label="Photos du produit">
          {shown.map((url, i) => (
            <li key={url}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-label={`Afficher la photo ${i + 1} sur ${shown.length}`}
                onClick={() => setIndex(i)}
              >
                <img
                  src={sizedImage(url, 160)}
                  alt=""
                  width={80}
                  height={80}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
