import express from "express";
import cors from "cors";
import "express-async-errors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import medicinesRoutes from "./routes/medicines.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import prescriptionsRoutes from "./routes/prescriptions.routes.js";
import kitRoutes from "./routes/kit.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { getDbLastError, isDbConnected } from "./db.js";

dotenv.config();

const app = express();

app.use(express.json({ limit: "2mb" }));

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  })
);

app.get("/health", (_req, res) => {
  res.json({ ok: true, mongo: isDbConnected(), mongoError: getDbLastError() });
});

// While developing/demos, avoid hard 502s: return 503 with a clear message if MongoDB is down.
app.use("/api", (req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      ok: false,
      error: "MongoDB not connected. Update Atlas IP whitelist and restart backend.",
    });
  }
  return next();
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/medicines", medicinesRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/prescriptions", prescriptionsRoutes);
app.use("/api/kit", kitRoutes);

app.use(errorHandler);

export default app;

