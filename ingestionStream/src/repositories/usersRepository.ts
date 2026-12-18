
import postgresConnection from '../config/postgresql.js';
import logger from '../config/logger.js';
import type { UserArr } from '../types/jetstreamRecords.js';

async function insertUsers(users: UserArr[]) {
  try {
    const pool = postgresConnection.getPool();
    const did = users.map((user) => user.id);

    await pool.query(`
      INSERT INTO users (id)
      SELECT *
      FROM UNNEST (
        $1::TEXT[]
      )
      ON CONFLICT (id)
      DO NOTHING`,
      [did]
    );

  } catch (error) {
    logger.error(
      { err: error, count: users.length },
      'Could not insert users'
    );
    throw error;
  }
}

export default insertUsers;
