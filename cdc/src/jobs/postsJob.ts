import Job from "./job.js";
import { QUEUE_NAMES } from "../constants/queue.js";

export default class PostsJob extends Job {

  constructor() {
    super(QUEUE_NAMES.POSTS);
  }

  async schedule(): Promise<void> {
    await this.addJob(
      "post-syncing",
      "postSignal",
      { type: "syncPosts" }
    );
  }
}