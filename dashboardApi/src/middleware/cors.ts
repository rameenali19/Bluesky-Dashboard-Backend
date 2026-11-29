import { cors } from "hono/cors";

export default cors({
  origin: 'http://localhost:5173'
})