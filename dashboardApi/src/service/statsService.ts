import db from "../config/mongodb.js";
import { COLLECTIONS } from "../constants/collections.js"
import type {
  ActivityPerMinute, TrendingHashtags, Posts,
  TrendingKeywords, DashboardStats
} from "../types/mongodbDocuments.js";
import mongodbConnection from "../config/mongodb.js";

class StatsService {

  private db = mongodbConnection.getDatabase();

  async getDashboardStats() {

    const result = await this.db.collection<DashboardStats>(COLLECTIONS.DASHBOARD_STATS).findOne({});
    return result;

  };

  async getMostLikedPosts() {

    const result = await this.db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ like_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getMostRepostedPosts() {

    const result = await this.db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ repost_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getActivityPerMinute() {

    const result = await this.db.collection<ActivityPerMinute>(COLLECTIONS.ACTIVITY_PER_MINUTE)
      .find({})
      .sort({ _id: -1 })
      .limit(60)
      .toArray();

    return result.reverse();
  };

  async getKeywords() {

    const latestHour = await this.db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) return [];

    const result = await this.db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({
        start: latestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    return result;
  };

  async getHashtags() {

    const latestHour = await this.db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) return [];

    const result = await this.db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({
        start: latestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    return result;
  };

};

export default new StatsService();