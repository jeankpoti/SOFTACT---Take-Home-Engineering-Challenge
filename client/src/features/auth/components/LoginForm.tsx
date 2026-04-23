import { useState } from "react";
import { useAuthStore } from "../authStore";

export function LoginForm() {
  const { login, register, loggingIn, registering, loginError, registerError } = useAuthStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const isRegister = mode === "register";
  const busy = loggingIn || registering;
  const serverError = isRegister ? registerError : loginError;

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setUsername("");
    setPassword("");
    setConfirm("");
    setClientError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientError(null);

    if (isRegister && password !== confirm) {
      setClientError("Passwords do not match");
      return;
    }
    if (isRegister) {
      await register(username.trim(), password);
    } else {
      await login(username.trim(), password);
    }
  };

  const displayError = clientError ?? serverError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {isRegister ? "Create account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {isRegister ? "Start managing your tasks" : "Sign in to manage your tasks"}
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-xl ring-1 ring-gray-100 overflow-hidden">
          {/* Mode tabs */}
          <div className="flex border-b border-gray-100">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`flex-1 py-3 text-sm font-medium transition-colors duration-150 ${
                  mode === m
                    ? "text-red-600 border-b-2 border-red-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {m === "login" ? "Sign in" : "Register"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-wide text-gray-500" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={busy}
                autoComplete="username"
                required
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-wide text-gray-500" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 disabled:opacity-50"
              />
            </div>

            {isRegister && (
              <div className="flex flex-col gap-1.5 animate-fade-in">
                <label className="text-xs font-medium uppercase tracking-wide text-gray-500" htmlFor="confirm">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={busy}
                  autoComplete="new-password"
                  required
                  className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 disabled:opacity-50"
                />
              </div>
            )}

            {displayError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600 animate-fade-in">
                {displayError}
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !username || !password || (isRegister && !confirm)}
              className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-red-700 hover:shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {busy ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  {isRegister ? "Creating account…" : "Signing in…"}
                </>
              ) : (
                isRegister ? "Create account" : "Sign in"
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
