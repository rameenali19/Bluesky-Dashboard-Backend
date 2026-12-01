import { Hono } from "hono";
import StatsController from "../controller/statsController.js";

const statsRoute = new Hono();


//Getting total likes, reposts and posts from the dashboard
statsRoute.get('/dashboard', async (c) => {

  const result = await StatsController.getDashboardStats();
  return c.json(result);

});

//Getting top 10 most liked posts
statsRoute.get('/most-liked-posts', async (c) => {

  const result = await StatsController.getMostLikedPosts();
  return c.json(result);

});

//Getting top 10 most reposted posts
statsRoute.get('/most-reposted-posts', async (c) => {

  const result = await StatsController.getMostRepostedPosts();
  return c.json(result);

});

//Getting activity per minute
statsRoute.get('/activity-per-minute', async (c) => {

  const result = await StatsController.getActivityPerMinute();
  return c.json(result);

});

//Getting trending keywords
statsRoute.get('/keywords', async (c) => {

  const result = await StatsController.getKeywords();
  return c.json(result);

});

//Getting trending hashtags
statsRoute.get('/hashtags', async (c) => {

  const result = await StatsController.getHashtags();
  return c.json(result);

});

export default statsRoute;