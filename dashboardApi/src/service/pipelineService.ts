import { COLLECTIONS } from "../constants/collections.js";
import mongodbConnection from "../config/mongodb.js";
import postgresConnection from "../config/postgresql.js";
import cacheHandler from "../utils/cacheHandler.js";
import { CACHE_KEYS } from "../constants/cache.js";

class PipelineService {

  private pool = postgresConnection.getPool();
  private db = mongodbConnection.getDatabase();

  async getDocumentCount() {

    const cacheData = await cacheHandler.get<{
      dashboard: number;
      hashtags: number;
      keywords: number;
      activity: number;
    }>(CACHE_KEYS.PIPELINE_DOCUMENT_COUNT);

    if (cacheData !== null) return cacheData;

    const dashboard = await this.db.collection(COLLECTIONS.DASHBOARD_STATS).countDocuments({});
    const hashtags = await this.db.collection(COLLECTIONS.TRENDING_HASHTAGS).countDocuments({});
    const keywords = await this.db.collection(COLLECTIONS.TRENDING_KEYWORDS).countDocuments({});
    const activity = await this.db.collection(COLLECTIONS.ACTIVITY_PER_MINUTE).countDocuments({});

    const result = { dashboard, hashtags, keywords, activity };

    await cacheHandler.set(CACHE_KEYS.PIPELINE_DOCUMENT_COUNT, result);

    return result;
  };

  async getUnsyncedRows() {

    const cacheData = cacheHandler.get<{
      posts: string;
      likes: string;
      reposts: string;
    }>(CACHE_KEYS.PIPELINE_UNSYNCED_ROWS)

    if (cacheData !== null) return cacheData;

    const result = await this.pool.query(`
      SELECT
      (SELECT COUNT(*) FROM posts WHERE mongodb_synced_at IS NULL) AS posts,
      (SELECT COUNT(*) FROM likes WHERE mongodb_synced_at IS NULL) AS likes,
      (SELECT COUNT(*) FROM reposts WHERE mongodb_synced_at IS NULL) AS reposts
    `);

    const data = result.rows[0]

    await cacheHandler.set(CACHE_KEYS.PIPELINE_UNSYNCED_ROWS, data);

    return data;
  };

  async getLastSeq() {

    const cacheData = cacheHandler.get<string | null>(CACHE_KEYS.PIPELINE_LAST_SEQ);

    if (cacheData !== null) return cacheData;

    const result = await this.pool.query(`
      SELECT last_cursor
      FROM sync_state
      WHERE id = 1;
    `);

    const lastSeq = result.rows[0]?.last_cursor ?? null;

    await cacheHandler.set(CACHE_KEYS.PIPELINE_LAST_SEQ, lastSeq);

    return lastSeq;
  };

}

export default new PipelineService();
