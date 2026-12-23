import { BATCH_SIZE, QUEUE_TIMEOUT_MIN } from "../constants/cdc.js";
import type { ClientSession } from "mongodb"
import logger from "../config/logger.js";
import type { AppContext } from "../types/appContext.js";

interface Posts {
  _id: string,
  like_count: number,
  repost_count: number,
  post_text: string,
  created_at: Date,
  updated_at: Date
}

export default class PostsRepository {

  async fetchUnsyncedPosts(AppContext: AppContext) {

    try {

      const postgresConnection = AppContext.postgres;
      const pool = postgresConnection.getPool();

      const posts = await pool.query(`
      UPDATE posts 
      SET queued_at = NOW()
      WHERE post_uri IN (
            SELECT post_uri 
            FROM posts
            WHERE (mongodb_synced_at IS NULL 
            OR
            postgres_updated > mongodb_synced_at) 
            AND 
            deleted = false
            AND 
            (queued_at IS NULL
            OR
            queued_at < NOW() - INTERVAL '${QUEUE_TIMEOUT_MIN} minutes')
            ORDER BY postgres_updated
            LIMIT ${BATCH_SIZE} )
            RETURNING *
      `)

      return posts.rows;

    }

    catch (error) {
      logger.error({ err: error }, "Failed to fetch unsynced posts");
      throw error;
    }

  }


  async fetchPostsByUris(postUri: string[], AppContext: AppContext) {

    if (!postUri.length) return [];

    try {
      const postgresConnection = AppContext.postgres;
      const pool = postgresConnection.getPool();
      const posts = await pool.query(`
      SELECT * 
      FROM posts
      WHERE post_uri = ANY ($1::TEXT[])
      AND 
      deleted = FALSE;
      `, [postUri]);

      return posts.rows;

    }
    catch (error) {
      logger.error({ err: error }, "Failed to fetch posts by URIs");
      throw error;
    }
  }

  async markPostsAsSynced(data: any[], AppContext: AppContext): Promise<void> {

    if (!data.length) return;

    try {
      const postgresConnection = AppContext.postgres;
      const pool = postgresConnection.getPool();
      const post_uri = data.map((d) => d.post_uri)

      await pool.query(`
      UPDATE posts 
      SET mongodb_synced_at = queued_at,
      queued_at = NULL
      WHERE post_uri = ANY($1::TEXT[]);
    `, [post_uri])

    }

    catch (error) {
      logger.error({ err: error }, "Failed to mark posts as synced");
      throw error;
    }
  };


  async upsertPosts(posts: any[], session: ClientSession, AppContext: AppContext): Promise<number> {

    if (!posts.length) return 0;

    const mongodbConnection = AppContext.mongodb;
    const db = mongodbConnection.getDatabase();
    try {
      const operations = posts.map((p) => ({
        updateOne: {
          filter: { _id: p.post_uri },
          update: {
            $set: {
              post_text: p.post_text,
              created_at: p.created_at,
              updated_at: new Date()
            },
            $setOnInsert: {
              like_count: 0,
              repost_count: 0
            }
          },
          upsert: true
        }
      }))

      const result = await db.collection<Posts>("posts").bulkWrite(operations, { session });

      return result.upsertedCount;
    }
    catch (error) {
      logger.error({ err: error }, "Failed to upsert posts into MongoDB");
      throw error;
    }
  }

}