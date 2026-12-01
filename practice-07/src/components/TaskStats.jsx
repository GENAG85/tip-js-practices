import React from "react";

export default function TaskStats({ stats }) {
  return <section className="panel stats" aria-label="Статистика">
    <span>Всего: <b>{stats.total}</b></span>
    <span>Выполнено: <b>{stats.completed}</b></span>
    <span>В работе: <b>{stats.active}</b></span>
  </section>;
}
