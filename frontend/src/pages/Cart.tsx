import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";
import { useVoice } from "../hooks/useVoice";

/** Cart with Voice Ordering: "order two coffee maker" adds items by voice. */
export const Cart = () => {
  const { t, lang, cart, removeFromCart, updateQty, clearCart, formatPrice, currency, user, addToCart } = useApp();
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  const handleVoiceOrder = async (transcript: string) => {
    const numbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, ایک: 1, دو: 2, تین: 3, واحد: 1, اثنين: 2, ثلاثة: 3 };
    const words = transcript.toLowerCase().split(/\s+/);
    let qty = 1;
    for (const w of words) if (numbers[w] || Number(w)) qty = numbers[w] || Number(w);
    const { data } = await api.get("/products", { params: { search: transcript.replace(/order|قیمت|اطلب|آرڈر/gi, ""), limit: 1 } });
    const found = data.data.items[0];
    if (found) {
      addToCart({ id: found.id, name: found.name, price: Number(found.price), image_url: found.image_url }, qty);
      setMsg(`✓ ${found.name} × ${qty}`);
    } else setMsg("✗ Product not found");
  };

  const { listening, supported, start } = useVoice(lang, handleVoiceOrder);

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const placeOrder = async () => {
    if (!user) return nav("/login");
    await api.post("/orders", { currency, items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })) });
    clearCart();
    setMsg(t("orderPlaced"));
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl dark:text-white">{t("cart")}</h1>
        {supported && (
          <button onClick={start} className={`text-sm rounded-full px-4 py-2 ${listening ? "bg-red-500 text-white animate-pulse" : "bg-brand-light text-brand"}`}>
            🎤 {listening ? t("listening") : t("voiceOrderHint")}
          </button>
        )}
      </div>
      {msg && <p className="mt-3 text-brand font-medium">{msg}</p>}

      {cart.length === 0 ? (
        <p className="mt-10 text-gray-500">{t("empty")}</p>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-gray-100 dark:divide-gray-800">
            {cart.map((i) => (
              <li key={i.id} className="py-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-50 dark:bg-gray-800 overflow-hidden">
                  {i.image_url && <img src={i.image_url} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="dark:text-white">{i.name}</p>
                  <p className="text-sm text-gray-500">{formatPrice(i.price)}</p>
                </div>
                <input type="number" min={1} value={i.quantity} onChange={(e) => updateQty(i.id, Number(e.target.value))}
                  className="w-16 border rounded-lg px-2 py-1 dark:bg-gray-800 dark:text-gray-100" aria-label={t("quantity")} />
                <button onClick={() => removeFromCart(i.id)} className="text-red-500 text-sm">{t("remove")}</button>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-xl font-semibold dark:text-white">{t("total")}: {formatPrice(total)}</p>
            <button onClick={placeOrder} className="bg-brand hover:bg-brand-dark text-white rounded-full px-8 py-3 transition">
              {t("placeOrder")}
            </button>
          </div>
        </>
      )}
    </main>
  );
};
