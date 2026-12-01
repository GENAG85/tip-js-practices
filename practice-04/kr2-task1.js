import { validateTaskDraft } from "./src/form-validation.js";

const tasks = [];

const firstResult = validateTaskDraft(
  {
    id: "20",
    title: " Изучить localStorage ",
    priority: "high",
  },
  tasks,
);

console.log("Проверка 1");
console.log("ok:", firstResult.ok);
console.log("title:", firstResult.value?.title);

console.log("");

const secondResult = validateTaskDraft(
  {
    id: "20",
    title: " ",
    priority: "high",
  },
  tasks,
);

console.log("Проверка 2");
console.log("ok:", secondResult.ok);
console.log("errors.title:", secondResult.errors?.title);