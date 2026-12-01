import StatsService from "../service/statsService.js";

class StatsController {

  async getDashboardStats() {

    const result = await StatsService.getDashboardStats();
    return result;

  };

  async getMostLikedPosts() {

    const result = await StatsService.getMostLikedPosts();
    return result;

  };

  async getMostRepostedPosts() {

    const result = await StatsService.getMostRepostedPosts();
    return result;

  };

  async getActivityPerMinute() {

    const result = await StatsService.getActivityPerMinute();
    return result;

  };

  async getKeywords() {

    const result = await StatsService.getKeywords();
    return result;

  };

  async getHashtags() {

    const result = await StatsService.getHashtags();
    return result;

  };

};

export default new StatsController();