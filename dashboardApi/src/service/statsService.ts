import db from "../config/mongodb.js";

class StatsService {

  async getDashboardStats() {

    const result = await db.collection("dashboard_stats").findOne({});
    return result;

  };

  async getMostLikedPosts() {

  };

  async getMostRepostedPosts() {

  };

  async getActivityPerMinute() {

  };

  async getKeywords() {

  };

  async getHashtags() {

  };

};

export default new StatsService();