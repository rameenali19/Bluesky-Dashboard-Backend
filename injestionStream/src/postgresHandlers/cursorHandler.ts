import pool from "../databaseConfig/postgresConfig.js";

const MAX_AGE = 20 * 60 * 60 * 1_000_000;
const REWIND_US = 5_000_000;

async function cursorHandler() {

  try {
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

    if (now - cursor > MAX_AGE) return undefined;

    return cursor - REWIND_US;
  }

  catch (error) {
    console.error('Could not find cursor', error);
    throw error;
  }
}

export default cursorHandler;