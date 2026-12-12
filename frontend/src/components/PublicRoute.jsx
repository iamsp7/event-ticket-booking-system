import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin" : "/events"}
        replace
      />
    );
  }

  return children;
};

export default PublicRoute;