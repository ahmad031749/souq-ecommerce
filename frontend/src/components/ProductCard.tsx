import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export interface Product {
  id: number; name: string; price: string; image_url: string | null;
  description: string | null; stock: number; category_name?: string;
}

export const ProductCard = ({ p }: { p: Product }) => {
  const { t, formatPrice, addToCart } = useApp();
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-lg transition">
      <Link to={`/product/${p.id}`} className="block aspect-square bg-gray-50 dark:bg-gray-700 overflow-hidden">
        {p.image_url
          ? <img src={p.image_url} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition" />
          : <div className="w-full h-full grid place-items-center text-4xl">🛍️</div>}
      </Link>
      <div className="p-4">
        {p.category_name && <span className="text-xs text-brand">{p.category_name}</span>}
        <Link to={`/product/${p.id}`}><h3 className="font-medium dark:text-white line-clamp-1">{p.name}</h3></Link>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-semibold text-ink dark:text-brand-light">{formatPrice(Number(p.price))}</span>
          <button
            onClick={() => addToCart({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url })}
            className="text-sm bg-brand text-white rounded-full px-3 py-1.5 hover:bg-brand-dark transition"
          >
            {t("addToCart")}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ProductSkeleton = () => (
  <div className="rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
    <div className="skeleton aspect-square rounded-none" />
    <div className="p-4 space-y-2">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
    </div>
  </div>
);
