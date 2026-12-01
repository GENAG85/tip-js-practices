import React from "react";
import TaskItem from "./TaskItem.jsx";

export default function TaskList({ tasks, categories, onToggle, onEdit, onDelete, disabled = false }) {
  return (
    <section className="panel">
      <h2>Список задач</h2>
      <p>Найдено: {tasks.length}</p>
      {tasks.length === 0 ? (
        <p className="empty">Список задач пуст</p>
      ) : (
        <ul className="task-list">
          {tasks.map(task => (
            <TaskItem key={task.id} task={task}
              categoryName={categories.find(category => category.id === task.categoryId)?.name ?? "Без категории"}
              onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} disabled={disabled} />
          ))}
        </ul>
      )}
    </section>
  );
}
