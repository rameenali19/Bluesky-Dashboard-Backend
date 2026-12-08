import { cors } from "hono/cors";

const CORS_ORIGIN = process.env.FRONTEND_URL || 'http://localhost:5173';

export default cors({
  origin: CORS_ORIGIN
})