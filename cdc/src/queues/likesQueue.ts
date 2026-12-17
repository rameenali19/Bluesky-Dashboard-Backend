import { Queue } from "bullmq";
import redisConfig from "../config/redis.js";

const likesQueue = new Queue("likesQueue", {
  connection: redisConfig
})

export default likesQueue;