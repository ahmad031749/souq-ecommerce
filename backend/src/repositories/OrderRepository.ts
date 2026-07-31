import { BaseRepository } from "./BaseRepository";

export interface Order {
  id: number;
  user_id: number;
  total: string;
  currency: string;
  status: string;
}

export class OrderRepository extends BaseRepository<Order> {
  constructor() { super("orders"); }

  async createWithItems(userId: number, currency: string, items: { productId: number; quantity: number }[]) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      let total = 0;
      const priced: { productId: number; quantity: number; price: number }[] = [];
      for (const it of items) {
        const { rows } = await client.query(
          "SELECT price, stock FROM products WHERE id = $1 FOR UPDATE", [it.productId]
        );
        if (!rows[0]) throw new Error(`Product ${it.productId} not found`);
        if (rows[0].stock < it.quantity) throw new Error(`Insufficient stock for product ${it.productId}`);
        const price = Number(rows[0].price);
        total += price * it.quantity;
        priced.push({ ...it, price });
        await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [it.quantity, it.productId]);
      }
      const orderRes = await client.query(
        "INSERT INTO orders (user_id, total, currency) VALUES ($1,$2,$3) RETURNING *",
        [userId, total.toFixed(2), currency]
      );
      for (const it of priced) {
        await client.query(
          "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,$3,$4)",
          [orderRes.rows[0].id, it.productId, it.quantity, it.price]
        );
      }
      await client.query("COMMIT");
      return orderRes.rows[0];
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  async findByUser(userId: number) {
    const { rows } = await this.pool.query(
      `SELECT o.*, json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'unit_price', oi.unit_price)) AS items
       FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = $1 GROUP BY o.id ORDER BY o.id DESC`, [userId]
    );
    return rows;
  }
}

export const orderRepository = new OrderRepository();
