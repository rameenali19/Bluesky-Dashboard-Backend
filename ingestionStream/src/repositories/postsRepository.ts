import postgresConnection from '../config/postgresql.js';
import logger from '../config/logger.js';
import type { PostArr, DeleteArr } from '../types/jetstreamRecords.js';
import type { AppContext } from '../types/appContext.js';

export default class PostsRepository {

  async insertPosts(posts: PostArr[], appContext: AppContext) {

    try {
      const pool = appContext.postgres.getPool();

      const user_id = posts.map((post) => post.user_id);
      const post_uri = posts.map((post) => post.post_uri);
      const post_text = posts.map((post) =>
        typeof post.post_text === 'string'
          ? post.post_text.replace(/\u0000/g, '')
          : null
      );
      const record_key = posts.map((post) => post.record_key);
      const created_at = posts.map((post) => post.created_at);

      await pool.query(`
      INSERT INTO posts (user_id,post_uri,post_text,record_key,created_at)
      SELECT *
      FROM UNNEST (
        $1::TEXT[],
        $2::TEXT[],
        $3::TEXT[],
        $4::TEXT[],
        $5::TIMESTAMPTZ[]
      )
      ON CONFLICT (user_id, record_key)
      DO UPDATE SET
        post_uri = EXCLUDED.post_uri,
        post_text = COALESCE(posts.post_text, EXCLUDED.post_text),
        deleted = FALSE,
        created_at = COALESCE(EXCLUDED.created_at, posts.created_at),
        postgres_updated = NOW()`,
        [user_id, post_uri, post_text, record_key, created_at]
      );

    } catch (error) {
      logger.error({ err: error, count: posts.length }, 'Could not insert posts');
      throw error;
    }
  }

  async deletePosts(events: DeleteArr[], appContext: AppContext) {

    try {
      const pool = appContext.postgres.getPool();

      const user_id = events.map((event) => event.user_id);
      const record_key = events.map((event) => event.record_key);

      await pool.query(`
      UPDATE posts AS p
      SET
        deleted = TRUE,
        postgres_updated = NOW()
      FROM UNNEST(
        $1::TEXT[],
        $2::TEXT[]
      ) AS d(user_id, record_key)
      WHERE d.user_id = p.user_id
      AND d.record_key = p.record_key`,
        [user_id, record_key]
      );

    } catch (error) {
      logger.error({ err: error, count: events.length }, 'Could not delete posts');
      throw error;
    }
  }
}