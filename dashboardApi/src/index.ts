import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'
import { statsRoute } from './routes/routesConfig.js'
import { setupRoutes } from './routes/routeHandler.js'
import { pipelineRoute } from './routes/routesConfig.js'

const app = new Hono()

//Middleware
app.use("*", logger);
app.use("*", cors);

// app.route("/stats", statsRoute);
// app.route("/pipeline", pipelineRoute);

setupRoutes('/stats', statsRoute);
setupRoutes('/pipeline', pipelineRoute);

app.onError((error, c) => {
  console.log(error);
  return c.json({
    error: "Internal service error"
  }, 500)
})

const PORT = Number(process.env.PORT) || 3000;

serve({
  fetch: app.fetch,
  port: PORT
}, (info) => {
  console.log(`Server is running on ${info.port}`)
})
