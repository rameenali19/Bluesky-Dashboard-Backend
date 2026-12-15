import postgresConnection from '../databaseConfig/postgresConfig.js';
import type { PostArr } from '../types/jetstreamRecords.js';

async function postsHandler(posts: PostArr[]) {

  try {
    const pool = postgresConnection.getPool();
    const user_id = posts.map((post) => post.user_id);
    const post_uri = posts.map((post) => post.post_uri);
    const post_text = posts.map((post) =>
      typeof post.post_text === 'string'
        ? post.post_text.replace(/\u0000/g, '')
        : null
    );
    const record_key = posts.map((post) => post.record_key);
    const created_at = posts.map((post) => post.created_at);

    const result = await pool.query(`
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
        post_text = COALESCE(posts.post_text , EXCLUDED.post_text),
        deleted = FALSE,
        created_at = COALESCE(EXCLUDED.created_at , posts.created_at),
        postgres_updated = NOW()`,
      [user_id, post_uri, post_text, record_key, created_at]);
  }
  catch (error) {
    console.error('Could not handle post:', error);
    throw error;
  }
};

export default postsHandler;