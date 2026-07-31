import { BaseRepository } from "./BaseRepository";

export interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  image_public_id: string | null;
}

export class CategoryRepository extends BaseRepository<Category> {
  constructor() { super("categories"); }

  async create(c: Omit<Category, "id">) {
    const { rows } = await this.pool.query(
      `INSERT INTO categories (name, slug, image_url, image_public_id)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [c.name, c.slug, c.image_url, c.image_public_id]
    );
    return rows[0];
  }

  async update(id: number, c: Partial<Category>) {
    const fields = Object.keys(c);
    if (!fields.length) return this.findById(id);
    const set = fields.map((f, idx) => `${f} = $${idx + 2}`).join(", ");
    const { rows } = await this.pool.query(
      `UPDATE categories SET ${set} WHERE id = $1 RETURNING *`,
      [id, ...fields.map((f) => (c as Record<string, unknown>)[f])]
    );
    return rows[0] ?? null;
  }
}

export const categoryRepository = new CategoryRepository();
