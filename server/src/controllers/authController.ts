import { Request, Response } from "express";
import { COOKIE_NAME, COOKIE_OPTIONS } from "../config/auth";
import { validateCredentials, register, login, verifySession } from "../services/authService";
import { AuthRequest } from "../middleware/authMiddleware";

export async function registerHandler(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body as { username?: unknown; password?: unknown };

  const validationError = validateCredentials(username, password);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  try {
    const { token, user } = await register((username as string).trim(), password as string);
    res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);
    res.status(201).json({ user });
  } catch (e) {
    if (e instanceof Error && e.message === "USERNAME_TAKEN") {
      res.status(409).json({ error: "Username is already taken" });
      return;
    }
    res.status(500).json({ error: "Registration failed" });
  }
}

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body as { username?: unknown; password?: unknown };

  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }

  const result = await login(username.trim(), password);
  if (!result) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  res.cookie(COOKIE_NAME, result.token, COOKIE_OPTIONS);
  res.json({ user: result.user });
}

export function logoutHandler(_req: Request, res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
}

export function meHandler(req: AuthRequest, res: Response): void {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const payload = verifySession(token);
  if (!payload) {
    res.clearCookie(COOKIE_NAME);
    res.status(401).json({ error: "Invalid or expired session" });
    return;
  }
  res.json({ user: { id: payload.userId, username: payload.username } });
}
