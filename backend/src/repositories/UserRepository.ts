import { BaseRepository } from "./BaseRepository";

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string | null;
  provider: string;
  provider_id: string | null;
  role: "user" | "vendor" | "admin";
}

export class UserRepository extends BaseRepository<User> {
  constructor() { super("users"); }

  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await this.pool.query("SELECT * FROM users WHERE email = $1", [email]);
    return rows[0] ?? null;
  }

  async create(u: { name: string; email: string; passwordHash?: string; provider?: string; providerId?: string; role?: string }): Promise<User> {
    const { rows } = await this.pool.query(
      `INSERT INTO users (name, email, password_hash, provider, provider_id, role)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [u.name, u.email, u.passwordHash ?? null, u.provider ?? "local", u.providerId ?? null, u.role ?? "user"]
    );
    return rows[0];
  }

  async saveRefreshToken(userId: number, token: string, expiresAt: Date) {
    await this.pool.query(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)",
      [userId, token, expiresAt]
    );
  }

  async findRefreshToken(token: string) {
    const { rows } = await this.pool.query(
      "SELECT * FROM refresh_tokens WHERE token = $1 AND expires_at > now()", [token]
    );
    return rows[0] ?? null;
  }

  async revokeRefreshToken(token: string) {
    await this.pool.query("DELETE FROM refresh_tokens WHERE token = $1", [token]);
  }
}

export const userRepository = new UserRepository();
