import redisConnection from "../config/redis.js";
import { CACHE_EX } from "../constants/cache.js";

class CacheHandler {

  async get<T>(key: string): Promise<T | null> {

    try {
      const client = redisConnection.getClient();

      const cacheData = await client.get(key);

      if (cacheData === null) return null;

      return JSON.parse(cacheData) as T;
    }

    catch (error) {
      console.error("Redis cache retrieval error:", error);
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
        CACHE_EX
      );
    }

    catch (error) {
      console.error("Redis cache storage error:", error);
    }

  }

}

const cacheHandler = new CacheHandler();
export default cacheHandler;