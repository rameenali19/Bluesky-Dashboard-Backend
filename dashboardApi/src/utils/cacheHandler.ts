import redisConnection from "../config/redis.js";
import { CACHE_TTL } from "../constants/cache.js";

class CacheHandler {

  async get<T>(key: string): Promise<T | null> {
    try {
      const client = redisConnection.getClient();
      const cachedData = await client.get(key);

      if (cachedData === null) return null;

      return JSON.parse(cachedData) as T;

    } catch (error) {
      console.error("Redis cache read error:", error);
      return null;
    }
  }

  async set(key: string, data: unknown): Promise<void> {
    try {
      const client = redisConnection.getClient();

      await client.set(
        key,
        JSON.stringify(data),
        "EX",
        CACHE_TTL
      );

    } catch (error) {
      console.error("Redis cache write error:", error);
    }
  }

}

export default new CacheHandler();
