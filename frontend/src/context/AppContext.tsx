import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { translations, Lang } from "../locales/translations";

// ---- Currency ----
export type Currency = "USD" | "PKR" | "EUR";
const RATES: Record<Currency, { rate: number; symbol: string }> = {
  USD: { rate: 1, symbol: "$" },
  PKR: { rate: 278, symbol: "₨" },
  EUR: { rate: 0.92, symbol: "€" }
};

// ---- Auth ----
export interface User { id: number; name: string; email: string; role: string; }

// ---- Cart ----
export interface CartItem { id: number; name: string; price: number; image_url: string | null; quantity: number; }

interface AppState {
  lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; dir: "ltr" | "rtl";
  currency: Currency; setCurrency: (c: Currency) => void; formatPrice: (usd: number) => string;
  user: User | null; setAuth: (u: User | null, access?: string, refresh?: string) => void;
  cart: CartItem[]; addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeFromCart: (id: number) => void; updateQty: (id: number, qty: number) => void; clearCart: () => void;
  dark: boolean; toggleDark: () => void;
}

const Ctx = createContext<AppState>(null!);
export const useApp = () => useContext(Ctx);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>("en");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [user, setUser] = useState<User | null>(() => {
    const raw = sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const value = useMemo<AppState>(() => ({
    lang, setLang,
    t: (k) => translations[lang][k] ?? k,
    dir: lang === "en" ? "ltr" : "rtl",
    currency, setCurrency,
    formatPrice: (usd) => {
      const { rate, symbol } = RATES[currency];
      return `${symbol}${(usd * rate).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    },
    user,
    setAuth: (u, access, refresh) => {
      setUser(u);
      if (u && access && refresh) {
        sessionStorage.setItem("user", JSON.stringify(u));
        sessionStorage.setItem("accessToken", access);
        sessionStorage.setItem("refreshToken", refresh);
      } else if (!u) sessionStorage.clear();
    },
    cart,
    addToCart: (item, qty = 1) => setCart((c) => {
      const found = c.find((x) => x.id === item.id);
      return found
        ? c.map((x) => (x.id === item.id ? { ...x, quantity: x.quantity + qty } : x))
        : [...c, { ...item, quantity: qty }];
    }),
    removeFromCart: (id) => setCart((c) => c.filter((x) => x.id !== id)),
    updateQty: (id, qty) => setCart((c) => c.map((x) => (x.id === id ? { ...x, quantity: Math.max(1, qty) } : x))),
    clearCart: () => setCart([]),
    dark, toggleDark: () => setDark((d) => !d)
  }), [lang, currency, user, cart, dark]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
