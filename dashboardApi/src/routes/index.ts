import StatsController from "../controller/statsController.js";
import PipelineController from "../controller/pipelineController.js";
import { routesHandler } from "./routesHandler.js";
import { Hono } from "hono";

const router = new Hono();

export const routes = [

  //Getting total likes, reposts and posts from the dashboard
  {
    path: "/stats/dashboard",
    method: "GET",
    controller: StatsController,
    handler: "getDashboardStats"
  },

  //Getting top 10 most liked posts
  {
    path: "/stats/most-liked-posts",
    method: "GET",
    controller: StatsController,
    handler: "getMostLikedPosts"
  },

  //Getting top 10 most reposted posts
  {
    path: "/stats/most-reposted-posts",
    method: "GET",
    controller: StatsController,
    handler: "getMostRepostedPosts"
  },

  //Getting activity per minute
  {
    path: "/stats/activity-per-minute",
    method: "GET",
    controller: StatsController,
    handler: "getActivityPerMinute"
  },

  //Getting trending keywords
  {
    path: "/stats/keywords",
    method: "GET",
    controller: StatsController,
    handler: "getKeywords"
  },

  //Getting trending hashtags
  {
    path: "/stats/hashtags",
    method: "GET",
    controller: StatsController,
    handler: "getHashtags"
  },

  //Getting all document's count from mongodb
  {
    path: "/pipeline/document-count",
    method: "GET",
    controller: PipelineController,
    handler: "getDocumentCount"
  },

  //Getting all unsynced rows count from postgresql
  {
    path: "/pipeline/unsynced-count",
    method: "GET",
    controller: PipelineController,
    handler: "getUnsyncedRows"
  },

  //Getting last sequence value from postgresql
  {
    path: "/pipeline/last-seq",
    method: "GET",
    controller: PipelineController,
    handler: "getLastSeq"
  }

]

routesHandler(router, routes);

export default router;