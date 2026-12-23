import Job from "./job.js";
import type { Dependencies } from "../types/dependencies.js";
import type { AppContext } from "../types/appContext.js";

export default class RepostsJob extends Job {

  async execute(appContext: AppContext, dependencies: Dependencies): Promise<void> {

    const mongodbConnection = appContext.mongodb;
    const client = mongodbConnection.getClient();

    const { interactionsRepository, statsRepository, activityRepository } = dependencies;

    const reposts = await interactionsRepository.fetchUnsyncedReposts(appContext);

    if (!reposts?.length) return;

    const session = client.startSession();

    try {
      await session.withTransaction(async () => {

        await interactionsRepository.updateInteractionCounts(reposts, session, "repost_count", appContext, dependencies);

        await statsRepository.updateDashboardStats("reposts", reposts.length, session, appContext);

        await activityRepository.updateActivityPerMinute(reposts, "reposts", session, appContext);

      });

      await interactionsRepository.markInteractionsAsSynced(reposts, "reposts", appContext);
    }
    finally {
      await session.endSession();
    }
  }
}