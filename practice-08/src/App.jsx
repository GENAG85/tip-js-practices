import React, { useEffect, useState } from "react";
import { api } from "./config.js";
import { createInitialFilters } from "./variant.js";
import { useTaskData } from "./hooks/useTaskData.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

export default function App() {
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingTask, setEditingTask] = useState(null);
  const [notice, setNotice] = useState("");
  const data = useTaskData({ api, filters });
  const { tasks, isLoading, status, error, mutationError, pending, snapshot } = data;
  const { categories, meta } = snapshot;

  // Лог для задания 2 КР3: сначала загрузка, затем полученные данные.
  useEffect(() => {
    console.log(isLoading, tasks.length);
  }, [isLoading, tasks.length]);

  async function save(value) {
    const success = await data.saveTask(editingTask?.id ?? null, value);
    if (success) {
      setEditingTask(null);
      setNotice("Задача сохранена.");
    }
    return success;
  }

  async function toggle(id) {
    const task = tasks.find(item => item.id === id);
    if (task && await data.toggleTask(task)) setNotice("Статус изменён.");
  }

  async function remove(id) {
    if (!window.confirm("Удалить задачу?")) return;
    if (await data.deleteTask(id)) {
      if (editingTask?.id === id) setEditingTask(null);
      setNotice("Задача удалена.");
    }
  }

  async function reset() {
    if (!window.confirm("Восстановить исходные данные?")) return;
    if (await data.resetData()) {
      setEditingTask(null);
      setNotice("Исходные данные восстановлены.");
    }
  }

  const disabled = status !== "ready" || pending;
  return <main>
    <h1>Управление задачами</h1><p>Практика 8 · React и HTTP API · Вариант 8</p>
    <section className="panel">
      <button type="button" onClick={data.refresh} disabled={pending}>Обновить</button>
      <button type="button" onClick={reset} disabled={disabled}>Сбросить данные</button>
      <p>Найдено на сервере: {meta.total}</p>
      {isLoading && <p role="status">Загрузка...</p>}
      {error && <p className="error" role="alert">Ошибка загрузки: {error.message}</p>}
      {mutationError && <p className="error" role="alert">Ошибка изменения: {mutationError.message}</p>}
      {notice && <p className="success" role="status">{notice}</p>}
    </section>
    <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
    <TaskForm key={editingTask?.id ?? "new"} categories={categories} initialTask={editingTask}
      onSave={save} onCancel={() => setEditingTask(null)} disabled={disabled} pending={pending} />
    <TaskList tasks={tasks} categories={categories} disabled={disabled}
      onToggle={toggle} onEdit={id => setEditingTask(tasks.find(task => task.id === id) ?? null)}
      onDelete={remove} />
  </main>;
}
