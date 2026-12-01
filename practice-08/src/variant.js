export const variant = 8;

export function createInitialFilters() {
  return { q: "", completed: "false", priority: "high", categoryId: "2" };
}

export function emptyFilters() {
  return { q: "", completed: "", priority: "", categoryId: "" };
}
