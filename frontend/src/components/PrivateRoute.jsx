/**
 * PrivateRoute — wraps routes that require authentication.
 * Redirects to /login if no access token is found.
 */

import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children, requiredRole = null }) => {
  const token = localStorage.getItem("access_token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;
