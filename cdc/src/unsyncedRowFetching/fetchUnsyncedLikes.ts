import postgresConnection from "../config/postgresql.js";
import { BATCH_SIZE, QUEUE_TIMEOUT_MIN } from "../constants/cdc.js";
async function fetchUnsyncedLikes() {

  try {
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
    console.log("Unsynced Likes fetching failed: ", error);
  }

}

export default fetchUnsyncedLikes;