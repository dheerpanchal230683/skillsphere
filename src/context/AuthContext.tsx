import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types.js";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (payload: any) => Promise<void>;
  logout: () => void;
  updateProfile: (payload: Partial<User>) => Promise<void>;
  toggleBookmark: (targetId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrapAuth = async () => {
      const persistedToken = localStorage.getItem("skillsphere-token");
      if (persistedToken) {
        try {
          const res = await fetch("/api/auth/me", {
            headers: {
              "Authorization": `Bearer ${persistedToken}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            setToken(persistedToken);
          } else {
            // Token stale
            localStorage.removeItem("skillsphere-token");
          }
        } catch (err) {
          console.error("Auth bootstrap failed", err);
        }
      }
      setLoading(false);
    };
    bootstrapAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Login credentials failed.");
    }
    const data = await res.json();
    localStorage.setItem("skillsphere-token", data.token);
    setUser(data.user);
    setToken(data.token);
  };

  const register = async (payload: any) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to complete student setup.");
    }
    const data = await res.json();
    localStorage.setItem("skillsphere-token", data.token);
    setUser(data.user);
    setToken(data.token);
  };

  const logout = () => {
    localStorage.removeItem("skillsphere-token");
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (payload: Partial<User>) => {
    if (!token) return;
    const res = await fetch("/api/auth/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Could not update registration profile.");
    }
    const data = await res.json();
    setUser(data.user);
  };

  const toggleBookmark = async (targetId: string) => {
    if (!token || !user) return;
    const res = await fetch("/api/auth/bookmark", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ targetId })
    });
    if (res.ok) {
      const data = await res.json();
      setUser({
        ...user,
        bookmarkedUsers: data.bookmarkedUsers
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, toggleBookmark }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be defined inside AuthProvider context");
  return context;
};
