import React from "react";
import { emptyFilters } from "../variant.js";

export default function TaskFilters({ filters, categories, onChange }) {
  function change(name, value) {
    onChange({ ...filters, [name]: value });
  }

  const statuses = [
    ["", "Все"], ["false", "В работе"], ["true", "Завершенные"],
  ];

  return (
    <section className="panel filters">
      <h2>Фильтры</h2>
      <div className="tabs" aria-label="Статус">
        {statuses.map(([value, label]) => (
          <button key={value} type="button"
            className={filters.completed === value ? "active" : ""}
            aria-pressed={filters.completed === value}
            onClick={() => change("completed", value)}>{label}</button>
        ))}
      </div>
      <div className="fields">
        <label>Поиск<input value={filters.q} maxLength={100}
          onChange={event => change("q", event.target.value)} /></label>
        <label>Приоритет<select value={filters.priority}
          onChange={event => change("priority", event.target.value)}>
          <option value="">Все</option><option value="low">Низкий</option>
          <option value="medium">Средний</option><option value="high">Высокий</option>
        </select></label>
        <label>Категория<select value={filters.categoryId}
          onChange={event => change("categoryId", event.target.value)}>
          <option value="">Все</option>
          {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select></label>
      </div>
      <button type="button" onClick={() => onChange(emptyFilters())}>Сбросить фильтры</button>
    </section>
  );
}
