import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  label?: string;
}

export const VoiceMicButton: React.FC<VoiceMicButtonProps> = ({
  onTranscript,
  className = '',
  label,
}) => {
  const { language, voiceSettings } = useFarmaa();
  const [listening, setListening] = useState(false);

  const toggleListening = () => {
    if (!voiceSettings.voiceInputEnabled) return;

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRec();
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    recognition.lang = langMeta?.speechLocale || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        onTranscript(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const supported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  if (!supported || !voiceSettings.voiceInputEnabled) return null;

  return (
    <button
      type="button"
      onClick={toggleListening}
      title={listening ? 'Stop voice input' : 'Speak in selected language'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
        listening
          ? 'bg-red-50 border-red-300 text-red-700'
          : 'bg-white border-[#DDE5DA] text-[#14532D] hover:bg-[#EDF3EC]'
      } ${className}`}
    >
      {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
      {label && <span>{listening ? 'Listening...' : label}</span>}
    </button>
  );
};
