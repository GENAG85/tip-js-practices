import { useEffect, useRef, useState } from "react";

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const mounted = useRef(false);
  const mutation = useRef(null);
  const { q = "", completed = "", priority = "", categoryId = "" } = filters;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      mutation.current?.abort();
      mutation.current = null;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    async function load() {
      try {
        const query = {};
        if (q.trim()) query.q = q.trim();
        if (completed !== "") query.completed = completed === true || completed === "true";
        if (priority) query.priority = priority;
        if (categoryId !== "") query.categoryId = Number(categoryId);
        const result = await api.loadInitialData(query, { signal: controller.signal });
        if (!active) return;
        setSnapshot(result);
        setStatus("ready");
      } catch (failure) {
        if (!active || controller.signal.aborted) return;
        setError(failure);
        setStatus("error");
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  function refresh() {
    setStatus("loading");
    setError(null);
    setRevision(previous => previous + 1);
  }

  async function runMutation(action) {
    if (!mounted.current || mutation.current) return false;
    const controller = new AbortController();
    mutation.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await action({ signal: controller.signal });
      if (!mounted.current || controller.signal.aborted) return false;
      refresh();
      return true;
    } catch (failure) {
      if (mounted.current && !controller.signal.aborted) setMutationError(failure);
      return false;
    } finally {
      if (mutation.current === controller) {
        mutation.current = null;
        if (mounted.current) setPending(false);
      }
    }
  }

  function saveTask(id, value) {
    return runMutation(options => id === null
      ? api.createTask(value, options)
      : api.updateTask(id, value, options));
  }

  function toggleTask(task) {
    return runMutation(options => api.setTaskCompleted(task.id, !task.completed, options));
  }

  function deleteTask(id) {
    return runMutation(options => api.deleteTask(id, options));
  }

  function resetData() {
    return runMutation(options => api.resetDemoData(options));
  }

  const tasks = snapshot.tasks;
  const isLoading = status === "loading";
  return { snapshot, tasks, isLoading, status, error, mutationError, pending,
    refresh, saveTask, toggleTask, deleteTask, resetData };
}
