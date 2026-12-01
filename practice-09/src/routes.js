import express from "express";
import { ApiError } from "./errors.js";
import { parseFilters, parsePositiveId, validateTaskDraft } from "./validation.js";

export function createRouter(store, { enableKr3Post = false } = {}) {
  const router = express.Router();
  router.get("/health", (req, res) => res.json({ data: { status: "ok" } }));
  router.get("/categories", (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });
  router.get("/tasks", (req, res) => {
    const url = new URL(req.originalUrl, "http://localhost");
    const filters = parseFilters(url.searchParams);
    const data = store.listTasks(filters);
    res.status(200).json({ data, meta: { total: data.length, filters } });
  });
  router.get("/tasks/:id", (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) throw new ApiError(400, "INVALID_ID", "Некорректный id задачи.");
    const data = store.getTask(id);
    if (!data) throw new ApiError(404, "TASK_NOT_FOUND", "Задача не найдена.", { id });
    res.status(200).json({ data });
  });

  // Методичка ПР9 требует read-only. POST доступен для дополнительной проверки КР3.
  if (enableKr3Post) {
    router.post("/tasks", express.json({ limit: "32kb" }), (req, res) => {
      const value = validateTaskDraft(req.body, store.listCategories());
      const data = store.createTask(value);
      res.status(201).json({ data });
    });
  }

  function methodNotAllowed(allow) {
    return (req, res) => {
      res.set("Allow", allow);
      throw new ApiError(405, "METHOD_NOT_ALLOWED", "Метод не поддерживается.");
    };
  }
  router.all("/tasks", methodNotAllowed(enableKr3Post ? "GET, HEAD, POST, OPTIONS" : "GET, HEAD, OPTIONS"));
  for (const path of ["/health", "/categories", "/tasks/:id"]) {
    router.all(path, methodNotAllowed("GET, HEAD, OPTIONS"));
  }
  return router;
}
