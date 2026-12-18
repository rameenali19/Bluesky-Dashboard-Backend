import dotenv from 'dotenv';
import { Redis } from 'ioredis';
import logger from "./logger.js";

dotenv.config();

class RedisClient {

  private client: Redis | null = null;

  async connect(): Promise<void> {

    if (this.client) return;

    const {
      REDIS_HOST,
      REDIS_PORT,
      REDIS_PASSWORD
    } = process.env;

    if (!(REDIS_HOST && REDIS_PORT)) {
      throw new Error('Missing Redis configuration');
    }

    const client = new Redis({
      ...this.getRedisConfig(),
      lazyConnect: true,
      retryStrategy: (times: number) => Math.min(times * 500, 5000)
    })

    try {
      await client.connect();
      this.client = client;
    }

    catch (error) {
      logger.error({ err: error }, "Redis connection error");
      client.disconnect();
      throw error;
    }

  }

  getClient(): Redis {

    if (!this.client) {
      throw new Error("Redis connection has not been initialized");
    }
    return this.client;
  }

  async disconnect(): Promise<void> {

    if (!this.client) return;

    await this.client.quit();
    this.client = null;

  }

  getRedisConfig() {

    const {
      REDIS_HOST,
      REDIS_PORT,
      REDIS_PASSWORD
    } = process.env;

    if (!(REDIS_HOST && REDIS_PORT)) {
      throw new Error('Missing Redis configuration');
    }

    const redisConfig = {
      host: REDIS_HOST,
      port: Number(REDIS_PORT),
      password: REDIS_PASSWORD,
      maxRetriesPerRequest: null,
      retryStrategy: (times: number) => Math.min(times * 500, 5000)
    };

    return redisConfig;
  }
}

const redisClient = new RedisClient();
export default redisClient;

