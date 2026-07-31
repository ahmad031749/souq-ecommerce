import { redis } from "../config/redis";

const TTL_SECONDS = 60 * 10; // 10 minutes

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  try {
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // Redis down -> fall through to DB
  }
};

export const cacheSet = async (key: string, value: unknown, ttl = TTL_SECONDS) => {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttl);
  } catch {
    /* non-fatal */
  }
};

/** Invalidate all product-related caches after any CRUD operation. */
export const invalidateProductCache = async () => {
  try {
    const keys = await redis.keys("products:*");
    if (keys.length) await redis.del(...keys);
  } catch {
    /* non-fatal */
  }
};

export const invalidateKey = async (key: string) => {
  try {
    await redis.del(key);
  } catch {
    /* non-fatal */
  }
};
