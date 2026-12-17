import dotenv from 'dotenv';
import { MongoClient, type Db } from 'mongodb';

dotenv.config();

class MongodbConnection {

  private client: MongoClient | null = null;
  private database: Db | null = null;

  async connect(): Promise<void> {

    //Prevent creating another client if one already exists
    if (this.client) return;

    //Getting database credentials from environment variables
    const {
      MONGO_DB_HOST,
      MONGO_DB_PORT,
      MONGO_DB_PASSWORD,
      MONGO_DB_USER,
      MONGO_DB_NAME
    } = process.env;

    //Validating database configuration
    if (!(MONGO_DB_HOST &&
      MONGO_DB_PORT &&
      MONGO_DB_PASSWORD &&
      MONGO_DB_USER &&
      MONGO_DB_NAME)) {
      throw new Error('Missing database configuration');
    }

    //Creating MongoDB client
    const client = new MongoClient(
      `mongodb://${encodeURIComponent(MONGO_DB_USER)}:${encodeURIComponent(MONGO_DB_PASSWORD)}@${MONGO_DB_HOST}:${MONGO_DB_PORT}/${MONGO_DB_NAME}?authSource=admin&directConnection=true`
    );

    //Establishing connection
    try {

      await client.connect();
      this.client = client;
      this.database = client.db(MONGO_DB_NAME);

    }
    catch (error) {
      await client.close();
      throw error;
    }

  }

  //Providing access to the initialized database
  getDatabase(): Db {

    if (!this.database) {
      throw new Error("MongoDB connection has not been initialized");
    }

    return this.database;
  }

  getClient(): MongoClient {
    if (!this.client) {
      throw new Error("MongoDB connection has not been initialized");
    }

    return this.client;
  }

  async disconnect(): Promise<void> {

    if (!this.client) return;

    await this.client.close();

    this.client = null;
    this.database = null;

  }

}

const mongodbConnection = new MongodbConnection();
export default mongodbConnection;
