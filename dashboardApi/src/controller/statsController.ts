import StatsService from "../service/statsService.js";

class StatsController {

  async getDashboardStats() {

    const result = StatsService.getDashboardStats();
    return result;

  };

  async getMostLikedPosts() {

    const result = StatsService.getMostLikedPosts();
    return result;

  };

  async getMostRepostedPosts() {

    const result = StatsService.getMostRepostedPosts();
    return result;

  };

  async getActivityPerMinute() {

    const result = StatsService.getActivityPerMinute();
    return result;

  };

  async getKeywords() {

    const result = StatsService.getKeywords();
    return result;

  };

  async getHashtags() {

    const result = StatsService.getHashtags();
    return result;

  };

};

export default new StatsController();