import { createApp } from "./app.js";

const enableKr3Post = process.argv.includes("--kr3");
const rawPort = process.argv.slice(2).find(arg => !arg.startsWith("--")) ?? process.env.PORT ?? "5505";
const port = Number(rawPort);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Некорректный порт.");

const server = createApp({ enableKr3Post }).listen(port, "localhost", () => {
  console.log(`ПР9: http://localhost:${port}/api`);
  console.log(enableKr3Post ? "Режим КР3: POST включён." : "Режим ПР9: только чтение.");
});
server.on("error", error => { console.error(error.message); process.exitCode = 1; });
