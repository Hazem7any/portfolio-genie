
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

import {
  authRequest,
  type AccountUser,
} from "../services/auth";

interface AuthValue {
  user: AccountUser | null;
  loading: boolean;
  setUser: (user: AccountUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, updateUser] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);
  const revision = useRef(0);

  const setUser = useCallback((value: AccountUser | null) => {
    revision.current++;
    updateUser(value);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const current = revision.current;

    authRequest("me")
      .then(result => {
        if (active && revision.current === current) {
          updateUser(result.user || null);
        }
      })
      .catch(() => {
        if (active && revision.current === current) {
          updateUser(null);
        }
      })
      .finally(() => {
        if (active && revision.current === current) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    await authRequest("logout", "POST");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
