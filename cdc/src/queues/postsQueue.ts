import { Queue } from "bullmq";
import redisConfig from "../config/redis.js";

const postsQueue = new Queue("postsQueue", {
  connection: redisConfig
})

export default postsQueue;