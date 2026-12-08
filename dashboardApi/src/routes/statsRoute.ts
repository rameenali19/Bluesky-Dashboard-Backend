import StatsController from "../controller/statsController.js";

export const statsRoute = [

  //Getting total likes, reposts and posts from the dashboard
  {
    path: "/dashboard",
    method: "get",
    controller: StatsController,
    handler: "getDashboardStats"
  },

  //Getting top 10 most liked posts
  {
    path: "/most-liked-posts",
    method: "get",
    controller: StatsController,
    handler: "getMostLikedPosts"
  },

  //Getting top 10 most reposted posts
  {
    path: "/most-reposted-posts",
    method: "get",
    controller: StatsController,
    handler: "getMostRepostedPosts"
  },

  //Getting activity per minute
  {
    path: "/activity-per-minute",
    method: "get",
    controller: StatsController,
    handler: "getActivityPerMinute"
  },

  //Getting trending keywords
  {
    path: "/keywords",
    method: "get",
    controller: StatsController,
    handler: "getKeywords"
  },

  //Getting trending hashtags
  {
    path: "/hashtags",
    method: "get",
    controller: StatsController,
    handler: "getHashtags"
  },

]