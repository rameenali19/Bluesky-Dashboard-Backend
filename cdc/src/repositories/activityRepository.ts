import type { ClientSession } from "mongodb";
import logger from "../config/logger.js";
import type { AppContext } from "../types/appContext.js";
interface Activity {
  _id: Date,
  posts: number,
  likes: number,
  reposts: number,
  total_activity: number
}

export default class ActivityRepository {

  async updateActivityPerMinute(data: any[], table: "posts" | "likes" | "reposts", session: ClientSession, AppContext: AppContext): Promise<void> {
    if (!data.length) return;
    
    const mongodbConnection = AppContext.mongodb;
    const db = mongodbConnection.getDatabase();
    try {

      const time = new Map<number, number>();

      for (const d of data) {
        if (!d.created_at) continue;
        const minutes = new Date(d.created_at);
        minutes.setSeconds(0, 0);
        const getTime = minutes.getTime();

        time.set(getTime, (time.get(getTime) || 0) + 1);
      };

      const totalTime = [...time].map(([minute, count]) => ({ minute, count }));

      const operations = totalTime.map((t) => ({
        updateOne: {
          filter: { _id: new Date(t.minute) },
          update: {
            $inc: {
              [table]: t.count,
              total_activity: t.count
            }
          },
          upsert: true
        }
      }))

      if (operations.length === 0) return;

      await db.collection<Activity>("activity_per_minute").bulkWrite(operations, { session });
    }
    catch (error) {
      logger.error({ err: error }, "Failed to update activity per minute");
      throw error;
    }
  }

}