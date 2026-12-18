import PostsJob from "../jobs/postsJob.js";
import LikesJob from "../jobs/likesJob.js";
import RepostsJob from "../jobs/repostsJob.js";

class Scheduler {

  async initialize(): Promise<void> {

    const postsJob = new PostsJob();
    const likesJob = new LikesJob();
    const repostsJob = new RepostsJob();

    await Promise.all([
      postsJob.schedule(),
      likesJob.schedule(),
      repostsJob.schedule()
    ]);

  }
}

const scheduler = new Scheduler();

export default scheduler;