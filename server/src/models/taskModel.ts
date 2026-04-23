import fs from "fs";
import path from "path";
import { Task } from "../types";

const DATA_FILE = path.join(__dirname, "..", "..", "data", "tasks.json");

function ensureDataDir(): void {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function readTasks(): Task[] {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8")) as Task[];
}

export function writeTasks(tasks: Task[]): void {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}
