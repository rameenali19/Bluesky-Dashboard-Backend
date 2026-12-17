import pool from "../config/postgresql.js";
import db from "../config/mongodb.js";
import { COLLECTIONS } from "../constants/collections.js"
import mongodbConnection from "../config/mongodb.js";
import postgresConnection from "../config/postgresql.js";

class PipelineService {

  private pool = postgresConnection.getPool();
  private db = mongodbConnection.getDatabase();

  async getDocumentCount() {
    const dashboard = await this.db.collection(COLLECTIONS.DASHBOARD_STATS).countDocuments({});
    const hashtags = await this.db.collection(COLLECTIONS.TRENDING_HASHTAGS).countDocuments({});
    const keywords = await this.db.collection(COLLECTIONS.TRENDING_KEYWORDS).countDocuments({});
    const activity = await this.db.collection(COLLECTIONS.ACTIVITY_PER_MINUTE).countDocuments({});

    return {
      dashboard, hashtags, keywords, activity
    }

  };

  async getUnsyncedRows() {
    const result = await this.pool.query(`
      SELECT 
      (SELECT COUNT(*) FROM posts WHERE mongodb_synced_at IS NULL) AS posts,
      (SELECT COUNT(*) FROM likes WHERE mongodb_synced_at IS NULL) AS likes,
      (SELECT COUNT(*) FROM reposts WHERE mongodb_synced_at IS NULL) AS reposts
      `);

    return result.rows[0];
  };

  async getLastSeq() {
    const result = await this.pool.query(`
      SELECT last_cursor
      FROM sync_state
      WHERE id=1;
      `);

    return result.rows[0]?.last_cursor ?? null;
  };

}

export default new PipelineService();