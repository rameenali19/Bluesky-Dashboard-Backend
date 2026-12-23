import type { ClientSession } from "mongodb"
import type { AppContext } from "../types/appContext.js";
import logger from "../config/logger.js";

interface DashboardStats {
  _id: number,
  posts: number,
  likes: number,
  reposts: number
}

export default class StatsRepository {

  async updateDashboardStats(table: "posts" | "likes" | "reposts", count: number, session: ClientSession, AppContext: AppContext): Promise<void> {

    if (count === 0) return;

    const mongodbConnection = AppContext.mongodb;
    const db = mongodbConnection.getDatabase();
    try {

      await db.collection<DashboardStats>("dashboard_stats").updateOne(
        { _id: 1 },
        {
          $inc: {
            [table]: count
          }
        },
        { upsert: true, session }
      )

    }
    catch (error) {
      logger.error({ err: error }, "Failed to update dashboard stats");
      throw error;
    }
  }

}