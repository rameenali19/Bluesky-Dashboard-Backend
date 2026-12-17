
import dotenv from 'dotenv';
import { Redis } from 'ioredis';

dotenv.config();

class RedisConnection {

  private client: Redis | null = null;

  async connect(): Promise<void> {

    // Prevent creating another client if one already exists
    if (this.client) return;

    // Getting Redis credentials from environment variables
    const {
      REDIS_HOST,
      REDIS_PORT
    } = process.env;

    // Validating Redis configuration
    if (!(REDIS_HOST && REDIS_PORT)) {
      throw new Error('Missing Redis configuration');
    }

    // Creating Redis client
    const client = new Redis({
      host: REDIS_HOST,
      port: Number(REDIS_PORT),
      lazyConnect: true
    });

    // Establishing connection
    try {
      await client.connect();

      this.client = client;

      console.log("Redis connected successfully");
    }
    catch (error) {
      console.error("Redis connection error:", error);

      client.disconnect();

      throw error;
    }

  }

  // Providing access to the initialized Redis client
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

    console.log("Redis disconnected successfully");

  }

}

const redisConnection = new RedisConnection();
export default redisConnection;
