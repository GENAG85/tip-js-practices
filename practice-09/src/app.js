import express from "express";
import { createStore } from "./store.js";
import { createRouter } from "./routes.js";
import { ApiError, errorHandler } from "./errors.js";

export function createApp({ enableKr3Post = false } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": enableKr3Post ? "GET, HEAD, POST, OPTIONS" : "GET, HEAD, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    if (req.method === "OPTIONS") return res.status(204).end();
    next();
  });
  app.use("/api", createRouter(createStore(), { enableKr3Post }));
  app.use((req, res, next) => next(new ApiError(404, "ROUTE_NOT_FOUND", "Маршрут не найден.")));
  app.use(errorHandler);
  return app;
}
