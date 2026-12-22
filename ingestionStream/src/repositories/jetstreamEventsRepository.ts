import postgresConnection from '../config/postgresql.js';
import logger from '../config/logger.js';
import type { HistoryArr } from '../types/jetstreamRecords.js';
import type { AppContext } from '../types/appContext.js';

export default class JetstreamEventsRepository {

  async insertJetstreamEvents(events: HistoryArr[], appContext: AppContext) {
    try {
      const pool = appContext.postgres.getPool();

      const user_id = events.map((event) => event.user_id);
      const cursor = events.map((event) => event.cursor);
      const event_time = events.map((event) => event.event_time);
      const event_type = events.map((event) => event.event_type);
      const collection_name = events.map((event) => event.collection_name);
      const operation = events.map((event) => event.operation);
      const record_key = events.map((event) => event.record_key);
      const event_data = events.map((event) => event.event_data);

      await pool.query(`
      INSERT INTO jetstream_events (
        user_id, cursor, event_time, event_type, collection_name,
        operation, record_key, event_data
      )
      SELECT *
      FROM UNNEST (
        $1::TEXT[],
        $2::BIGINT[],
        $3::TIMESTAMPTZ[],
        $4::TEXT[],
        $5::TEXT[],
        $6::TEXT[],
        $7::TEXT[],
        $8::JSONB[]
      )
      ON CONFLICT (cursor)
      DO NOTHING`,
        [user_id, cursor, event_time, event_type, collection_name,
          operation, record_key, event_data]
      );

    } catch (error) {
      logger.error(
        { err: error, count: events.length },
        'Could not insert Jetstream events'
      );
      throw error;
    }
  }
}