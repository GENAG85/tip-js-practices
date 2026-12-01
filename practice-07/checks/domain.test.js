import test from "node:test";
import assert from "node:assert/strict";
import { tasks, categories } from "../src/data.js";
import { validateTaskDraft, selectTasks, getTaskStats, addTask, updateTask, toggleTask, removeTask } from "../src/domain/task-service.js";

const draft = { title: " Задача ", priority: "high", categoryId: "2" };
const value = { title: "Задача", priority: "high", categoryId: 2 };
const ids = items => items.map(item => item.id);

test("Нормализация формы", () => assert.deepEqual(validateTaskDraft(draft, categories), { valid: true, value, errors: {} }));
for (const title of ["", "   ", 42, null, "a".repeat(101)]) {
  test(`Отклоняет название ${JSON.stringify(title)}`, () => assert.ok(validateTaskDraft({ ...draft, title }, categories).errors.title));
}
for (const title of ["a", "a".repeat(100)]) {
  test(`Допускает длину ${title.length}`, () => assert.equal(validateTaskDraft({ ...draft, title }, categories).valid, true));
}
for (const categoryId of ["2x", "999", "", -1]) {
  test(`Отклоняет категорию ${categoryId}`, () => assert.ok(validateTaskDraft({ ...draft, categoryId }, categories).errors.categoryId));
}
test("Неверный приоритет", () => assert.ok(validateTaskDraft({ ...draft, priority: "urgent" }, categories).errors.priority));
test("Все неверные поля", () => assert.equal(Object.keys(validateTaskDraft({}, categories).errors).length, 3));
test("Вариант 8", () => assert.deepEqual(ids(selectTasks(tasks, { completed: "false", priority: "high", categoryId: "2" })), [4, 34]));
test("Только завершённые", () => assert.ok(selectTasks(tasks, { completed: "true" }).every(task => task.completed)));
test("Поиск без регистра", () => assert.deepEqual(ids(selectTasks(tasks, { q: " ПРОВЕР " })), [7, 16]));
test("Пустая выборка", () => assert.deepEqual(selectTasks(tasks, { q: "not found" }), []));
test("Статистика", () => assert.deepEqual(getTaskStats(tasks), { total: 12, completed: 5, active: 7 }));
test("Пустая статистика", () => assert.deepEqual(getTaskStats([]), { total: 0, completed: 0, active: 0 }));
test("Добавление", () => assert.deepEqual(addTask(tasks, value, 35).at(-1), { id: 35, ...value, completed: false }));
for (const id of [4, 0, -1, 1.5]) {
  test(`Отклоняет id ${id}`, () => assert.throws(() => addTask(tasks, value, id)));
}
test("Редактирование без изменения статуса", () => assert.equal(updateTask(tasks, 1, value)[0].completed, true));
test("Переключение без мутации", () => { const changed = toggleTask(tasks, 4); assert.equal(changed.find(task => task.id === 4).completed, true); assert.equal(tasks.find(task => task.id === 4).completed, false); });
test("Удаление", () => assert.ok(!ids(removeTask(tasks, 4)).includes(4)));
test("Неизвестный id", () => { assert.deepEqual(updateTask(tasks, 999, value), tasks); assert.deepEqual(toggleTask(tasks, 999), tasks); assert.deepEqual(removeTask(tasks, 999), tasks); });
test("Вариант: создать и завершить", () => { const filters = { completed: "false", priority: "high", categoryId: "2" }; const added = addTask(tasks, value, 35); assert.deepEqual(ids(selectTasks(added, filters)), [4, 34, 35]); assert.deepEqual(ids(selectTasks(toggleTask(added, 35), filters)), [4, 34]); });
