import { Navigate } from "react-router-dom";
import { useAuthStore, LoginForm } from "../../features/auth";

export function LoginRoute() {
  const { isAuthenticated, checking } = useAuthStore();

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-red-400" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  return <LoginForm />;
}
