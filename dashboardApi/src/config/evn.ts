import dotenv from "dotenv"

dotenv.config();

export const CORS_ORIGIN = process.env.FRONTEND_URL || 'http://localhost:5173';
export const PORT = Number(process.env.PORT) || 3000;