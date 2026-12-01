import { Hono } from "hono";

const statsRoute = new Hono();


//Getting total likes, reposts and posts from the dashboard
statsRoute.get('stats/dashboard', async (c) => {


});

//Getting top 10 most liked posts
statsRoute.get('stats/most-liked-posts', async (c) => {

});

//Getting top 10 most reposted posts
statsRoute.get('stats/most-reposted-posts', async (c) => {

});

//Getting activity per minute
statsRoute.get('stats/activity-per-minute', async (c) => {

});

//Getting trending keywords
statsRoute.get('stats/keywords', async (c) => {

});

//Getting trending hashtags
statsRoute.get('stats/hashtags', async (c) => {

});