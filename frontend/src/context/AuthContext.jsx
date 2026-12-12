export const AuthProvider = ({ children }) => children;

export const useAuth = () => ({
  user: null,
  isAuthenticated: false,
  isAdmin: false,
});