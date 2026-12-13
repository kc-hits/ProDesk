import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";

interface User {
  id: string;
  fullName: string;
  email: string;
  role: "artist" | "producer" | "admin";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem("prodesk.user");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("prodesk.user");
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem("prodesk.token");
    return savedToken || null;
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      if (!token || !user) {
        localStorage.removeItem("prodesk.user");
        localStorage.removeItem("prodesk.token");

        setUser(null);
        setToken(null);
        setIsLoading(false);
        return;
      }
      if (!token || !user) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        const verifiedUser = response.data.user;

        if (
          verifiedUser.userId !== user.id ||
          verifiedUser.role !== user.role
        ) {
          throw new Error("Invalid user session");
        }
        const updatedUser = {
          id: verifiedUser.userId,
          fullName: verifiedUser.fullName,
          email: verifiedUser.email,
          role: verifiedUser.role,
        };

        localStorage.setItem("prodesk.user", JSON.stringify(updatedUser));

        setUser(updatedUser);
      } catch {
        localStorage.removeItem("prodesk.user");
        localStorage.removeItem("prodesk.token");

        setUser(null);
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, []);

  const login = (user: User, token: string) => {
    localStorage.setItem("prodesk.user", JSON.stringify(user));
    localStorage.setItem("prodesk.token", token);

    setUser(user);
    setToken(token);
  };

  const logout = () => {
    localStorage.removeItem("prodesk.user");
    localStorage.removeItem("prodesk.token");

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
