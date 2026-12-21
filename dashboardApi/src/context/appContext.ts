import PostgresConnection from "../config/postgresql.js";
import RedisConnection from "../config/redis.js";
import MongodbConnection from "../config/mongodb.js";

export interface appContext {
  postgres: PostgresConnection,
  mongodb: MongodbConnection,
  redis: RedisConnection
}