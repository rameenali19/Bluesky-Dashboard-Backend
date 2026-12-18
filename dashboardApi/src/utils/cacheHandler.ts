import redisConnection from "../config/redis.js";
import { CACHE_TTL } from "../constants/cache.js";
import logger from "../config/logger.js";

class CacheHandler {

  async get<T>(key: string): Promise<T | null> {

    try {
      const client = redisConnection.getClient();

      const cacheData = await client.get(key);

      if (cacheData === null) return null;

      return JSON.parse(cacheData) as T;
    }

    catch (error) {
      logger.warn({ err: error, key }, "Redis cache retrieval error");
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
    }

    catch (error) {
      logger.warn({ err: error, key }, "Redis cache storage error");
    }

  }

}

const cacheHandler = new CacheHandler();
export default cacheHandler;