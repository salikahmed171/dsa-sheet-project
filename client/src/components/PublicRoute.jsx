import { Navigate } from "react-router-dom";

function PublicRoute({ isLoggedIn, children }) {
  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default PublicRoute;
