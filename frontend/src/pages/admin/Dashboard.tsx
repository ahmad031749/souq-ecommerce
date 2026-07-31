import { useEffect, useState } from "react";
import { api } from "../../api/client";

export const Dashboard = () => {
  const [stats, setStats] = useState({ products: 0, categories: 0 });

  useEffect(() => {
    Promise.all([api.get("/products", { params: { limit: 1 } }), api.get("/categories")])
      .then(([p, c]) => setStats({ products: p.data.data.total, categories: c.data.data.length }));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl dark:text-white">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 max-w-md">
        <div className="bg-brand-light dark:bg-gray-800 rounded-2xl p-6">
          <p className="text-3xl font-semibold text-brand">{stats.products}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">Products</p>
        </div>
        <div className="bg-brand-light dark:bg-gray-800 rounded-2xl p-6">
          <p className="text-3xl font-semibold text-brand">{stats.categories}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">Categories</p>
        </div>
      </div>
    </div>
  );
};
