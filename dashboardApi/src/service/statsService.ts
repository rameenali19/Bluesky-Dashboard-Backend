import { COLLECTIONS } from "../constants/collections.js";
import type { ActivityPerMinute, TrendingHashtags, Posts, TrendingKeywords, DashboardStats } from "../types/mongodbDocuments.js";
import { CACHE_KEYS } from "../constants/cache.js";
import type { AppContext } from "../types/appContext.js";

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


  async getActivityPerMinute(appContext: AppContext, range: string = "24h") {

    const db = appContext.mongodb.getDatabase();
    const cacheHandler = appContext.cache;

    const ranges: Record<string, number> = {
      "15m": 15,
      "30m": 30,
      "1h": 60,
      "6h": 360,
      "24h": 1440
    };

    const minutes = ranges[range];

    if (!minutes) {
      throw new Error("Invalid time range");
    }

    const cacheKey = `${CACHE_KEYS.ACTIVITY_PER_MINUTE}_${range}`;
    // Create a separate cache key for each range
    const cacheData = await cacheHandler.get<ActivityPerMinute[]>(
      cacheKey
    );

    if (cacheData !== null) return cacheData;

    // Calculate the time range
    const endTime = new Date();
    endTime.setSeconds(0, 0);

    const startTime = new Date(
      endTime.getTime() - (minutes - 1) * 60000
    );

    // Retrieve activity from MongoDB
    const result = await db
      .collection<ActivityPerMinute>(COLLECTIONS.ACTIVITY_PER_MINUTE)
      .find({
        _id: {
          $gte: startTime,
          $lte: endTime
        }
      })
      .sort({ _id: 1 })
      .toArray();

    // Create a map of existing activity
    const activityMap = new Map(
      result.map(item => [item._id.getTime(), item])
    );

    // Fill missing minutes with zero activity
    const activity = [];

    for (let i = 0; i < minutes; i++) {

      const timestamp = new Date(
        startTime.getTime() + i * 60000
      );

      const existing = activityMap.get(timestamp.getTime());

      activity.push({
        timestamp: timestamp.toISOString(),
        posts: existing?.posts ?? 0,
        reposts: existing?.reposts ?? 0,
        likes: existing?.likes ?? 0,
        total_activity: existing?.total_activity ?? 0
      });
    }

    // Save the result in Redis
    await cacheHandler.set(cacheKey, activity);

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