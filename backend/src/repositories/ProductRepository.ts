import { BaseRepository } from "./BaseRepository";

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  stock: number;
  category_id: number | null;
  image_url: string | null;
  image_public_id: string | null;
  is_featured: boolean;
}

export interface ProductQuery {
  page: number;
  limit: number;
  search?: string;
  categoryId?: number;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export class ProductRepository extends BaseRepository<Product> {
  constructor() { super("products"); }

  async findPaginated(q: ProductQuery) {
    const where: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (q.search) { where.push(`(p.name ILIKE $${i} OR p.description ILIKE $${i})`); values.push(`%${q.search}%`); i++; }
    if (q.categoryId) { where.push(`p.category_id = $${i++}`); values.push(q.categoryId); }
    if (q.featured !== undefined) { where.push(`p.is_featured = $${i++}`); values.push(q.featured); }
    if (q.minPrice !== undefined) { where.push(`p.price >= $${i++}`); values.push(q.minPrice); }
    if (q.maxPrice !== undefined) { where.push(`p.price <= $${i++}`); values.push(q.maxPrice); }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const offset = (q.page - 1) * q.limit;

    const countRes = await this.pool.query(`SELECT COUNT(*) FROM products p ${whereSql}`, values);
    const { rows } = await this.pool.query(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereSql} ORDER BY p.id DESC LIMIT $${i} OFFSET $${i + 1}`,
      [...values, q.limit, offset]
    );

    const total = Number(countRes.rows[0].count);
    return { items: rows, total, page: q.page, pages: Math.ceil(total / q.limit) };
  }

  async findBySlug(slug: string) {
    const { rows } = await this.pool.query(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id WHERE p.slug = $1`, [slug]
    );
    return rows[0] ?? null;
  }

  async create(p: Omit<Product, "id">) {
    const { rows } = await this.pool.query(
      `INSERT INTO products (name, slug, description, price, stock, category_id, image_url, image_public_id, is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [p.name, p.slug, p.description, p.price, p.stock, p.category_id, p.image_url, p.image_public_id, p.is_featured]
    );
    return rows[0];
  }

  async update(id: number, p: Partial<Product>) {
    const fields = Object.keys(p);
    if (!fields.length) return this.findById(id);
    const set = fields.map((f, idx) => `${f} = $${idx + 2}`).join(", ");
    const { rows } = await this.pool.query(
      `UPDATE products SET ${set}, updated_at = now() WHERE id = $1 RETURNING *`,
      [id, ...fields.map((f) => (p as Record<string, unknown>)[f])]
    );
    return rows[0] ?? null;
  }
}

export const productRepository = new ProductRepository();
