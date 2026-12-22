import RedisClient from "../config/redis.js";
import MongoDBConnection from "../config/mongodb.js";
import PostgresConnection from "../config/postgresql.js";

export interface AppContext {
  postgres: PostgresConnection;
  mongodb: MongoDBConnection;
  redis: RedisClient;
}