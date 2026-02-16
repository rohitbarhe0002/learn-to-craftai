import express from "express";
import { initDatabase } from "./db/database.js";
import chatRoutes from "./routes/chat.routes.js";
import reportRoutes from "./routes/report.routes.js";
import { config } from "./utils/config.js";
import { logInfo, logError } from "./utils/logger.js";
import { globalErrorHandler, notFoundHandler } from "./utils/errorHandler.js";

const app = express();

app.use(express.json({ limit: '1mb' }));

const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173', 'http://localhost:3000'];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin) || process.env.NODE_ENV !== 'production') {
    res.header("Access-Control-Allow-Origin", origin || "*");
  }
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use("/chat", chatRoutes);
app.use("/report", reportRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static("../frontend/dist"));
}

app.use(notFoundHandler);
app.use(globalErrorHandler);

async function start() {
  try {
    await initDatabase();
    logInfo("Database initialized");
    
    app.listen(config.port, () => {
      logInfo("Server started", {
        port: config.port,
        env: process.env.NODE_ENV || 'development',
      });
    });
  } catch (error) {
    logError("Failed to start server", error);
    process.exit(1);
  }
}

start();
