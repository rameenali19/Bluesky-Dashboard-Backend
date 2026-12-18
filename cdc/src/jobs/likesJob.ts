import Job from "./job.js";
import { QUEUE_NAMES } from "../constants/queue.js";

export default class LikesJob extends Job {

  constructor() {
    super(QUEUE_NAMES.LIKES);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      "like-syncing",
      "likeSignal",
      { type: "syncLikes" }
    );
  }
}