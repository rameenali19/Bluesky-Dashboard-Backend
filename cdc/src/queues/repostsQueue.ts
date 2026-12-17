import { Queue } from "bullmq";
import redisConfig from "../config/redis.js";

const repostsQueue = new Queue("repostsQueue", {
  connection: redisConfig
})

export default repostsQueue;