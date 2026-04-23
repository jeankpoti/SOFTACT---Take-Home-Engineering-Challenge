import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { JWT_SECRET } from "../config/auth";
import { findByUsername, readUsers, writeUsers, User } from "../models/userModel";

const BCRYPT_ROUNDS = 12;

interface AuthResult {
  token: string;
  user: { id: string; username: string };
}

export function validateCredentials(username: unknown, password: unknown): string | null {
  if (typeof username !== "string" || typeof password !== "string") {
    return "username and password are required";
  }
  if (username.trim().length < 3 || username.trim().length > 30) {
    return "username must be between 3 and 30 characters";
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
    return "username may only contain letters, numbers, and underscores";
  }
  if (password.length < 8) {
    return "password must be at least 8 characters";
  }
  return null;
}

export async function register(username: string, password: string): Promise<AuthResult> {
  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error("USERNAME_TAKEN");
  }
  const user: User = {
    id: uuidv4(),
    username,
    passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: "24h" });
  return { token, user: { id: user.id, username: user.username } };
}

export async function login(username: string, password: string): Promise<AuthResult | null> {
  const user = findByUsername(username);
  // Constant-time path: always run bcrypt to prevent timing attacks
  const valid = user
    ? await bcrypt.compare(password, user.passwordHash)
    : await bcrypt.compare(password, "$2b$12$invalidhashpadding000000000000000000000000000000000000");

  if (!user || !valid) return null;

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: "24h" });
  return { token, user: { id: user.id, username: user.username } };
}

export function verifySession(token: string): { userId: string; username: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; username: string };
  } catch {
    return null;
  }
}
