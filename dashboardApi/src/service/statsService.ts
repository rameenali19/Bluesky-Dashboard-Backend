import db from "../config/mongodb.js";

class StatsService {

  async getDashboardStats() {

    const result = await db.collection("dashboard_stats").findOne({});
    return result;

  };

  async getMostLikedPosts() {

    const result = await db.collection("posts")
      .find({})
      .sort({ like_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getMostRepostedPosts() {

    const result = await db.collection("posts")
      .find({})
      .sort({ repost_count: -1 })
      .limit(10)
      .toArray()

    return result;
  };

  async getActivityPerMinute() {

    const result = await db.collection("activity_per_minute")
      .find({})
      .sort({ _id: -1 })
      .limit(60)
      .toArray();

    return result.reverse();
  };

  async getKeywords() {

    const lastestHour = await db.collection("trending_keywords")
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!lastestHour.length) return [];

    const result = await db.collection("trending_keywords")
      .find({
        start: lastestHour[0].start
      })
      .sort({ post_count: -1 })
      .limit(10)
      .toArray();

    return result;
  };

  async getHashtags() {

    const lastestHour = await db.collection("trending_hashtags")
      .find({})
      .sort({ start: -1 })
      .limit(1)
      .toArray();

    if (!lastestHour.length) return [];

    const result = await db.collection("trending_hashtags")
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