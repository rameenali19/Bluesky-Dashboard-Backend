import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'
import { PORT } from './config/evn.js'
import statsRoute from './routes/statsRoute.js'
import pipelineRoute from './routes/pipelineRoute.js'

const app = new Hono()

//Middleware
app.use("*", logger);
app.use("*", cors);

app.route("/stats", statsRoute);
app.route("/pipeline", pipelineRoute);

serve({
  fetch: app.fetch,
  port: PORT
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})







// import { Hono } from "hono";
// import { serve } from "@hono/node-server";
// import { Queue } from "bullmq";
// import cors from "./middleware/cors.js";

// import db from "./config/mongodb.js";
// import postgres from "./config/postgresql.js";
// import redis from "./config/redis.js";

// const app = new Hono();

// // Middleware
// app.use("*", cors);

// // BullMQ queues
// const postsQueue = new Queue("postsQueue", { connection: redis });
// const likesQueue = new Queue("likesQueue", { connection: redis });
// const repostsQueue = new Queue("repostsQueue", { connection: redis });

// app.get("/api/dashboard", async (c) => {
//   console.log("Dashboard API route called");

//   try {
//     // 1. Dashboard statistics
//     const stats = await db.collection("dashboard_stats").findOne({});

//     // 2. Activity per minute
//     const activity = await db.collection("activity_per_minute")
//       .find({})
//       .sort({ timestamp: -1 })
//       .limit(60)
//       .toArray();

//     // 3. Trending keywords
//     const keywords = await db.collection("trending_keywords")
//       .find({})
//       .toArray();

//     // 4. Trending hashtags
//     const hashtags = await db.collection("trending_hashtags")
//       .find({})
//       .toArray();

//     // 5. Top posts
//     const topPosts = await db.collection("posts")
//       .find({})
//       .sort({ engagement_count: -1 })
//       .limit(10)
//       .toArray();

//     // 6. Most liked post
//     const mostLikedPost = await db.collection("posts")
//       .find({})
//       .sort({ like_count: -1 })
//       .limit(1)
//       .toArray();

//     // 7. Most reposted post
//     const mostRepostedPost = await db.collection("posts")
//       .find({})
//       .sort({ repost_count: -1 })
//       .limit(1)
//       .toArray();

//     // 8. Unsynced PostgreSQL posts
//     const unsynced = await postgres.query(`
//       SELECT COUNT(*) AS total
//       FROM posts
//       WHERE mongodb_synced_at IS NULL
//     `);

//     const unsyncedRows = Number(unsynced.rows[0].total);

//     // 9. Last Jetstream sequence
//     const sequence = await postgres.query(`
//       SELECT last_cursor
//       FROM sync_state
//       WHERE id = 1
//     `);

//     // 10. MongoDB collection counts
//     const collectionNames = [
//       "dashboard_stats",
//       "trending_keywords",
//       "trending_hashtags",
//       "posts",
//       "activity_per_minute"
//     ];

//     const collectionCounts = await Promise.all(
//       collectionNames.map(async (name) => ({
//         collection: name,
//         count: await db.collection(name).countDocuments()
//       }))
//     );

//     // 11. BullMQ queue status
//     const queues = await Promise.all(
//       [
//         { name: "postsQueue", queue: postsQueue },
//         { name: "likesQueue", queue: likesQueue },
//         { name: "repostsQueue", queue: repostsQueue }
//       ].map(async ({ name, queue }) => {
//         const counts = await queue.getJobCounts(
//           "active",
//           "waiting",
//           "failed",
//           "delayed"
//         );

//         return {
//           name,
//           ...counts,
//           paused: await queue.isPaused()
//         };
//       })
//     );

//     return c.json({
//       stats,
//       activity,
//       keywords,
//       hashtags,
//       topPosts,
//       mostLikedPost: mostLikedPost[0] ?? null,
//       mostRepostedPost: mostRepostedPost[0] ?? null,
//       unsyncedRows,
//       lastSequence: sequence.rows[0]?.last_cursor ?? null,
//       collectionCounts,
//       queues
//     });

//   } catch (error) {
//     console.error("Dashboard API error:", error);

//     return c.json({
//       error: error instanceof Error ? error.message : String(error)
//     }, 500);
//   }
// });

// serve({
//   fetch: app.fetch,
//   port: 3000
// }, (info) => {
//   console.log(`Server is running on http://localhost:${info.port}`);
// });
