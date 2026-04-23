import { create } from "zustand";
import { AuthUser } from "./types";
import { loginRequest, logoutRequest, registerRequest, getMeRequest } from "./api";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  checking: boolean;
  loginError: string | null;
  registerError: string | null;
  loggingIn: boolean;
  registering: boolean;
  checkAuth: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  checking: true,
  loginError: null,
  registerError: null,
  loggingIn: false,
  registering: false,

  checkAuth: async () => {
    set({ checking: true });
    const user = await getMeRequest();
    set({ user, isAuthenticated: !!user, checking: false });
  },

  login: async (username, password) => {
    set({ loggingIn: true, loginError: null });
    try {
      const user = await loginRequest(username, password);
      set({ user, isAuthenticated: true });
    } catch (e) {
      set({ loginError: e instanceof Error ? e.message : "Login failed" });
    } finally {
      set({ loggingIn: false });
    }
  },

  register: async (username, password) => {
    set({ registering: true, registerError: null });
    try {
      const user = await registerRequest(username, password);
      set({ user, isAuthenticated: true });
    } catch (e) {
      set({ registerError: e instanceof Error ? e.message : "Registration failed" });
    } finally {
      set({ registering: false });
    }
  },

  logout: async () => {
    await logoutRequest();
    set({ user: null, isAuthenticated: false, loginError: null, registerError: null });
  },
}));
