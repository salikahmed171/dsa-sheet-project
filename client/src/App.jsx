import { useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import AdminPanel from "./components/AdminPanel";
import PublicRoute from "./components/PublicRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import { clearAuthToken, getAuthToken } from "./services/authApi";
import "./App.css";

const USER_KEY = "dsa_auth_user";

function readStoredUser() {
  const rawUser = localStorage.getItem(USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch (_error) {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

function App() {
  const [authToken, setAuthToken] = useState(getAuthToken());
  const [currentUser, setCurrentUser] = useState(readStoredUser());

  const isLoggedIn = useMemo(() => Boolean(authToken), [authToken]);

  function handleAuthSuccess(user, token) {
    setAuthToken(token);
    setCurrentUser(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function handleLogout() {
    clearAuthToken();
    localStorage.removeItem(USER_KEY);
    setAuthToken("");
    setCurrentUser(null);
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
      />

      <Route
        path="/login"
        element={
          <PublicRoute isLoggedIn={isLoggedIn}>
            <Login onAuthSuccess={handleAuthSuccess} />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute isLoggedIn={isLoggedIn}>
            <Register onAuthSuccess={handleAuthSuccess} />
          </PublicRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute isLoggedIn={isLoggedIn}>
            <Dashboard user={currentUser} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute isLoggedIn={isLoggedIn} user={currentUser}>
            <AdminPanel user={currentUser} onLogout={handleLogout} />
          </AdminRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;
