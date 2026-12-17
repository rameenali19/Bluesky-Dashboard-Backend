import StatsService from "../service/statsService.js";
import { Context } from "hono";

class StatsController {

  async getDashboardStats(c: Context) {

    const result = await StatsService.getDashboardStats();
    return result;

  };

  async getMostLikedPosts(c: Context) {

    const result = await StatsService.getMostLikedPosts();
    return result;

  };

  async getMostRepostedPosts(c: Context) {

    const result = await StatsService.getMostRepostedPosts();
    return result;

  };

  async getActivityPerMinute(c: Context) {

    const result = await StatsService.getActivityPerMinute();
    return result;

  };

  async getKeywords(c: Context) {

    const result = await StatsService.getKeywords();
    return result;

  };

  async getHashtags(c: Context) {

    const result = await StatsService.getHashtags();
    return result;

  };

};

export default new StatsController();