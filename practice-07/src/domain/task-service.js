export { validateTaskDraft } from "../form-validation.js";

export function selectTasks(tasks, filters = {}) {
  const q = (filters.q ?? "").trim().toLocaleLowerCase("ru-RU");
  return tasks.filter(task => {
    if (filters.completed === "true" && !task.completed) return false;
    if (filters.completed === "false" && task.completed) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.categoryId && task.categoryId !== Number(filters.categoryId)) return false;
    return task.title.toLocaleLowerCase("ru-RU").includes(q);
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id <= 0 || tasks.some(task => task.id === id)) {
    throw new Error("Некорректный или занятый id задачи.");
  }
  return [...tasks, { id, title: value.title, priority: value.priority,
    categoryId: value.categoryId, completed: false }];
}

export function updateTask(tasks, id, value) {
  return tasks.map(task => task.id === id ? {
    ...task, title: value.title, priority: value.priority, categoryId: value.categoryId,
  } : task);
}

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}
