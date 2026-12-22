import logger from "../config/logger.js";
import { CURSOR_REWIND_US, MAX_CURSOR_AGE } from "../constants/ingestion.js";
import type { AppContext } from "../types/appContext.js";

export default class IngestionStateRepository {

  async getCursor(appContext: AppContext): Promise<number | undefined> {
    try {
      const pool = appContext.postgres.getPool();

      const result = await pool.query(`
      SELECT last_cursor
      FROM sync_state
      WHERE id = 1
    `);

      if (result.rows.length === 0) return undefined;

      const value = result.rows[0].last_cursor;
      if (value === null) return undefined;

      const cursor = Number(value);

      if (!Number.isSafeInteger(cursor) || cursor <= 0) {
        return undefined;
      }

      const now = Date.now() * 1000;

      if (cursor > now) return undefined;

      if (now - cursor > MAX_CURSOR_AGE) {
        return undefined;
      }

      return cursor - CURSOR_REWIND_US;

    } catch (error) {
      logger.error({ err: error }, "Could not retrieve ingestion cursor");
      throw error;
    }
  }

  async updateCursor(cursor: number, appContext: AppContext): Promise<number> {
    try {
      const pool = appContext.postgres.getPool();

      const result = await pool.query(`
      INSERT INTO sync_state (last_cursor)
      VALUES ($1)
      ON CONFLICT (id)
      DO UPDATE SET
        last_cursor = EXCLUDED.last_cursor,
        postgres_updated = NOW()
      RETURNING *
    `, [cursor]);

      return result.rows[0].last_cursor;

    } catch (error) {
      logger.error({ err: error, cursor }, "Could not update ingestion cursor");
      throw error;
    }
  }

}