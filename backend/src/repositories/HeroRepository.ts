import { BaseRepository } from "./BaseRepository";

export interface Hero {
  id: number;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_link: string | null;
  image_url: string | null;
  image_public_id: string | null;
  model_url: string | null;
  model_public_id: string | null;
  enabled: boolean;
}

export class HeroRepository extends BaseRepository<Hero> {
  constructor() { super("hero_section"); }

  async getCurrent(): Promise<Hero | null> {
    const { rows } = await this.pool.query("SELECT * FROM hero_section ORDER BY id LIMIT 1");
    return rows[0] ?? null;
  }

  async upsert(h: Partial<Hero>): Promise<Hero> {
    const current = await this.getCurrent();
    if (!current) {
      const { rows } = await this.pool.query(
        `INSERT INTO hero_section (title, subtitle, cta_text, cta_link, image_url, image_public_id, model_url, model_public_id, enabled)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
        [h.title ?? "", h.subtitle, h.cta_text, h.cta_link, h.image_url, h.image_public_id, h.model_url, h.model_public_id, h.enabled ?? true]
      );
      return rows[0];
    }
    const fields = Object.keys(h);
    const set = fields.map((f, idx) => `${f} = $${idx + 2}`).join(", ");
    const { rows } = await this.pool.query(
      `UPDATE hero_section SET ${set}, updated_at = now() WHERE id = $1 RETURNING *`,
      [current.id, ...fields.map((f) => (h as Record<string, unknown>)[f])]
    );
    return rows[0];
  }
}

export const heroRepository = new HeroRepository();
