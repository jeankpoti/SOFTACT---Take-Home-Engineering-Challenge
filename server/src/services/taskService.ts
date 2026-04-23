import { v4 as uuidv4 } from "uuid";
import { Task } from "../types";
import { readTasks, writeTasks } from "../models/taskModel";

interface TaskListResult {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
  completedTotal: number;
  grandTotal: number;
}

export function listTasks(page: number, limit: number, search: string): TaskListResult {
  const everything = readTasks();
  const completedTotal = everything.filter((t) => t.completed).length;

  const all = search
    ? everything.filter((t) => t.title.toLowerCase().includes(search))
    : everything;

  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const tasks = all.slice((safePage - 1) * limit, safePage * limit);

  return { tasks, total, page: safePage, totalPages, completedTotal, grandTotal: everything.length };
}

export function createTask(title: string): Task {
  const task: Task = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
  const tasks = readTasks();
  tasks.push(task);
  writeTasks(tasks);
  return task;
}

export function updateTask(id: string, patch: { completed?: boolean; title?: string }): Task | null {
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  if (typeof patch.completed === "boolean") {
    tasks[index] = {
      ...tasks[index],
      completed: patch.completed,
      completedAt: patch.completed ? new Date().toISOString() : null,
    };
  }
  if (typeof patch.title === "string") tasks[index] = { ...tasks[index], title: patch.title.trim() };

  writeTasks(tasks);
  return tasks[index];
}

export function deleteTask(id: string): boolean {
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  writeTasks(tasks);
  return true;
}
