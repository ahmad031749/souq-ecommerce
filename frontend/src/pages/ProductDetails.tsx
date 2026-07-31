import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";
import { Product } from "../components/ProductCard";

export const ProductDetails = () => {
  const { id } = useParams();
  const { t, formatPrice, addToCart } = useApp();
  const [p, setP] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => { api.get(`/products/${id}`).then((r) => setP(r.data.data)); }, [id]);

  if (!p) return <div className="max-w-4xl mx-auto p-8"><div className="skeleton h-96" /></div>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-10">
      <div className="rounded-3xl overflow-hidden bg-gray-50 dark:bg-gray-800 aspect-square">
        {p.image_url
          ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full grid place-items-center text-6xl">🛍️</div>}
      </div>
      <div>
        <h1 className="font-display text-3xl dark:text-white">{p.name}</h1>
        <p className="mt-3 text-2xl font-semibold text-brand">{formatPrice(Number(p.price))}</p>
        <p className="mt-4 text-gray-600 dark:text-gray-300">{p.description}</p>
        <p className="mt-2 text-sm text-gray-500">{t("stock")}: {p.stock}</p>
        <div className="mt-6 flex items-center gap-3">
          <input type="number" min={1} max={p.stock} value={qty} onChange={(e) => setQty(Number(e.target.value))}
            className="w-20 border rounded-lg px-3 py-2 dark:bg-gray-800 dark:text-gray-100" aria-label={t("quantity")} />
          <button
            onClick={() => addToCart({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url }, qty)}
            className="bg-brand hover:bg-brand-dark text-white rounded-full px-8 py-3 transition">
            {t("addToCart")}
          </button>
        </div>
      </div>
    </main>
  );
};
