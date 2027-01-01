import { COLLECTIONS } from "../constants/collections.js";
import { CACHE_KEYS } from "../constants/cache.js";
import type { AppContext } from "../types/appContext.js";

export default class PipelineService {

  async getDocumentCount(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<{
      dashboard: number;
      hashtags: number;
      keywords: number;
      activity: number;
    }>(CACHE_KEYS.PIPELINE_DOCUMENT_COUNT);

    if (cacheData !== null) return cacheData;

    const dashboard = await db.collection(COLLECTIONS.DASHBOARD_STATS).countDocuments({});
    const hashtags = await db.collection(COLLECTIONS.TRENDING_HASHTAGS).countDocuments({});
    const keywords = await db.collection(COLLECTIONS.TRENDING_KEYWORDS).countDocuments({});
    const activity = await db.collection(COLLECTIONS.ACTIVITY_PER_MINUTE).countDocuments({});

    const result = { dashboard, hashtags, keywords, activity };

    await cacheHandler.set(CACHE_KEYS.PIPELINE_DOCUMENT_COUNT, result);

    return result;
  };

  async getUnsyncedRows(appContext: AppContext) {

    const pool = appContext.postgres.getPool();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<{
      posts: string;
      likes: string;
      reposts: string;
    }>(CACHE_KEYS.PIPELINE_UNSYNCED_ROWS);

    if (cacheData !== null) return cacheData;

    const result = await pool.query(`
      SELECT
      (SELECT COUNT(*) FROM posts WHERE mongodb_synced_at IS NULL) AS posts,
      (SELECT COUNT(*) FROM likes WHERE mongodb_synced_at IS NULL) AS likes,
      (SELECT COUNT(*) FROM reposts WHERE mongodb_synced_at IS NULL) AS reposts
    `);

    const data = result.rows[0]

    await cacheHandler.set(CACHE_KEYS.PIPELINE_UNSYNCED_ROWS, data);

    return data;
  };

  async getLastSeq(appContext: AppContext) {

    const pool = appContext.postgres.getPool();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<string | null>(CACHE_KEYS.PIPELINE_LAST_SEQ);

    if (cacheData !== null) return cacheData;

    const result = await pool.query(`
      SELECT last_cursor
      FROM sync_state
      WHERE id = 1;
    `);

    const lastSeq = result.rows[0]?.last_cursor ?? null;

    await cacheHandler.set(CACHE_KEYS.PIPELINE_LAST_SEQ, lastSeq);

    return lastSeq;
  };

  async getPostgresRowsCount(appContext: AppContext) {

    const pool = appContext.postgres.getPool();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<{
      posts: string;
      likes: string;
      reposts: string;
    }>(CACHE_KEYS.PIPELINE_TOTAL_ROWS);
    if (cacheData !== null) return cacheData;

    const result = await pool.query(`
      SELECT
      (SELECT COUNT(*) FROM posts) AS posts,
      (SELECT COUNT(*) FROM likes) AS likes,
      (SELECT COUNT(*) FROM reposts) AS reposts
    `);

    const data = result.rows[0]

    await cacheHandler.set(CACHE_KEYS.PIPELINE_TOTAL_ROWS, data);

    return data;
  }

}