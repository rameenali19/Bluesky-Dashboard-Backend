import Producer from "./producer.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { JOB_NAMES, SCHEDULER_IDS, JOB_TYPES } from "../constants/jobs.js";

export default class PostsProducer extends Producer {

  constructor() {
    super(QUEUE_NAMES.POSTS);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      SCHEDULER_IDS.POSTS,
      JOB_NAMES.POSTS,
      { type: JOB_TYPES.POSTS }
    );
  }
}