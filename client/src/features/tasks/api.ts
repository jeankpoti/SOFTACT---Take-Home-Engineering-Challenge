import { Task, PaginatedResponse } from "./types";

const BASE = "/api/tasks";

async function checkResponse(res: Response): Promise<Response> {
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res;
}

const opts: RequestInit = { credentials: "include" };
const jsonOpts = (method: string, body: unknown): RequestInit => ({
  ...opts,
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export async function fetchTasks(page = 1, search = ""): Promise<PaginatedResponse> {
  const params = new URLSearchParams({ page: String(page), limit: "5" });
  if (search) params.set("search", search);
  const res = await fetch(`${BASE}?${params}`, opts);
  await checkResponse(res);
  return res.json();
}

export async function createTask(title: string): Promise<Task> {
  const res = await fetch(BASE, jsonOpts("POST", { title }));
  await checkResponse(res);
  return res.json();
}

export async function toggleTask(id: string, completed: boolean): Promise<Task> {
  const res = await fetch(`${BASE}/${id}`, jsonOpts("PATCH", { completed }));
  await checkResponse(res);
  return res.json();
}

export async function renameTask(id: string, title: string): Promise<Task> {
  const res = await fetch(`${BASE}/${id}`, jsonOpts("PATCH", { title }));
  await checkResponse(res);
  return res.json();
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { ...opts, method: "DELETE" });
  await checkResponse(res);
}
