import React, { useState } from "react";
import { validateTaskDraft } from "../form-validation.js";

function blankDraft(categories) {
  return { title: "", priority: "medium", categoryId: String(categories[0]?.id ?? "") };
}

export default function TaskForm({ categories, initialTask, onSave, onCancel, disabled = false, pending = false }) {
  const [draft, setDraft] = useState(() => initialTask ? {
    title: initialTask.title,
    priority: initialTask.priority,
    categoryId: String(initialTask.categoryId),
  } : blankDraft(categories));
  const [errors, setErrors] = useState({});

  function change(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: undefined }));
  }

  function submit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid || disabled || pending) return;

    const success = onSave(result.value);
    if (success && !initialTask) setDraft(blankDraft(categories));
    if (!success) setErrors(previous => ({ ...previous, form: "Не удалось сохранить задачу." }));
  }

  return (
    <section className="panel">
      <h2>{initialTask ? "Редактирование задачи" : "Новая задача"}</h2>
      <form onSubmit={submit} noValidate>
        <div className="fields">
          <label htmlFor="title">Название
            <input id="title" name="title" value={draft.title} onChange={change} disabled={pending} />
            {errors.title && <span className="error">{errors.title}</span>}
          </label>
          <label htmlFor="priority">Приоритет
            <select id="priority" name="priority" value={draft.priority} onChange={change} disabled={pending}>
              <option value="low">Низкий</option><option value="medium">Средний</option><option value="high">Высокий</option>
            </select>
            {errors.priority && <span className="error">{errors.priority}</span>}
          </label>
          <label htmlFor="categoryId">Категория
            <select id="categoryId" name="categoryId" value={draft.categoryId} onChange={change} disabled={pending}>
              <option value="">Выберите категорию</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            {errors.categoryId && <span className="error">{errors.categoryId}</span>}
          </label>
        </div>
        {errors.form && <p className="error">{errors.form}</p>}
        <button type="submit" className="primary" disabled={disabled || pending}>{pending ? "Сохранение..." : "Сохранить"}</button>
        {initialTask && <button type="button" disabled={pending} onClick={onCancel}>Отмена</button>}
      </form>
    </section>
  );
}
