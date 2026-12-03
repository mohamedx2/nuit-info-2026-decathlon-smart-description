import { useEffect, useState } from 'react';
import { IconStop, IconVolume } from './icons';

export interface SpeakButtonProps {
  /** Text read aloud (French voice when available). */
  text: string;
  label?: string;
  className?: string;
}

/** Audio summary via the Web Speech API. Renders nothing if unsupported. */
export function SpeakButton({
  text,
  label = 'Écouter le résumé',
  className = 'sd-btn sd-btn--ghost',
}: SpeakButtonProps) {
  const synth =
    typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => synth?.cancel(), [synth]);

  if (!synth) return null;

  const toggle = () => {
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.voice =
      synth.getVoices().find((v) => v.lang.startsWith('fr')) ?? null;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      className={className}
      onClick={toggle}
      aria-pressed={speaking}
    >
      {speaking ? <IconStop /> : <IconVolume />}
      {speaking ? 'Arrêter la lecture' : label}
    </button>
  );
}
