import { useState } from "react";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";
import { VoiceButton } from "./VoiceButton";

interface Msg { role: "user" | "ai"; text: string; }

/** Floating AI shopping assistant (OpenAI or mock AI on the backend). */
export const AIAssistant = () => {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput(""); setBusy(true);
    try {
      const { data } = await api.post("/ai/ask", { question: text });
      setMsgs((m) => [...m, { role: "ai", text: data.data.answer }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: "Sorry, I couldn't answer that right now." }]);
    } finally { setBusy(false); }
  };

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label={t("askAI")}
        className="fixed bottom-6 end-6 z-50 bg-accent text-ink rounded-full w-14 h-14 text-2xl shadow-lg hover:scale-105 transition">
        ✨
      </button>
      {open && (
        <div className="fixed bottom-24 end-6 z-50 w-80 max-w-[90vw] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden">
          <div className="bg-brand text-white px-4 py-3 font-medium">{t("askAI")}</div>
          <div className="flex-1 max-h-72 overflow-y-auto p-3 space-y-2 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={`px-3 py-2 rounded-xl max-w-[85%] ${m.role === "user" ? "bg-brand-light text-ink ms-auto" : "bg-gray-100 dark:bg-gray-800 dark:text-gray-100"}`}>
                {m.text}
              </div>
            ))}
            {busy && <div className="skeleton h-8 w-24" />}
          </div>
          <div className="p-2 border-t border-gray-100 dark:border-gray-700 flex items-center gap-1">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="…" className="flex-1 bg-gray-50 dark:bg-gray-800 dark:text-gray-100 rounded-full px-3 py-2 text-sm outline-none" />
            <VoiceButton onTranscript={send} />
            <button onClick={() => send(input)} className="text-brand font-bold px-2">➤</button>
          </div>
        </div>
      )}
    </>
  );
};
