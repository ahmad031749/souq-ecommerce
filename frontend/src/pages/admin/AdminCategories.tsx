import { useEffect, useState, FormEvent } from "react";
import { api } from "../../api/client";

interface Category { id: number; name: string; image_url: string | null; }

export const AdminCategories = () => {
  const [items, setItems] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => api.get("/categories").then((r) => setItems(r.data.data));
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (editing) await api.put(`/categories/${editing.id}`, fd);
    else await api.post("/categories", fd);
    setShowForm(false); setEditing(null); load();
  };

  const remove = async (id: number) => {
    if (confirm("Delete this category?")) { await api.delete(`/categories/${id}`); load(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl dark:text-white">Categories</h1>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-brand text-white rounded-full px-4 py-2 text-sm">+ Add</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-6 bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 flex flex-wrap gap-3 items-center">
          <input name="name" defaultValue={editing?.name} placeholder="Name" required className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
          <input type="file" name="image" accept="image/*" className="text-sm dark:text-gray-200" />
          <button className="bg-brand text-white rounded-full px-6 py-2">Save</button>
          <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="text-gray-500">Cancel</button>
        </form>
      )}

      <ul className="mt-6 grid sm:grid-cols-2 gap-3">
        {items.map((c) => (
          <li key={c.id} className="flex items-center gap-3 border dark:border-gray-700 rounded-2xl p-3">
            <span className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 overflow-hidden">
              {c.image_url && <img src={c.image_url} alt="" className="w-full h-full object-cover" />}
            </span>
            <span className="flex-1 dark:text-gray-100">{c.name}</span>
            <button onClick={() => { setEditing(c); setShowForm(true); }} className="text-brand text-sm">Edit</button>
            <button onClick={() => remove(c.id)} className="text-red-500 text-sm">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
