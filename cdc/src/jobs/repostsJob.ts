import Job from "./job.js";
import { QUEUE_NAMES } from "../constants/queue.js";

export default class RepostsJob extends Job {

  constructor() {
    super(QUEUE_NAMES.REPOSTS);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      "repost-syncing",
      "repostSignal",
      { type: "syncReposts" }
    );
  }
}