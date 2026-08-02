import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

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
  const [inactivityMinutes, setInactivityMinutes] = useState(() => {
    return parseInt(localStorage.getItem("adminInactivityMinutes") || "15", 10);
  });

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

  const timerRef = useRef(null);

  const logout = useCallback((reason) => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setToken(null);
    setUser(null);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (reason === "inactivity") {
      sessionStorage.setItem("adminInactivityLogout", "true");
    }
  }, []);

  const updateInactivityTimeout = (minutes) => {
    setInactivityMinutes(minutes);
    localStorage.setItem("adminInactivityMinutes", minutes.toString());
  };

  const login = (newToken, userData) => {
    localStorage.setItem("adminToken", newToken);
    sessionStorage.removeItem("adminInactivityLogout");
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

  // Inactivity Auto-Logout Timer
  useEffect(() => {
    if (!token) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const timeoutMs = inactivityMinutes * 60 * 1000;

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        logout("inactivity");
      }, timeoutMs);
    };

    // Initial timer start
    resetTimer();

    // User activity listeners
    const events = ["mousemove", "keydown", "mousedown", "scroll", "touchstart"];
    const handleActivity = () => resetTimer();

    events.forEach((evt) => window.addEventListener(evt, handleActivity));

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
    };
  }, [token, inactivityMinutes, logout]);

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
        inactivityMinutes,
        updateInactivityTimeout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}