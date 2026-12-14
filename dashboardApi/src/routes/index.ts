import StatsController from "../controller/statsController.js";
import PipelineController from "../controller/pipelineController.js";
import { routesHandler } from "./routesHandler.js";
import type { RouteConfig } from "../types/route.js";
import { Hono } from "hono";

const router = new Hono();

export const routes: RouteConfig[] = [

  //Getting total likes, reposts and posts from the dashboard
  {
    path: "/stats/dashboard",
    method: "GET",
    handler: (c) => StatsController.getDashboardStats()
  },

  //Getting top 10 most liked posts
  {
    path: "/stats/most-liked-posts",
    method: "GET",
    handler: (c) => StatsController.getMostLikedPosts()
  },

  //Getting top 10 most reposted posts
  {
    path: "/stats/most-reposted-posts",
    method: "GET",
    handler: (c) => StatsController.getMostRepostedPosts()
  },

  //Getting activity per minute
  {
    path: "/stats/activity-per-minute",
    method: "GET",
    handler: (c) => StatsController.getActivityPerMinute()
  },

  //Getting trending keywords
  {
    path: "/stats/keywords",
    method: "GET",
    handler: (c) => StatsController.getKeywords()
  },

  //Getting trending hashtags
  {
    path: "/stats/hashtags",
    method: "GET",
    handler: (c) => StatsController.getHashtags()
  },

  //Getting all document's count from mongodb
  {
    path: "/pipeline/document-count",
    method: "GET",
    handler: (c) => PipelineController.getDocumentCount()
  },

  //Getting all unsynced rows count from postgresql
  {
    path: "/pipeline/unsynced-count",
    method: "GET",
    handler: (c) => PipelineController.getUnsyncedRows()
  },

  //Getting last sequence value from postgresql
  {
    path: "/pipeline/last-seq",
    method: "GET",
    handler: (c) => PipelineController.getLastSeq()
  }

]

routesHandler(router, routes);

export default router;