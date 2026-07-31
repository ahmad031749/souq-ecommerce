import { useEffect, useState, FormEvent } from "react";
import { api } from "../../api/client";

/**
 * Hero Section Management: title, subtitle, CTA, image, 3D model (.glb),
 * enable/disable. Changes reflect immediately on the home page (live API fetch).
 */
export const AdminHero = () => {
  const [hero, setHero] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => { api.get("/hero").then((r) => setHero(r.data.data)); }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const { data } = await api.put("/hero", fd);
    setHero(data.data);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!hero) return <div className="skeleton h-64" />;

  return (
    <div>
      <h1 className="font-display text-2xl dark:text-white">Hero Section</h1>
      {saved && <p className="mt-2 text-brand text-sm">✓ Saved — the home page updates instantly.</p>}
      <form onSubmit={submit} className="mt-6 space-y-3 max-w-lg">
        <input name="title" defaultValue={hero.title} placeholder="Hero Title" required className="w-full border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
        <textarea name="subtitle" defaultValue={hero.subtitle ?? ""} placeholder="Subtitle" className="w-full border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
        <div className="grid grid-cols-2 gap-3">
          <input name="ctaText" defaultValue={hero.cta_text ?? ""} placeholder="CTA button text" className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
          <input name="ctaLink" defaultValue={hero.cta_link ?? ""} placeholder="CTA link (e.g. /products)" className="border rounded-lg px-3 py-2 dark:bg-gray-900 dark:text-gray-100" />
        </div>
        <label className="block text-sm dark:text-gray-200">Hero image <input type="file" name="image" accept="image/*" className="block mt-1" /></label>
        <label className="block text-sm dark:text-gray-200">3D model (.glb) <input type="file" name="model" accept=".glb,model/*" className="block mt-1" /></label>
        <label className="flex items-center gap-2 text-sm dark:text-gray-200">
          <input type="checkbox" name="enabled" value="true" defaultChecked={hero.enabled} /> Hero section enabled
        </label>
        <button className="bg-brand text-white rounded-full px-8 py-2.5">Save changes</button>
      </form>
    </div>
  );
};
