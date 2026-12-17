import redisConnection from "../config/redis.js";
import { CACHE_TTL } from "../constants/cache.js";

class CacheHandler {

  async get<T>(key: string): Promise<T | null> {

    const client = redisConnection.getClient();

    const cachedData = await client.get(key);

    if (!cachedData) return null;

    return JSON.parse(cachedData) as T;

  }

  async set(key: string, data: unknown): Promise<void> {

    const client = redisConnection.getClient();

    await client.set(
      key,
      JSON.stringify(data),
      "EX",
      CACHE_TTL
    );

  }

}

export default new CacheHandler();
