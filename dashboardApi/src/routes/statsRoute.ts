import { Hono } from "hono";
import StatsController from "../controller/statsController.js";

const statsRoute = new Hono();


//Getting total likes, reposts and posts from the dashboard
statsRoute.get('stats/dashboard', async (c) => {

  const result = await StatsController.getDashboardStats();
  return c.json(result);

});

//Getting top 10 most liked posts
statsRoute.get('stats/most-liked-posts', async (c) => {

  const result = await StatsController.getMostLikedPosts();
  return c.json(result);

});

//Getting top 10 most reposted posts
statsRoute.get('stats/most-reposted-posts', async (c) => {

  const result = await StatsController.getMostRepostedPosts();
  return c.json(result);

});

//Getting activity per minute
statsRoute.get('stats/activity-per-minute', async (c) => {

  const result = await StatsController.getActivityPerMinute();
  return c.json(result);

});

//Getting trending keywords
statsRoute.get('stats/keywords', async (c) => {

  const result = await StatsController.getKeywords();
  return c.json(result);

});

//Getting trending hashtags
statsRoute.get('stats/hashtags', async (c) => {

  const result = await StatsController.getHashtags();
  return c.json(result);

});