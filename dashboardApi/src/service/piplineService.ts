import pool from "../config/postgresql.js";
import db from "../config/mongodb.js";

class PipelineService {

  async getDocumentCount() {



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

    return result.rows[0].last_cursor;
  };

}

export default new PipelineService();