import db from "../config/mongodb.js";
import { COLLECTIONS } from "../constants/collections.js"
import type {
  ActivityPerMinute, TrendingHashtags, Posts,
  TrendingKeywords, DashboardStats
} from "../types/mongodbDocuments.js";

class StatsService {

  async getDashboardStats() {

    const result = await db.collection<DashboardStats>(COLLECTIONS.DASHBOARD_STATS).findOne({});
    return result;

  };

  async getMostLikedPosts() {

    const result = await db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ like_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getMostRepostedPosts() {

    const result = await db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ repost_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getActivityPerMinute() {

    const result = await db.collection<ActivityPerMinute>(COLLECTIONS.ACTIVITY_PER_MINUTE)
      .find({})
      .sort({ _id: -1 })
      .limit(60)
      .toArray();

    return result.reverse();
  };

  async getKeywords() {

    const lastestHour = await db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!lastestHour.length) return [];

    const result = await db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({
        start: lastestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    return result;
  };

  async getHashtags() {

    const lastestHour = await db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!lastestHour.length) return [];

    const result = await db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({
        start: lastestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    return result;
  };

};

export default new StatsService();