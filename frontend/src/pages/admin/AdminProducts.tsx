import { useEffect, useState, FormEvent } from "react";
import { api } from "../../api/client";
import { Product } from "../../components/ProductCard";
import { VoiceButton } from "../../components/VoiceButton";

interface Category { id: number; name: string; }

/** Full CRUD for products with Cloudinary image upload. Voice search included (admin panel). */
export const AdminProducts = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.get("/products", { params: { limit: 50, search: search || undefined } })
      .then((r) => setItems(r.data.data.items));

  useEffect(() => { load(); }, [search]);
  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data.data)); }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      if (editing) await api.put(`/products/${editing.id}`, fd);
      else await api.post("/products", fd);
      setShowForm(false); setEditing(null); load();
    } finally { setBusy(false); }
  };

  const remove = async (id: number) => {
    if (confirm("Delete this product?")) { await api.delete(`/products/${id}`); load(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="font-display text-2xl dark:text-white">Products</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-full px-3">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…"
              className="bg-transparent py-2 text-sm outline-none dark:text-gray-100" />
            <VoiceButton onTranscript={setSearch} />
          </div>
          <button onClick={() => { setEditing(null); setShowForm(true); }}
            className="bg-brand text-white rounded-full px-4 py-2 text-sm">+ Add</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-6 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 grid sm:grid-cols-2 gap-3">
          <input name="name" defaultValue={editing?.name} placeholder="Name" required className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
          <input name="price" defaultValue={editing?.price} placeholder="Price (USD)" type="number" step="0.01" required className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
          <input name="stock" defaultValue={editing?.stock} placeholder="Stock" type="number" required className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
          <select name="categoryId" defaultValue={(editing as any)?.category_id ?? ""} className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100">
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <textarea name="description" defaultValue={editing?.description ?? ""} placeholder="Description" className="border rounded-lg px-3 py-2 sm:col-span-2 dark:bg-gray-900 dark:text-gray-100" />
          <label className="text-sm dark:text-gray-200 flex items-center gap-2">
            <input type="checkbox" name="isFeatured" value="true" defaultChecked={(editing as any)?.is_featured} /> Featured
          </label>
          <input type="file" name="image" accept="image/*" className="text-sm dark:text-gray-200" />
          <div className="sm:col-span-2 flex gap-2">
            <button disabled={busy} className="bg-brand text-white rounded-full px-6 py-2">{busy ? "Saving…" : "Save"}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="text-gray-500">Cancel</button>
          </div>
        </form>
      )}

      <table className="mt-6 w-full text-sm">
        <thead><tr className="text-start text-gray-500 border-b dark:border-gray-700">
          <th className="py-2 text-start">Product</th><th className="text-start">Price</th><th className="text-start">Stock</th><th /></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} className="border-b dark:border-gray-800">
              <td className="py-3 flex items-center gap-3 dark:text-gray-100">
                <span className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden inline-block">
                  {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-cover" />}
                </span>
                {p.name}
              </td>
              <td className="dark:text-gray-100">${p.price}</td>
              <td className="dark:text-gray-100">{p.stock}</td>
              <td className="text-end space-x-3">
                <button onClick={() => { setEditing(p); setShowForm(true); }} className="text-brand">Edit</button>
                <button onClick={() => remove(p.id)} className="text-red-500">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
