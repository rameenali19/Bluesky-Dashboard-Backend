import type { Queue, JobsOptions } from "bullmq";
import queueService from "../queues/queueService.js";

export default abstract class Job {

  protected queue: Queue;

  constructor(queueName: string) {
    this.queue = queueService.getQueue(queueName);
  }
  protected async addJob(
    jobName: string,
    data: object,
    options: JobsOptions
  ): Promise<void> {

    await this.queue.add(jobName, data, options);
  }

  abstract schedule(): Promise<void>;
}