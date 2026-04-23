import { create } from "zustand";
import { Task } from "./types";
import { fetchTasks, createTask, toggleTask, renameTask, deleteTask } from "./api";
import { useAuthStore } from "../auth/authStore";

function handleError(e: unknown, fallback: string): string {
  if (e instanceof Error && e.message === "UNAUTHORIZED") {
    useAuthStore.getState().logout();
    return "UNAUTHORIZED";
  }
  return fallback;
}

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  total: number;
  completedTotal: number;
  grandTotal: number;
  query: string;
  loadTasks: (page?: number, query?: string) => Promise<void>;
  addTask: (title: string) => Promise<void>;
  toggleComplete: (id: string, completed: boolean) => Promise<void>;
  updateTitle: (id: string, title: string) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  setPage: (page: number) => void;
  setQuery: (query: string) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  total: 0,
  completedTotal: 0,
  grandTotal: 0,
  query: "",

  loadTasks: async (page = get().page, query = get().query) => {
    const isInitial = get().grandTotal === 0 && get().tasks.length === 0;
    if (isInitial) set({ loading: true, error: null });
    try {
      const data = await fetchTasks(page, query);
      set({ tasks: data.tasks, page: data.page, totalPages: data.totalPages, total: data.total, completedTotal: data.completedTotal, grandTotal: data.grandTotal });
    } catch (e) {
      const msg = handleError(e, "Could not load tasks. Is the server running?");
      if (msg !== "UNAUTHORIZED") set({ error: msg });
    } finally {
      if (isInitial) set({ loading: false });
    }
  },

  addTask: async (title: string) => {
    try {
      await createTask(title);
      await get().loadTasks(1, get().query);
    } catch (e) {
      handleError(e, "Failed to add task");
    }
  },

  toggleComplete: async (id: string, completed: boolean) => {
    try {
      const updated = await toggleTask(id, completed);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        completedTotal: state.completedTotal + (completed ? 1 : -1),
      }));
    } catch (e) {
      handleError(e, "Failed to update task");
    }
  },

  updateTitle: async (id: string, title: string) => {
    try {
      const updated = await renameTask(id, title);
      set((state) => ({ tasks: state.tasks.map((t) => (t.id === id ? updated : t)) }));
    } catch (e) {
      handleError(e, "Failed to rename task");
    }
  },

  removeTask: async (id: string) => {
    try {
      await deleteTask(id);
      const { page, tasks, query } = get();
      const nextPage = tasks.length === 1 && page > 1 ? page - 1 : page;
      await get().loadTasks(nextPage, query);
    } catch (e) {
      handleError(e, "Failed to delete task");
    }
  },

  setPage: (page: number) => {
    get().loadTasks(page, get().query);
  },

  setQuery: (query: string) => {
    set({ query });
    get().loadTasks(1, query);
  },
}));
