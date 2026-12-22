import { COLLECTIONS } from "../constants/collections.js";
import type { ActivityPerMinute, TrendingHashtags, Posts, TrendingKeywords, DashboardStats } from "../types/mongodbDocuments.js";
import { CACHE_KEYS } from "../constants/cache.js";
import type { AppContext } from "../context/appContext.js";

export default class StatsService {

  async getDashboardStats(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<DashboardStats>(CACHE_KEYS.DASHBOARD_STATS);
    if (cacheData !== null) return cacheData;

    const result = await db.collection<DashboardStats>(COLLECTIONS.DASHBOARD_STATS).findOne({});

    if (result !== null) {
      await cacheHandler.set(CACHE_KEYS.DASHBOARD_STATS, result);
    }

    return result;
  };

  async getMostLikedPosts(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<Posts[]>(CACHE_KEYS.MOST_LIKED_POSTS);
    if (cacheData !== null) return cacheData;

    const result = await db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ like_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.MOST_LIKED_POSTS, result);

    return result;
  };

  async getMostRepostedPosts(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<Posts[]>(CACHE_KEYS.MOST_REPOSTED_POSTS);
    if (cacheData !== null) return cacheData;

    const result = await db.collection<Posts>(COLLECTIONS.POSTS)
      .find({})
      .sort({ repost_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.MOST_REPOSTED_POSTS, result);

    return result;
  };

  async getActivityPerMinute(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<ActivityPerMinute[]>(CACHE_KEYS.ACTIVITY_PER_MINUTE);
    if (cacheData !== null) return cacheData;

    const result = await db.collection<ActivityPerMinute>(COLLECTIONS.ACTIVITY_PER_MINUTE)
      .find({})
      .sort({ _id: -1 })
      .limit(60)
      .toArray();
    const activity = result.reverse();

    await cacheHandler.set(CACHE_KEYS.ACTIVITY_PER_MINUTE, activity);

    return activity;
  };

  async getKeywords(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<TrendingKeywords[]>(CACHE_KEYS.TRENDING_KEYWORDS);
    if (cacheData !== null) return cacheData;

    const latestHour = await db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) {
      await cacheHandler.set(CACHE_KEYS.TRENDING_KEYWORDS, []);
      return []
    };

    const result = await db.collection<TrendingKeywords>(COLLECTIONS.TRENDING_KEYWORDS)
      .find({ start: latestHour[0].start })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.TRENDING_KEYWORDS, result);

    return result;
  };

  async getHashtags(appContext: AppContext) {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const cacheData = await cacheHandler.get<TrendingHashtags[]>(CACHE_KEYS.TRENDING_HASHTAGS);
    if (cacheData !== null) return cacheData;

    const latestHour = await db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!latestHour.length) {
      await cacheHandler.set(CACHE_KEYS.TRENDING_HASHTAGS, []);
      return []
    };

    const result = await db.collection<TrendingHashtags>(COLLECTIONS.TRENDING_HASHTAGS)
      .find({ start: latestHour[0].start })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    await cacheHandler.set(CACHE_KEYS.TRENDING_HASHTAGS, result);

    return result;
  };
};