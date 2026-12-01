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

app.onError((error, c) => {
  console.log(error);
  return c.json({
    error: "Internal service error"
  }, 500)
})

serve({
  fetch: app.fetch,
  port: PORT
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
