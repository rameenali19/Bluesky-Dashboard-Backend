import pool from "../config/postgresql.js";
import db from "../config/mongodb.js";
import { COLLECTIONS } from "../constants/collections.js"

class PipelineService {

  async getDocumentCount() {
    const posts = await db.collection(COLLECTIONS.POSTS).countDocuments({});
    const dashboard = await db.collection(COLLECTIONS.DASHBOARD_STATS).countDocuments({});
    const hashtags = await db.collection(COLLECTIONS.TRENDING_HASHTAGS).countDocuments({});
    const keywords = await db.collection(COLLECTIONS.TRENDING_KEYWORDS).countDocuments({});
    const activity = await db.collection(COLLECTIONS.ACTIVITY_PER_MINUTE).countDocuments({});

    return {
      posts, dashboard, hashtags, keywords, activity
    }

  };

  async getUnsyncedRows() {
    const result = await pool.query(`
      SELECT 
      (SELECT COUNT(*) FROM posts WHERE mongodb_synced_at IS NULL) AS posts,
      (SELECT COUNT(*) FROM likes WHERE mongodb_synced_at IS NULL) AS likes,
      (SELECT COUNT(*) FROM reposts WHERE mongodb_synced_at IS NULL) AS reposts
      `);

    return result.rows[0];
  };

  async getLastSeq() {
    const result = await pool.query(`
      SELECT last_cursor
      FROM sync_state
      WHERE id=1;
      `);

    return result.rows[0]?.last_cursor ?? null;
  };

}

export default new PipelineService();