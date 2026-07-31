import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApp } from "../context/AppContext";
import { ModelViewer } from "./ModelViewer";

interface HeroData {
  title: string; subtitle: string | null; cta_text: string | null; cta_link: string | null;
  image_url: string | null; model_url: string | null; enabled: boolean;
}

/** Hero content is fetched live from the API - admin edits appear without code changes. */
export const Hero = () => {
  const { t } = useApp();
  const [hero, setHero] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/hero")
      .then((r) => setHero(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="skeleton h-72 max-w-6xl mx-auto mt-6 mx-4" />;
  if (!hero || !hero.enabled) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-center">
      <div>
        <h1 className="font-display text-4xl md:text-5xl text-ink dark:text-white leading-tight">{hero.title}</h1>
        {hero.subtitle && <p className="mt-4 text-gray-600 dark:text-gray-300">{hero.subtitle}</p>}
        <Link to={hero.cta_link || "/"} className="inline-block mt-6 bg-brand hover:bg-brand-dark text-white rounded-full px-8 py-3 font-medium transition">
          {hero.cta_text || t("shopNow")}
        </Link>
      </div>
      <div className="rounded-3xl overflow-hidden bg-brand-light dark:bg-gray-800 min-h-[280px] grid place-items-center">
        {hero.model_url
          ? <ModelViewer url={hero.model_url} />
          : hero.image_url && <img src={hero.image_url} alt="" className="w-full h-full object-cover" />}
      </div>
    </section>
  );
};
