import { ApiError } from "./errors.js";

const priorities = new Set(["low", "medium", "high"]);
const names = new Set(["completed", "priority", "categoryId", "q"]);

export function parsePositiveId(raw) {
  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

function invalidQuery(message) {
  throw new ApiError(400, "INVALID_QUERY", message);
}

export function parseFilters(params) {
  const result = { completed: null, priority: null, categoryId: null, q: "" };
  for (const name of params.keys()) {
    if (!names.has(name)) invalidQuery(`Неизвестный параметр: ${name}.`);
    if (params.getAll(name).length > 1) invalidQuery(`Параметр ${name} повторяется.`);
  }
  if (params.has("completed")) {
    const raw = params.get("completed");
    if (raw !== "true" && raw !== "false") invalidQuery("completed должен быть true или false.");
    result.completed = raw === "true";
  }
  if (params.has("priority")) {
    const raw = params.get("priority");
    if (!priorities.has(raw)) invalidQuery("Недопустимый приоритет.");
    result.priority = raw;
  }
  if (params.has("categoryId")) {
    const id = parsePositiveId(params.get("categoryId"));
    if (id === null) invalidQuery("Некорректный categoryId.");
    result.categoryId = id;
  }
  if (params.has("q")) {
    result.q = params.get("q").trim();
    if (result.q.length > 100) invalidQuery("Слишком длинная строка поиска.");
  }
  return result;
}

// Дополнение для задания 4 КР3, используется только в режиме --kr3.
export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft?.title === "string" ? draft.title.trim() : "";
  if (!title || title.length > 100) errors.title = "Введите название длиной от 1 до 100 символов.";
  if (!priorities.has(draft?.priority)) errors.priority = "Выберите допустимый приоритет.";
  if (!Number.isSafeInteger(draft?.categoryId) || !categories.some(item => item.id === draft.categoryId)) {
    errors.categoryId = "Укажите существующую категорию.";
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, "INVALID_BODY", "Ошибка проверки задачи.", errors);
  }
  return { title, priority: draft.priority, categoryId: draft.categoryId };
}
