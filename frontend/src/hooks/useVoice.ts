import { useRef, useState, useCallback } from "react";

/**
 * Voice Search & Voice Ordering via the Web Speech API.
 * Used on User, Vendor and Admin panels.
 */
type SR = typeof window & { webkitSpeechRecognition?: any; SpeechRecognition?: any };

export const useVoice = (lang: string, onResult: (transcript: string) => void) => {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => {
    const w = window as SR;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const recRef = useRef<any>(null);

  const start = useCallback(() => {
    const w = window as SR;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;
    const rec = new Rec();
    rec.lang = lang === "ur" ? "ur-PK" : lang === "ar" ? "ar-SA" : "en-US";
    rec.interimResults = false;
    rec.onresult = (e: any) => onResult(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }, [lang, onResult]);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  return { listening, supported, start, stop };
};
