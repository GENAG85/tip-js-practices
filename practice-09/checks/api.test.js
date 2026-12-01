import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

async function run(enableKr3Post, callback) {
  const server = createApp({ enableKr3Post }).listen(0, "127.0.0.1");
  try {
    await new Promise((resolve, reject) => { server.once("listening", resolve); server.once("error", reject); });
    const base = `http://127.0.0.1:${server.address().port}/api`;
    await callback(base);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test("Маршруты ПР9", async () => run(false, async base => {
  const cases = [
    ["/health", 200], ["/categories", 200], ["/tasks", 200], ["/tasks/4", 200],
    ["/tasks/999", 404], ["/tasks/01", 400], ["/tasks?completed=True", 400],
    ["/tasks?sort=id", 400], ["/tasks?q=a&q=b", 400], ["/unknown", 404],
  ];
  for (const [path, status] of cases) assert.equal((await fetch(base + path)).status, status, path);
  const response = await fetch(base + "/tasks?completed=false&priority=high&categoryId=2");
  const payload = await response.json();
  assert.deepEqual(payload.data.map(task => task.id), [4, 34]);
  assert.equal(payload.meta.total, 2);
  const completed = await (await fetch(base + "/tasks?completed=true")).json();
  assert.deepEqual(completed.data.map(task => task.id), [1, 10, 16, 25, 31]);
  const empty = await (await fetch(base + "/tasks?categoryId=999")).json();
  assert.deepEqual(empty.data, []);
  const head = await fetch(base + "/tasks", { method: "HEAD" });
  assert.equal(head.status, 200); assert.equal(await head.text(), "");
  const options = await fetch(base + "/unknown", { method: "OPTIONS" });
  assert.equal(options.status, 204); assert.equal(options.headers.get("access-control-allow-origin"), "*");
  const post = await fetch(base + "/tasks", { method: "POST" });
  assert.equal(post.status, 405); assert.equal(post.headers.get("allow"), "GET, HEAD, OPTIONS");
}));

test("КР3: POST с пробельным названием", async () => run(true, async base => {
  const response = await fetch(base + "/tasks", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "   ", priority: "high", categoryId: 2 }),
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, "INVALID_BODY");
  assert.equal((await fetch(base + "/health")).status, 200);
}));
