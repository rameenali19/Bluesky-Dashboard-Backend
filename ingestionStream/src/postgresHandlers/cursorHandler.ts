import postgresConnection from "../databaseConfig/postgresConfig.js";
import { CURSOR_REWIND_US, MAX_CURSOR_AGE } from "../constants/ingestion.js";

async function cursorHandler() {

  try {
    const pool = postgresConnection.getPool();
    const result = await pool.query(`
      SELECT last_cursor
      FROM sync_state 
      WHERE id = 1
      `)

    if (result.rows.length === 0) return undefined;

    const value = result.rows[0].last_cursor;
    if (value === null) return undefined;

    const cursor = Number(value);
    if (!Number.isSafeInteger(cursor) || cursor <= 0) return undefined;

    const now = Date.now() * 1000;

    if (cursor > now) return undefined;

    if (now - cursor > MAX_CURSOR_AGE) return undefined;

    return cursor - CURSOR_REWIND_US;
  }

  catch (error) {
    console.error('Could not find cursor', error);
    throw error;
  }
}

export default cursorHandler;