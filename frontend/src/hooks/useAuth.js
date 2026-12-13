
import { useState } from "react";
import { registerUser, loginUser } from "../services/authService";
import { getRoleFromToken } from "../utils/formatters";

function useAuth() {
  const [token, setToken] = useState(
    () => localStorage.getItem("access_token") || ""
  );

  const [role, setRole] = useState(
    () => localStorage.getItem("user_role") || ""
  );

  const [loading, setLoading] = useState(false);

  async function register(name, email, password) {
    setLoading(true);

    try {
      return await registerUser({ name, email, password });
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      const userRole = getRoleFromToken(data.access_token);

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_role", userRole);

      setToken(data.access_token);
      setRole(userRole);

      return data;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");

    setToken("");
    setRole("");
  }

  return {
    token,
    role,
    loading,
    register,
    login,
    logout,
  };
}

export default useAuth;
