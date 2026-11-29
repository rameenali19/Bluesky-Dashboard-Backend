import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import logger from './middleware/logger.js'
import cors from './middleware/cors.js'

const app = new Hono()

app.use("*", logger);
app.use("*",cors);

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
