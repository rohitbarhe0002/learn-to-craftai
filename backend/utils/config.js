import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "..", ".env") });

export const config = {
  port: parseInt(process.env.PORT, 10) || 3001,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-pro",
  dbPath: process.env.DB_PATH || "./data/healthchat.db",
  nodeEnv: process.env.NODE_ENV || "development",
};

