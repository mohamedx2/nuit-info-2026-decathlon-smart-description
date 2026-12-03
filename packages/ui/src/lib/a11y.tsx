import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import './a11y.css';

export interface A11yPreferences {
  /** Root font scale in percent. */
  fontScale: 100 | 125 | 150;
  /** Hide secondary sections, widen line height, no decorations (anti cognitive overload). */
  cleanReading: boolean;
  highContrast: boolean;
  /** Extra letter/word spacing, friendlier font stack. */
  readableFont: boolean;
}

export const DEFAULT_A11Y_PREFERENCES: A11yPreferences = {
  fontScale: 100,
  cleanReading: false,
  highContrast: false,
  readableFont: false,
};

const STORAGE_KEY = 'sd:a11y';

interface A11yContextValue {
  prefs: A11yPreferences;
  update: (patch: Partial<A11yPreferences>) => void;
  reset: () => void;
}

const A11yContext = createContext<A11yContextValue | null>(null);

function load(): A11yPreferences {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return raw
      ? { ...DEFAULT_A11Y_PREFERENCES, ...JSON.parse(raw) }
      : DEFAULT_A11Y_PREFERENCES;
  } catch {
    return DEFAULT_A11Y_PREFERENCES;
  }
}

/** Applies preferences as data attributes on <html>, persisted in localStorage. */
export function A11yProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPreferences>(load);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${prefs.fontScale}%`;
    root.toggleAttribute('data-clean-reading', prefs.cleanReading);
    root.toggleAttribute('data-high-contrast', prefs.highContrast);
    root.toggleAttribute('data-readable-font', prefs.readableFont);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable: preferences stay in memory */
    }
  }, [prefs]);

  const value = useMemo<A11yContextValue>(
    () => ({
      prefs,
      update: (patch) => setPrefs((p) => ({ ...p, ...patch })),
      reset: () => setPrefs(DEFAULT_A11Y_PREFERENCES),
    }),
    [prefs],
  );
  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11yPreferences(): A11yContextValue {
  const ctx = useContext(A11yContext);
  if (!ctx)
    throw new Error('useA11yPreferences must be used inside <A11yProvider>');
  return ctx;
}

/** Toolbar of toggles. Real buttons with aria-pressed, keyboard friendly. */
export function A11yToolbar() {
  const { prefs, update, reset } = useA11yPreferences();
  const scales: A11yPreferences['fontScale'][] = [100, 125, 150];
  return (
    <div
      role="toolbar"
      aria-label="Préférences d'affichage"
      className="sd-a11y-toolbar"
    >
      <span id="sd-text-size">Texte</span>
      {scales.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={prefs.fontScale === s}
          aria-describedby="sd-text-size"
          onClick={() => update({ fontScale: s })}
        >
          {s === 100 ? 'A' : s === 125 ? 'A+' : 'A++'}
          <span className="sd-visually-hidden"> taille {s} %</span>
        </button>
      ))}
      <button
        type="button"
        aria-pressed={prefs.cleanReading}
        onClick={() => update({ cleanReading: !prefs.cleanReading })}
      >
        Lecture épurée
      </button>
      <button
        type="button"
        aria-pressed={prefs.highContrast}
        onClick={() => update({ highContrast: !prefs.highContrast })}
      >
        Contraste élevé
      </button>
      <button
        type="button"
        aria-pressed={prefs.readableFont}
        onClick={() => update({ readableFont: !prefs.readableFont })}
      >
        Police lisible
      </button>
      <button type="button" onClick={reset}>
        Réinitialiser
      </button>
    </div>
  );
}
