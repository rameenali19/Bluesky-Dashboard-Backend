
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const {
  REDIS_HOST,
  REDIS_PORT,
  REDIS_PASSWORD
} = process.env;

if (!(REDIS_HOST && REDIS_PORT && REDIS_PASSWORD)) {
  throw new Error('Missing Redis configuration');
}

const redisConfig = {
  host: REDIS_HOST,
  port: Number(REDIS_PORT),
  password: REDIS_PASSWORD
};

export default redisConfig;
