import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./features/auth";
import { TasksPage } from "./features/tasks";
import { StatisticsPage } from "./features/statistics";
import { Layout } from "./components/layout";
import { ProtectedRoute, LoginRoute } from "./components/routing";

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
            <Route path="/" element={<Navigate to="/tasks" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/tasks" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
