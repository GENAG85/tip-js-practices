import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { useTaskData } from "../src/hooks/useTaskData.js";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const filters = { q: "", completed: "false", priority: "high", categoryId: "2" };
const snapshot = { tasks: [{ id: 4, completed: false }], categories: [{ id: 2, name: "Проект" }], meta: { total: 1 } };

function deferred() {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

async function mount(api, initial = filters) {
  const node = document.createElement("div");
  document.body.appendChild(node);
  const root = createRoot(node);
  let current;
  function Probe({ selected }) {
    current = useTaskData({ api, filters: selected });
    return null;
  }
  async function render(selected) {
    await act(async () => root.render(React.createElement(Probe, { selected })));
  }
  await render(initial);
  return {
    get current() { return current; },
    render,
    async close() { await act(async () => root.unmount()); node.remove(); },
  };
}

test("Сначала загрузка, затем данные; false передаётся серверу", async () => {
  const wait = deferred();
  const state = await mount({ loadInitialData(query) {
    assert.deepEqual(query, { completed: false, priority: "high", categoryId: 2 });
    return wait.promise;
  } });
  try {
    assert.equal(state.current.isLoading, true);
    assert.deepEqual(state.current.tasks, []);
    await act(async () => wait.resolve(snapshot));
    assert.equal(state.current.status, "ready");
    assert.deepEqual(state.current.tasks, snapshot.tasks);
  } finally { await state.close(); }
});

test("Запоздавший ответ не заменяет свежие данные", async () => {
  const first = deferred();
  const second = deferred();
  let count = 0;
  let firstSignal;
  const state = await mount({ loadInitialData(query, { signal }) {
    if (count++ === 0) { firstSignal = signal; return first.promise; }
    return second.promise;
  } });
  try {
    await state.render({ ...filters, q: "новое" });
    assert.equal(firstSignal.aborted, true);
    await act(async () => second.resolve(snapshot));
    await act(async () => first.resolve({ tasks: [], categories: [], meta: { total: 0 } }));
    assert.equal(state.current.tasks.length, 1);
  } finally { await state.close(); }
});

test("Ошибка повторного GET сохраняет предыдущий снимок", async () => {
  let count = 0;
  const state = await mount({ loadInitialData() {
    if (count++ === 0) return Promise.resolve(snapshot);
    return Promise.reject(new Error("offline"));
  } });
  try {
    await act(async () => state.current.refresh());
    assert.equal(state.current.status, "error");
    assert.equal(state.current.tasks.length, 1);
    assert.equal(state.current.error.message, "offline");
  } finally { await state.close(); }
});

test("Двойное сохранение выполняет один POST, после успеха новый GET", async () => {
  const wait = deferred();
  let writes = 0, reads = 0;
  const state = await mount({
    loadInitialData: async () => { reads++; return snapshot; },
    createTask: () => { writes++; return wait.promise; },
  });
  try {
    let first, second;
    await act(async () => {
      first = state.current.saveTask(null, { title: "Новая" });
      second = state.current.saveTask(null, { title: "Новая" });
      assert.equal(await second, false);
    });
    assert.equal(writes, 1);
    assert.equal(state.current.pending, true);
    await act(async () => { wait.resolve({ id: 35 }); assert.equal(await first, true); });
    assert.equal(state.current.pending, false);
    assert.equal(reads, 2);
  } finally { await state.close(); }
});

test("Ошибка изменения отделена от ошибки загрузки", async () => {
  const state = await mount({ loadInitialData: async () => snapshot,
    deleteTask: async () => { throw new Error("Не удалось удалить"); } });
  try {
    await act(async () => assert.equal(await state.current.deleteTask(4), false));
    assert.equal(state.current.error, null);
    assert.equal(state.current.mutationError.message, "Не удалось удалить");
    assert.equal(state.current.pending, false);
  } finally { await state.close(); }
});
