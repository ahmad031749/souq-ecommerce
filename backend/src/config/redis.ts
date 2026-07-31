import Redis from "ioredis";
import { env } from "./env";

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 2,
  lazyConnect: false
});

redis.on("error", (e) => console.error("Redis error:", e.message));
redis.on("connect", () => console.log("Redis connected"));
