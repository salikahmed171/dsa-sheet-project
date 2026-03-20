import { Navigate } from "react-router-dom";

function AdminRoute({ isLoggedIn, user, children }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;
