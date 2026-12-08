import StatsController from "../controller/statsController.js";
import PipelineController from "../controller/pipelineController.js";

export const statsRoute = [

  //Getting total likes, reposts and posts from the dashboard
  {
    path: "/dashboard",
    method: "GET",
    controller: StatsController,
    handler: "getDashboardStats"
  },

  //Getting top 10 most liked posts
  {
    path: "/most-liked-posts",
    method: "GET",
    controller: StatsController,
    handler: "getMostLikedPosts"
  },

  //Getting top 10 most reposted posts
  {
    path: "/most-reposted-posts",
    method: "GET",
    controller: StatsController,
    handler: "getMostRepostedPosts"
  },

  //Getting activity per minute
  {
    path: "/activity-per-minute",
    method: "GET",
    controller: StatsController,
    handler: "getActivityPerMinute"
  },

  //Getting trending keywords
  {
    path: "/keywords",
    method: "GET",
    controller: StatsController,
    handler: "getKeywords"
  },

  //Getting trending hashtags
  {
    path: "/hashtags",
    method: "GET",
    controller: StatsController,
    handler: "getHashtags"
  },

]

export const pipelineRoute = [

  //Getting all document's count from mongodb
  {
    path: "/document-count",
    method: "GET",
    controller: PipelineController,
    handler: "getDocumentCount"
  },

  //Getting all unsynced rows count from postgresql
  {
    path: "/unsynced-count",
    method: "GET",
    controller: PipelineController,
    handler: "getUnsyncedRows"
  },

  //Getting last sequence value from postgresql
  {
    path: "/last-seq",
    method: "GET",
    controller: PipelineController,
    handler: "getLastSeq"
  }

]