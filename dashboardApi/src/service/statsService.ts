
import { COLLECTIONS } from "../constants/collections.js";
import type {
  ActivityPerMinute,
  TrendingHashtags,
  Posts,
  TrendingKeywords,
  DashboardStats
} from "../types/mongodbDocuments.js";
import mongodbConnection from "../config/mongodb.js";
import cacheHandler from "../utils/cacheHandler.js";
import { CACHE_KEYS } from "../constants/cache.js";

class StatsService {

  private db = mongodbConnection.getDatabase();

  async getDashboardStats() {
    const cachedData = await cacheHandler.get<DashboardStats>(
      CACHE_KEYS.DASHBOARD_STATS
    );

    if (cachedData !== null) return cachedData;

    const result = await this.db.collection<DashboardStats>(
      COLLECTIONS.DASHBOARD_STATS
    ).findOne({});

    if (result !== null) {
      await cacheHandler.set(CACHE_KEYS.DASHBOARD_STATS, result);
    }

    return result;
  };

  async getMostLikedPosts() {
    const cachedData = await cacheHandler.get<Posts[]>(
      CACHE_KEYS.MOST_LIKED_POSTS
    );

    if (cachedData !== null) return cachedData;

    const result = await this.db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ like_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.MOST_LIKED_POSTS, result);

    return result;
  };

  async getMostRepostedPosts() {
    const cachedData = await cacheHandler.get<Posts[]>(
      CACHE_KEYS.MOST_REPOSTED_POSTS
    );

    if (cachedData !== null) return cachedData;

    const result = await this.db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ repost_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.MOST_REPOSTED_POSTS, result);

    return result;
  };

  async getActivityPerMinute() {
    const cachedData = await cacheHandler.get<ActivityPerMinute[]>(
      CACHE_KEYS.ACTIVITY_PER_MINUTE
    );

    if (cachedData !== null) return cachedData;

    const result = await this.db.collection<ActivityPerMinute>(
      COLLECTIONS.ACTIVITY_PER_MINUTE
    )
      .find({})
      .sort({ _id: -1 })
      .limit(60)
      .toArray();

    const activity = result.reverse();

    await cacheHandler.set(CACHE_KEYS.ACTIVITY_PER_MINUTE, activity);

    return activity;
  };

  async getKeywords() {
    const cachedData = await cacheHandler.get<TrendingKeywords[]>(
      CACHE_KEYS.KEYWORDS
    );

    if (cachedData !== null) return cachedData;

    const latestHour = await this.db.collection<TrendingKeywords>(
      COLLECTIONS.TRENDING_KEYWORDS
    )
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) {
      await cacheHandler.set(CACHE_KEYS.KEYWORDS, []);
      return [];
    }

    const result = await this.db.collection<TrendingKeywords>(
      COLLECTIONS.TRENDING_KEYWORDS
    )
      .find({
        start: latestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.KEYWORDS, result);

    return result;
  };

  async getHashtags() {
    const cachedData = await cacheHandler.get<TrendingHashtags[]>(
      CACHE_KEYS.HASHTAGS
    );

    if (cachedData !== null) return cachedData;

    const latestHour = await this.db.collection<TrendingHashtags>(
      COLLECTIONS.TRENDING_HASHTAGS
    )
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) {
      await cacheHandler.set(CACHE_KEYS.HASHTAGS, []);
      return [];
    }
    const result = await this.db.collection<TrendingHashtags>(
      COLLECTIONS.TRENDING_HASHTAGS
    )
      .find({
        start: latestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.HASHTAGS, result);

    return result;
  };

};

export default new StatsService();
