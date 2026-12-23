import Producer from "./producer.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { JOB_NAMES, SCHEDULER_IDS, JOB_TYPES } from "../constants/jobs.js";

export default class RepostsProducer extends Producer {

  constructor() {
    super(QUEUE_NAMES.REPOSTS);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      SCHEDULER_IDS.REPOSTS,
      JOB_NAMES.REPOSTS,
      { type: JOB_TYPES.REPOSTS }
    );
  }
}