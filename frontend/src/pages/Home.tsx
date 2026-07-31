import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { Hero } from "../components/Hero";
import { ProductCard, ProductSkeleton, Product } from "../components/ProductCard";
import { useApp } from "../context/AppContext";

interface Category { id: number; name: string; }

export const Home = () => {
  const { t } = useApp();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const categoryId = params.get("categoryId") ?? "";
  const page = Number(params.get("page") ?? 1);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data.data)); }, []);

  useEffect(() => {
    setLoading(true);
    api.get("/products", { params: { search: search || undefined, categoryId: categoryId || undefined, page, limit: 12 } })
      .then((r) => { setProducts(r.data.data.items); setPages(r.data.data.pages); })
      .finally(() => setLoading(false));
  }, [search, categoryId, page]);

  const setParam = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    p.delete("page");
    setParams(p);
  };

  return (
    <main>
      {!search && !categoryId && <Hero />}

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between flex-wrap gap-3 py-6">
          <h2 className="font-display text-2xl dark:text-white">{search ? `"${search}"` : t("featured")}</h2>
          <select value={categoryId} onChange={(e) => setParam("categoryId", e.target.value)}
            className="border rounded-full px-3 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-gray-100" aria-label={t("categories")}>
            <option value="">{t("categories")}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>

        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} onClick={() => { const p = new URLSearchParams(params); p.set("page", String(i + 1)); setParams(p); }}
                className={`w-9 h-9 rounded-full text-sm ${page === i + 1 ? "bg-brand text-white" : "bg-gray-100 dark:bg-gray-800 dark:text-gray-100"}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
