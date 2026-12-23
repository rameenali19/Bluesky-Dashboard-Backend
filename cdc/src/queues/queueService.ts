import { Queue } from "bullmq";
import { QUEUE_NAMES } from "../constants/queue.js";
import type { AppContext } from "../types/appContext.js";

class QueueService {

  private queues: Map<string, Queue> = new Map();

  initialize(appContext: AppContext): void {
    if (this.queues.size > 0) return;

    const redisClient = appContext.redis;
    const connection = redisClient.getRedisConfig();

    for (const queueName of Object.values(QUEUE_NAMES)) {
      const queue = new Queue(queueName, { connection });
      this.queues.set(queueName, queue);
    }
  }

  getQueue(name: string): Queue {
    const queue = this.queues.get(name);

    if (!queue) {
      throw new Error(`Queue ${name} has not been initialized`);
    }

    return queue;
  }

  async close(): Promise<void> {
    await Promise.all(
      [...this.queues.values()].map((queue) => queue.close())
    );

    this.queues.clear();
  }
}

const queueService = new QueueService();

export default queueService;