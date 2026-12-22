import { CACHE_TTL } from "../constants/cache.js";
import logger from "../config/logger.js";
import type RedisConnection from "../config/redis.js";

export default class CacheHandler {

  private redisConnection: RedisConnection;

  constructor(redis: RedisConnection) {
    this.redisConnection = redis;
  }

  async get<T>(key: string): Promise<T | null> {

    try {
      const client = this.redisConnection.getClient();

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
      const client = this.redisConnection.getClient();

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