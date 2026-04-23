import fs from "fs";
import path from "path";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

const DATA_FILE = path.join(__dirname, "..", "..", "data", "users.json");

function ensureDataDir(): void {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function readUsers(): User[] {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8")) as User[];
}

export function writeUsers(users: User[]): void {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), "utf-8");
}

export function findByUsername(username: string): User | undefined {
  return readUsers().find((u) => u.username.toLowerCase() === username.toLowerCase());
}
