import dotenv from 'dotenv'
import { Pool } from 'pg';
import type { PoolConfig } from 'pg';
import logger from "./logger.js";

dotenv.config();

class PostgresConnection {

  private pool: Pool | null = null;

  async connect(): Promise<void> {

    //Prevent creating another pool if one already exists
    if (this.pool) return;

    //Getting database credentials from environment variables
    const {
      POSTGRES_DB_HOST,
      POSTGRES_DB_PORT,
      POSTGRES_DB_USER,
      POSTGRES_DB_PASSWORD,
      POSTGRES_DB_NAME,
    } = process.env;

    //Validating database configuration
    if (!(POSTGRES_DB_HOST &&
      POSTGRES_DB_PORT &&
      POSTGRES_DB_USER &&
      POSTGRES_DB_PASSWORD &&
      POSTGRES_DB_NAME)) {
      throw new Error('Missing database configuration');
    }

    //Creating pool configuration
    const config: PoolConfig = {
      host: POSTGRES_DB_HOST,
      port: Number(POSTGRES_DB_PORT),
      user: POSTGRES_DB_USER,
      password: POSTGRES_DB_PASSWORD,
      database: POSTGRES_DB_NAME,
    };

    //Creating PostgreSQL connection pool
    const pool = new Pool(config);

    //Handling unexpected pool errors
    pool.on("error", (error) => {
      logger.error({ err: error }, "PostgreSQL pool error");
    });

    //Verifying connectivity
    try {
      const client = await pool.connect();
      client.release();
      this.pool = pool;
    }
    catch (error) {
      await pool.end();
      throw error;
    }
  }

  //Providing access to the initialized pool
  getPool(): Pool {

    if (!this.pool) {
      throw new Error("PostgreSQL connection has not been initialized");
    }

    return this.pool;
  }

  async disconnect(): Promise<void> {

    if (!this.pool) return;
    await this.pool.end();
    this.pool = null;
  }

};

const postgresConnection = new PostgresConnection();
export default postgresConnection;