import { cors } from "hono/cors";
import { CORS_ORIGIN } from "../config/evn.js";

export default cors({
  origin: CORS_ORIGIN
})