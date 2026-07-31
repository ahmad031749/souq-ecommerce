import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { VoiceButton } from "./VoiceButton";
import { useState } from "react";

export const Navbar = () => {
  const { t, lang, setLang, currency, setCurrency, user, setAuth, cart, dark, toggleDark } = useApp();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  const search = (text: string) => {
    if (text.trim()) nav(`/?search=${encodeURIComponent(text.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-ink/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
        <Link to="/" className="font-display text-2xl text-brand dark:text-brand-light">Souq</Link>

        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-full px-4 py-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search(q)}
            placeholder={t("search")}
            className="flex-1 bg-transparent outline-none text-sm dark:text-gray-100"
            aria-label={t("search")}
          />
          <VoiceButton onTranscript={(text) => { setQ(text); search(text); }} />
        </div>

        <nav className="flex items-center gap-3 text-sm">
          <select value={lang} onChange={(e) => setLang(e.target.value as any)}
            className="bg-transparent dark:text-gray-100 border rounded px-1 py-0.5" aria-label="Language">
            <option value="en">EN</option><option value="ur">اردو</option><option value="ar">عربي</option>
          </select>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as any)}
            className="bg-transparent dark:text-gray-100 border rounded px-1 py-0.5" aria-label="Currency">
            <option>USD</option><option>PKR</option><option>EUR</option>
          </select>
          <button onClick={toggleDark} aria-label={t("darkMode")} className="text-lg">{dark ? "☀️" : "🌙"}</button>
          <Link to="/cart" className="relative dark:text-gray-100">
            🛒{count > 0 && <span className="absolute -top-2 -end-2 bg-accent text-ink text-xs rounded-full w-5 h-5 grid place-items-center">{count}</span>}
          </Link>
          {user?.role === "admin" && <Link to="/admin" className="text-brand font-medium">{t("admin")}</Link>}
          {user
            ? <button onClick={() => setAuth(null)} className="dark:text-gray-100">{t("logout")}</button>
            : <Link to="/login" className="dark:text-gray-100">{t("login")}</Link>}
        </nav>
      </div>
    </header>
  );
};
