import postgresConnection from '../databaseConfig/postgresConfig.js';
import type { UserArr } from '../types/jetstreamRecords.js';

async function userHandler(user: UserArr[]) {

  try {
    const pool = postgresConnection.getPool();
    const did = user.map((user) => user.id);

    await pool.query(`
      INSERT INTO users (id)
        SELECT*
        FROM UNNEST (
        $1::TEXT[]
        )
        ON CONFLICT (id) 
        DO NOTHING`,
      [did]);
  }
  catch (error) {
    console.error('Could not handle user:', error);
    throw error;
  }
};

export default userHandler;