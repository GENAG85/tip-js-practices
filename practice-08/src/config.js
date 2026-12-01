import { createApiClient } from "./api-client.js";
import { createTaskApi } from "./task-api.js";

const client = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "http://127.0.0.1:5505/api",
  timeoutMs: 5000,
});

export const api = createTaskApi(client);
