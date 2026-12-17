import { serve } from '@hono/node-server'
import { Context, Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'
import router from './routes/index.js'
import errorHandler from './utils/errorHandler.js'

const app = new Hono()

//Middleware
app.use("*", logger);
app.use("*", cors);

//routes
app.route("/api", router);

//Error Handler
app.onError((error, c: Context) => {

  return errorHandler.handler(error, c);

})

const PORT = Number(process.env.PORT) || 3000;

serve({
  fetch: app.fetch,
  port: PORT
}, (info) => {
  console.log(`Server is running on ${info.port}`)
})
