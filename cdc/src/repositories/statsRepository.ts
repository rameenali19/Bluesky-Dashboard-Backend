import mongodbConnection from "../config/mongodb.js";
import type { ClientSession } from "mongodb"

interface DashboardStats {
  _id: number,
  posts: number,
  likes: number,
  reposts: number
}

class StatsRepository {

  async updateDashboardStats(table: "posts" | "likes" | "reposts", count: number, session: ClientSession) {

    if (count === 0) return;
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
      console.log("handling stats", error);
      throw error;
    }
  }

}

const statsRepository = new StatsRepository();
export default statsRepository;