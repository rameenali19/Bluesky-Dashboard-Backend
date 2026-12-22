import postgresConnection from '../config/postgresql.js';
import logger from '../config/logger.js';
import type { InteractionArr, DeleteArr } from '../types/jetstreamRecords.js';
import type { AppContext } from '../types/appContext.js';

export default class InteractionsRepository {


  async insertInteractions(
    events: InteractionArr[],
    eventType: 'like' | 'repost', appContext: AppContext
  ) {
    try {
      const pool = appContext.postgres.getPool();

      const user_id = events.map((event) => event.user_id);
      const target_post_uri = events.map((event) => event.target_post_uri);
      const record_key = events.map((event) => event.record_key);
      const created_at = events.map((event) => event.created_at);

      const tableObj = {
        like: 'likes',
        repost: 'reposts'
      };

      const table = tableObj[eventType];

      await pool.query(`
      INSERT INTO ${table} (user_id, target_post_uri, record_key, created_at)
      SELECT *
      FROM UNNEST (
        $1::TEXT[],
        $2::TEXT[],
        $3::TEXT[],
        $4::TIMESTAMPTZ[]
      )
      ON CONFLICT (user_id, record_key)
      DO NOTHING`,
        [user_id, target_post_uri, record_key, created_at]
      );

    } catch (error) {
      logger.error(
        { err: error, count: events.length, eventType },
        'Could not insert interactions'
      );
      throw error;
    }
  }

  async deleteInteractions(
    events: DeleteArr[],
    eventType: 'like' | 'repost', appContext: AppContext
  ) {
    try {
      const pool = appContext.postgres.getPool();

      const user_id = events.map((event) => event.user_id);
      const record_key = events.map((event) => event.record_key);

      const tableObj = {
        like: 'likes',
        repost: 'reposts'
      };

      const table = tableObj[eventType];

      await pool.query(`
      UPDATE ${table} AS l
      SET
        deleted = TRUE,
        postgres_updated = NOW()
      FROM UNNEST(
        $1::TEXT[],
        $2::TEXT[]
      ) AS d(user_id, record_key)
      WHERE d.user_id = l.user_id
      AND d.record_key = l.record_key`,
        [user_id, record_key]
      );

    } catch (error) {
      logger.error(
        { err: error, count: events.length, eventType },
        'Could not delete interactions'
      );
      throw error;
    }
  }
}