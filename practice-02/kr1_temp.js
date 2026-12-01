import { demoTasks } from "./src/data.js";
import { setTaskCompleted } from "./src/task-service.js";

console.log("Проверка 1");
console.log("Установка completed=true для id=4");

const originalTask = demoTasks.find((task) => task.id === 4);

console.log("Исходный статус id=4:", originalTask.completed);

const successResult = setTaskCompleted(demoTasks, 4, true);

if (successResult.ok) {
  const changedTask = successResult.tasks.find((task) => task.id === 4);

  console.log("Новый статус id=4:", changedTask.completed);

  const originalTaskAfter = demoTasks.find((task) => task.id === 4);

  console.log(
    "Статус id=4 в исходном массиве после вызова:",
    originalTaskAfter.completed
  );
}

console.log("");

console.log("Проверка 2");
console.log("Попытка изменить отсутствующую задачу id=777");

const beforeFailedCall = JSON.stringify(demoTasks);

const failedResult = setTaskCompleted(demoTasks, 777, true);

const afterFailedCall = JSON.stringify(demoTasks);

console.log("Результат:", failedResult);
console.log(
  "Исходный массив не изменён:",
  beforeFailedCall === afterFailedCall
);