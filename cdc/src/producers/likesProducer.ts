import Producer from "./producer.js";
import { QUEUE_NAMES } from "../constants/queue.js";
import { JOB_NAMES, SCHEDULER_IDS, JOB_TYPES } from "../constants/jobs.js";

export default class LikesProducer extends Producer {

  constructor() {
    super(QUEUE_NAMES.LIKES);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      SCHEDULER_IDS.LIKES,
      JOB_NAMES.LIKES,
      { type: JOB_TYPES.LIKES }
    );
  }
}