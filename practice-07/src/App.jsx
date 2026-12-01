import React, { useRef, useState } from "react";
import { tasks as initialTasks, categories } from "./data.js";
import { createInitialFilters } from "./variant.js";
import { addTask, updateTask, removeTask, toggleTask, selectTasks, getTaskStats } from "./domain/task-service.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskList from "./components/TaskList.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskStats from "./components/TaskStats.jsx";

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const nextId = useRef(Math.max(...initialTasks.map(task => task.id)) + 1);
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId) ?? null;

  function save(value) {
    if (editingId === null) {
      const id = nextId.current++;
      setTasks(previous => addTask(previous, value, id));
    } else {
      if (!editingTask) return false;
      setTasks(previous => updateTask(previous, editingId, value));
      setEditingId(null);
    }
    return true;
  }

  function remove(id) {
    if (!window.confirm("Удалить задачу?")) return;
    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
  }

  return <main>
    <h1>Управление задачами</h1><p>Практика 7 · React · Вариант 8</p>
    <TaskStats stats={stats} />
    <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
    <TaskForm key={editingId ?? "new"} categories={categories} initialTask={editingTask}
      onSave={save} onCancel={() => setEditingId(null)} />
    <TaskList tasks={visibleTasks} categories={categories}
      onToggle={id => setTasks(previous => toggleTask(previous, id))}
      onEdit={setEditingId} onDelete={remove} />
  </main>;
}
