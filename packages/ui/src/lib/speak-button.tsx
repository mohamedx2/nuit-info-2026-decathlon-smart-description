import { useEffect, useState } from 'react';

export interface SpeakButtonProps {
  /** Text read aloud (French voice when available). */
  text: string;
  label?: string;
}

/** Audio summary via the Web Speech API. Renders nothing if unsupported. */
export function SpeakButton({
  text,
  label = 'Écouter le résumé',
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
    <button type="button" onClick={toggle} aria-pressed={speaking}>
      <span aria-hidden="true">{speaking ? '⏹' : '🔊'}</span>{' '}
      {speaking ? 'Arrêter la lecture' : label}
    </button>
  );
}
