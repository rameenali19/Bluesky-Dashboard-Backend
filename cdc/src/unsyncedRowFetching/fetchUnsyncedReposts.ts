import postgresConnection from "../config/postgresql.js";
import { BATCH_SIZE, QUEUE_TIMEOUT_MIN } from "../constants/cdc.js";
async function fetchUnsyncedReposts() {

  try {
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
    console.log("Unsynced Reosts fetching failed: ", error);
  }

}

export default fetchUnsyncedReposts;