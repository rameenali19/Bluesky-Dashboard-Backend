import pool from "../config/postgresql.js";
import db from "../config/mongodb.js";

class PipelineService {

  async getDocumentCount() {
    const posts = await db.collection("posts").countDocuments({});
    const dashboard = await db.collection("dashboard_stats").countDocuments({});
    const hashtags = await db.collection("trending_hashtags").countDocuments({});
    const keywords = await db.collection("trending_keywords").countDocuments({});
    const activity = await db.collection("activity_per_minute").countDocuments({});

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