import postgresConnection from '../config/postgresql.js';
import logger from '../config/logger.js';
import type { UserArr } from '../types/jetstreamRecords.js';
import type { AppContext } from '../types/appContext.js';

export default class UsersRepository {

  async insertUsers(users: UserArr[], appContext: AppContext) {
    try {
      const pool = appContext.postgres.getPool();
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
}