import LikesProducer from "../producers/likesProducer.js";
import PostsProducer from "../producers/postsProducer.js";
import RepostsProducer from "../producers/repostsProducer.js";

class Scheduler {

  async initialize(): Promise<void> {

    const postsProducer = new PostsProducer();
    const likesProducer = new LikesProducer();
    const repostsProducer = new RepostsProducer();


    await Promise.all([
      postsProducer.schedule(),
      likesProducer.schedule(),
      repostsProducer.schedule()
    ]);

  }
}

const scheduler = new Scheduler();

export default scheduler;