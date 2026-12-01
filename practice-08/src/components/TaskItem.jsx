import React from "react";

const priorities = { low: "Низкий", medium: "Средний", high: "Высокий" };

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete, disabled }) {
  return (
    <li className="task">
      <div>
        <strong className={task.completed ? "done" : ""}>{task.title}</strong>
        <p>#{task.id} · {categoryName} · {priorities[task.priority]} · {task.completed ? "Завершена" : "В работе"}</p>
      </div>
      <div className="actions">
        <button type="button" disabled={disabled} onClick={() => onToggle(task.id)}>
          {task.completed ? "Вернуть в работу" : "Завершить"}
        </button>
        <button type="button" disabled={disabled} onClick={() => onEdit(task.id)}>Редактировать</button>
        <button type="button" disabled={disabled} onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}
