import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const parseJwt = (token) => {
  try {
    if (!token) return null;
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("adminToken") || null);
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("adminUser");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    const storedToken = localStorage.getItem("adminToken");
    if (storedToken) {
      const decoded = parseJwt(storedToken);
      if (decoded) {
        return {
          username: decoded.username,
          isSuperAdmin: !!decoded.isSuperAdmin,
        };
      }
    }
    return null;
  });

  const login = (newToken, userData) => {
    localStorage.setItem("adminToken", newToken);
    if (userData) {
      localStorage.setItem("adminUser", JSON.stringify(userData));
      setUser(userData);
    } else {
      const decoded = parseJwt(newToken);
      if (decoded) {
        const fallbackUser = {
          username: decoded.username,
          isSuperAdmin: !!decoded.isSuperAdmin,
        };
        localStorage.setItem("adminUser", JSON.stringify(fallbackUser));
        setUser(fallbackUser);
      }
    }
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setToken(null);
    setUser(null);
  };

  const decodedToken = parseJwt(token);
  const isSuperAdmin = user?.isSuperAdmin || !!decodedToken?.isSuperAdmin;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAuthenticated: !!token,
        isSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}