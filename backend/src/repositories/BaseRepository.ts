import { Pool } from "pg";
import { pool } from "../config/db";

/**
 * Repository Pattern: every repository extends this base class and is the ONLY
 * layer that talks to the database. Services depend on repositories, controllers
 * depend on services - keeping data access fully decoupled from business logic.
 */
export abstract class BaseRepository<T> {
  protected pool: Pool = pool;
  constructor(protected table: string) {}

  async findAll(): Promise<T[]> {
    const { rows } = await this.pool.query(`SELECT * FROM ${this.table} ORDER BY id DESC`);
    return rows;
  }

  async findById(id: number): Promise<T | null> {
    const { rows } = await this.pool.query(`SELECT * FROM ${this.table} WHERE id = $1`, [id]);
    return rows[0] ?? null;
  }

  async deleteById(id: number): Promise<boolean> {
    const { rowCount } = await this.pool.query(`DELETE FROM ${this.table} WHERE id = $1`, [id]);
    return (rowCount ?? 0) > 0;
  }
}
