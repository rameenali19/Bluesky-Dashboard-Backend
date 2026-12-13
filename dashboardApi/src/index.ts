import { serve } from '@hono/node-server'
import { Context, Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'
import { statsRoute } from './routes/routesConfig.js'
import { routesHandler } from './routes/routesHandler.js'
import { pipelineRoute } from './routes/routesConfig.js'

const app = new Hono()

//Middleware
app.use("*", logger);
app.use("*", cors);

//routes
routesHandler(app, "/stats", statsRoute);
routesHandler(app, "/pipeline", pipelineRoute);

app.onError((error, c: Context) => {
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
