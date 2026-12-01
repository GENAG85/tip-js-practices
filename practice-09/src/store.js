import { tasks as initialTasks, categories as initialCategories } from "./data.js";
import { findTask, selectTasks } from "./task-service.js";

export function createStore() {
  const tasks = initialTasks.map(task => ({ ...task }));
  const categories = initialCategories.map(category => ({ ...category }));
  let nextId = Math.max(...tasks.map(task => task.id)) + 1;
  return {
    listCategories: () => categories.map(category => ({ ...category })),
    listTasks: filters => selectTasks(tasks, filters).map(task => ({ ...task })),
    getTask(id) {
      const task = findTask(tasks, id);
      return task ? { ...task } : null;
    },
    createTask(value) {
      const task = { id: nextId++, ...value, completed: false };
      tasks.push(task);
      return { ...task };
    },
  };
}
