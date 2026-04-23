import { Request, Response } from "express";
import { listTasks, createTask, updateTask, deleteTask } from "../services/taskService";

export function list(req: Request, res: Response): void {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.max(1, Math.min(50, parseInt(req.query.limit as string) || 5));
  const search = ((req.query.search as string) || "").trim().toLowerCase();
  res.json(listTasks(page, limit, search));
}

export function create(req: Request, res: Response): void {
  const { title } = req.body as { title?: string };
  if (!title || title.trim() === "") {
    res.status(400).json({ error: "title is required" });
    return;
  }
  res.status(201).json(createTask(title));
}

export function update(req: Request, res: Response): void {
  const id = req.params.id as string;
  const { completed, title } = req.body as { completed?: boolean; title?: string };

  if (typeof completed !== "boolean" && typeof title !== "string") {
    res.status(400).json({ error: "completed (boolean) or title (string) is required" });
    return;
  }
  if (typeof title === "string" && title.trim() === "") {
    res.status(400).json({ error: "title cannot be empty" });
    return;
  }

  const task = updateTask(id, { completed, title });
  if (!task) {
    res.status(404).json({ error: "task not found" });
    return;
  }
  res.json(task);
}

export function remove(req: Request, res: Response): void {
  const id = req.params.id as string;
  if (!deleteTask(id)) {
    res.status(404).json({ error: "task not found" });
    return;
  }
  res.status(204).send();
}
