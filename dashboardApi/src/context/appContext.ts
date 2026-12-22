import PostgresConnection from "../config/postgresql.js";
import RedisConnection from "../config/redis.js";
import MongodbConnection from "../config/mongodb.js";
import CacheHandler from "../utils/cacheHandler.js";

export interface AppContext {
  postgres: PostgresConnection,
  mongodb: MongodbConnection,
  redis: RedisConnection,
  cache: CacheHandler
}