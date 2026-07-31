import { useApp } from "../context/AppContext";
import { useVoice } from "../hooks/useVoice";

export const VoiceButton = ({ onTranscript }: { onTranscript: (t: string) => void }) => {
  const { lang, t } = useApp();
  const { listening, supported, start, stop } = useVoice(lang, onTranscript);
  if (!supported) return null;
  return (
    <button
      onClick={listening ? stop : start}
      aria-label={t("voiceSearch")}
      title={t("voiceSearch")}
      className={`rounded-full w-8 h-8 grid place-items-center transition ${listening ? "bg-red-500 text-white animate-pulse" : "text-brand hover:bg-brand-light"}`}
    >
      🎤
    </button>
  );
};
