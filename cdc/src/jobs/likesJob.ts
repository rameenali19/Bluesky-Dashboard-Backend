import Job from "./job.js";
import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

export default class LikesJob extends Job {

  async execute(appContext: AppContext, dependencies: Dependencies): Promise<void> {

    const mongodbConnection = appContext.mongodb;
    const client = mongodbConnection.getClient();
    const { interactionsRepository, statsRepository, activityRepository } = dependencies;

    const likes = await interactionsRepository.fetchUnsyncedLikes(appContext);

    if (!likes?.length) return;

    const session = client.startSession();

    try {
      await session.withTransaction(async () => {

        await interactionsRepository.updateInteractionCounts(likes, session, "like_count", appContext, dependencies);

        await statsRepository.updateDashboardStats("likes", likes.length, session, appContext);

        await activityRepository.updateActivityPerMinute(likes, "likes", session, appContext);

      });
      await interactionsRepository.markInteractionsAsSynced(likes, "likes", appContext);
    }
    finally {
      await session.endSession();
    }

  }
}