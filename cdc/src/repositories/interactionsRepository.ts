import type { ClientSession } from "mongodb";
import { BATCH_SIZE, QUEUE_TIMEOUT_MIN } from "../constants/cdc.js";
import logger from "../config/logger.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

interface Posts {
  _id: string,
  like_count: number,
  repost_count: number,
  post_text: string,
  created_at: Date,
  updated_at: Date
}

export default class InteractionRepository {

  async updateInteractionCounts(data: any[], session: ClientSession,
    table: "like_count" | "repost_count", appContext: AppContext, dependencies: Dependencies): Promise<void> {

    if (!data.length) return;

    const mongodbConnection = appContext.mongodb;
    const db = mongodbConnection.getDatabase();
    const { postsRepository, statsRepository } = dependencies;
    try {

      const uniqueUri = [...new Set(data.map((d) => d.target_post_uri))];

      const posts = await postsRepository.fetchPostsByUris(uniqueUri, appContext);

      const insertedPosts = await postsRepository.upsertPosts(posts, session, appContext);

      if (insertedPosts) {
        await statsRepository.updateDashboardStats("posts", insertedPosts, session, appContext)
      }

      const countMap = new Map<string, number>();

      for (const d of data) {
        countMap.set(d.target_post_uri, (countMap.get(d.target_post_uri) || 0) + 1);
      }

      const totalCount = [...countMap].map(([postUri, count]) => ({ postUri, count }));

      const operations = totalCount.map((t) => ({

        updateOne: {
          filter: { _id: t.postUri },
          update: {
            $inc: {
              [table]: t.count
            }
          }
        }
      }))

      await db.collection<Posts>("posts").bulkWrite(operations, { session });
    }
    catch (error) {
      logger.error({ err: error }, "Failed to update interaction counts");
      throw error;
    }
  }

  async markInteractionsAsSynced(data: any[], table: "likes" | "reposts", appContext: AppContext): Promise<void> {

    if (!data.length) return;

    try {
      const postgresConnection = appContext.postgres;
      const pool = postgresConnection.getPool();
      const id = data.map((d) => d.id)

      await pool.query(`
      UPDATE ${table}
      SET mongodb_synced_at = queued_at,
      queued_at = NULL
      WHERE id = ANY($1::BIGINT[]);
    `, [id])
    }

    catch (error) {
      logger.error({ err: error }, "Failed to mark interactions as synced");
      throw error;
    }
  }


  async fetchUnsyncedLikes(appContext: AppContext) {

    try {
      const postgresConnection = appContext.postgres;
      const pool = postgresConnection.getPool();

      const likes = await pool.query(`
      UPDATE likes 
      SET queued_at = NOW()
      WHERE id IN (
            SELECT id 
            FROM likes
            WHERE (mongodb_synced_at IS NULL 
            OR
            postgres_updated > mongodb_synced_at) 
            AND 
            deleted = false
            AND 
            (queued_at IS NULL
            OR
            queued_at < NOW() - INTERVAL '${QUEUE_TIMEOUT_MIN} minutes')
            AND target_post_uri IN ( 
            SELECT l.target_post_uri
            FROM likes l
            JOIN posts p ON p.post_uri = l.target_post_uri AND p.deleted = false
            )
            LIMIT ${BATCH_SIZE} )
            RETURNING *`)

      return likes.rows;

    }

    catch (error) {
      logger.error({ err: error }, "Failed to fetch unsynced likes");
      throw error;
    }

  }


  async fetchUnsyncedReposts(appContext: AppContext) {

    try {
      const postgresConnection = appContext.postgres;
      const pool = postgresConnection.getPool();

      const reposts = await pool.query(`
      UPDATE reposts 
      SET queued_at = NOW()
      WHERE id IN (
            SELECT id 
            FROM reposts
            WHERE (mongodb_synced_at IS NULL 
            OR
            postgres_updated > mongodb_synced_at) 
            AND 
            deleted = false
            AND 
            (queued_at IS NULL
            OR
            queued_at < NOW() - INTERVAL '${QUEUE_TIMEOUT_MIN} minutes')
            AND target_post_uri IN ( 
            SELECT r.target_post_uri
            FROM reposts r
            JOIN posts p ON p.post_uri = r.target_post_uri AND p.deleted = false
            )
            LIMIT ${BATCH_SIZE} )
            RETURNING *
      `)

      return reposts.rows;

    }

    catch (error) {
      logger.error({ err: error }, "Failed to fetch unsynced reposts");
      throw error;
    }

  }

}