import { useCallback, useEffect, useState } from 'react';
import {
  adaptProductDeterministically,
  type AdaptContentRequest,
  type AdaptContentResponse,
  type ExpertiseLevel,
} from '@smart/ai-content';
import { PRODUCTS } from '@smart/product-data';
import { SmartDescription } from '@smart/feature-smart-description';

type ColorSchemeMode = 'system' | 'light' | 'dark';
type FontScale = 'standard' | 'large' | 'xlarge';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

function readStoredScheme(): ColorSchemeMode {
  try {
    const val = localStorage.getItem('color-scheme');
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return 'system';
}

function applyColorScheme(mode: ColorSchemeMode) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = mode === 'system' ? 'light dark' : mode;
  if (meta) {
    meta.setAttribute('content', content);
  }
  try {
    if (mode === 'system') {
      localStorage.removeItem('color-scheme');
    } else {
      localStorage.setItem('color-scheme', mode);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function App() {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  const [expertiseLevel, setExpertiseLevel] =
    useState<ExpertiseLevel>('intermediate');
  const [intent, setIntent] = useState('');
  const [submittedIntent, setSubmittedIntent] = useState('');
  const [adaptedContent, setAdaptedContent] =
    useState<AdaptContentResponse | null>(null);
  const [isAdapting, setIsAdapting] = useState(false);

  // Level 3: Augmented Accessibility state
  const [a11yOpen, setA11yOpen] = useState(false);
  const [cleanReading, setCleanReading] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>('standard');
  const [relaxedSpacing, setRelaxedSpacing] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [colorScheme, setColorScheme] =
    useState<ColorSchemeMode>(readStoredScheme);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    document.title = `${product.name} — Smart Description`;
  }, [product.name]);

  useEffect(() => {
    applyColorScheme(colorScheme);
  }, [colorScheme]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme') {
        setColorScheme(readStoredScheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fallback = adaptProductDeterministically(
      product,
      expertiseLevel,
      submittedIntent,
    );
    setAdaptedContent(fallback);
    setIsAdapting(true);

    const payload: AdaptContentRequest = {
      productId: product.id,
      level: expertiseLevel,
      intent: submittedIntent || undefined,
    };

    fetch(`${API_BASE}/api/ai/adapt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('API unavailable');
        return (await res.json()) as AdaptContentResponse;
      })
      .then((data) => {
        setAdaptedContent(data);
      })
      .catch(() => {
        // Keep deterministic fallback when running statically or offline
        setAdaptedContent(fallback);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsAdapting(false);
        }
      });

    return () => controller.abort();
  }, [product, expertiseLevel, submittedIntent]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [product.id, speechSupported]);

  const handleSpeak = useCallback(
    (text: string) => {
      if (!speechSupported) return;
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeaking, speechSupported],
  );

  return (
    <div
      className="app-shell"
      data-font-scale={fontScale}
      data-relaxed-spacing={relaxedSpacing ? 'true' : 'false'}
      data-high-contrast={highContrast ? 'true' : 'false'}
    >
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>

      <header className="site-header">
        <div className="header-inner">
          <div className="site-brand">
            <span className="brand-pill">Decathlon</span>
            <span>Smart Description · Caméléon</span>
          </div>

          <nav className="product-nav" aria-label="Choix du produit">
            <label htmlFor="product-picker">Produit : </label>
            <select
              id="product-picker"
              className="product-select"
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                setIsSpeaking(false);
              }}
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </nav>
        </div>
      </header>

      <aside className="a11y-bar" aria-label="Accessibilité augmentée">
        <div className="a11y-inner">
          <button
            type="button"
            className="a11y-chip"
            aria-pressed={cleanReading}
            onClick={() => setCleanReading((v) => !v)}
          >
            Mode lecture épurée
          </button>

          <button
            type="button"
            className="a11y-chip"
            disabled={!speechSupported}
            aria-pressed={isSpeaking}
            onClick={() =>
              handleSpeak(
                adaptedContent?.audioScript ??
                  `${product.name}. ${product.catchline}`,
              )
            }
          >
            {isSpeaking ? 'Arrêter l’audio' : 'Résumé audio'}
          </button>

          <button
            type="button"
            className="a11y-toggle-btn"
            aria-expanded={a11yOpen}
            onClick={() => setA11yOpen((v) => !v)}
          >
            Réglages typographie & thème
          </button>
        </div>

        {a11yOpen && (
          <div className="a11y-panel">
            <div
              className="a11y-group"
              role="group"
              aria-label="Taille du texte"
            >
              <span className="a11y-group-label">Texte :</span>
              {(
                [
                  ['standard', 'Standard'],
                  ['large', 'Grand'],
                  ['xlarge', 'Très grand'],
                ] as const
              ).map(([scale, label]) => (
                <button
                  key={scale}
                  type="button"
                  className="a11y-chip"
                  aria-pressed={fontScale === scale}
                  onClick={() => setFontScale(scale)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="a11y-group"
              role="group"
              aria-label="Confort de lecture"
            >
              <button
                type="button"
                className="a11y-chip"
                aria-pressed={relaxedSpacing}
                onClick={() => setRelaxedSpacing((v) => !v)}
              >
                Espacement confortable
              </button>
              <button
                type="button"
                className="a11y-chip"
                aria-pressed={highContrast}
                onClick={() => setHighContrast((v) => !v)}
              >
                Contraste renforcé
              </button>
            </div>

            <div
              className="a11y-group"
              role="group"
              aria-label="Thème d'affichage"
            >
              <span className="a11y-group-label">Thème :</span>
              {(
                [
                  ['system', 'Système'],
                  ['light', 'Clair'],
                  ['dark', 'Sombre'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className="a11y-chip"
                  aria-pressed={colorScheme === mode}
                  onClick={() => setColorScheme(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      <main id="main">
        <SmartDescription
          product={product}
          expertiseLevel={expertiseLevel}
          onExpertiseLevelChange={setExpertiseLevel}
          intent={intent}
          onIntentChange={setIntent}
          onAdaptSubmit={(nextIntent) => setSubmittedIntent(nextIntent)}
          adaptedContent={adaptedContent}
          isAdapting={isAdapting}
          cleanReading={cleanReading}
          onSpeak={handleSpeak}
          isSpeaking={isSpeaking}
          speechSupported={speechSupported}
        />
      </main>

      <footer className="site-footer">
        <p>
          Défi Decathlon Digital — Nuit de l&apos;Info 2026 · Fiche produit
          caméléon accessible &amp; adaptative.
        </p>
      </footer>
    </div>
  );
}

export default App;
