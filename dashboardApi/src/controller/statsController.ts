import type { Context } from "hono";
import StatsService from "../service/statsService.js";
import type { AppContext } from "../types/appContext.js";

const statsService = new StatsService();

export default class StatsController {

  async getDashboardStats(c: Context, appContext: AppContext) {

    const result = await statsService.getDashboardStats(appContext);
    return result;

  };

  async getMostLikedPosts(c: Context, appContext: AppContext) {

    const result = await statsService.getMostLikedPosts(appContext);
    return result;

  };

  async getMostRepostedPosts(c: Context, appContext: AppContext) {

    const result = await statsService.getMostRepostedPosts(appContext);
    return result;

  };

  async getActivityPerMinute(c: Context, appContext: AppContext) {

    const { range = "24h" } = c.req.query();

    const result = await statsService.getActivityPerMinute(appContext, range);
    return result;

  };

  async getKeywords(c: Context, appContext: AppContext) {

    const result = await statsService.getKeywords(appContext);
    return result;

  };

  async getHashtags(c: Context, appContext: AppContext) {

    const result = await statsService.getHashtags(appContext);
    return result;

  };

};