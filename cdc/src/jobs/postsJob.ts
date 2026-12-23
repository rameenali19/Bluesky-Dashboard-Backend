import Job from "./job.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

export default class PostsJob extends Job {

  async execute(appContext: AppContext, dependencies: Dependencies): Promise<void> {

    const mongodbConnection = appContext.mongodb;
    const client = mongodbConnection.getClient();

    const { postsRepository, statsRepository, activityRepository, hashtagsRepository, keywordsRepository } = dependencies;

    const posts = await postsRepository.fetchUnsyncedPosts(appContext);

    if (!posts?.length) return;

    const session = client.startSession();

    try {
      await session.withTransaction(async () => {

        const postsInserted = await postsRepository.upsertPosts(posts, session, appContext);

        await statsRepository.updateDashboardStats("posts", postsInserted, session, appContext);

        await activityRepository.updateActivityPerMinute(posts, "posts", session, appContext);

        await keywordsRepository.updateTrendingKeywords(posts, session, appContext);

        await hashtagsRepository.updateTrendingHashtags(posts, session, appContext);
      })

      await postsRepository.markPostsAsSynced(posts, appContext);
    }
    finally {
      await session.endSession();
    }

  }

}