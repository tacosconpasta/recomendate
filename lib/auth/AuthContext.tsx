import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const SESSION_STORAGE_KEY = "@recomendate_session";
const USER_STORAGE_KEY = "@recomendate_user";

export type AuthUser = {
  nombre:   string;
  apellido: string;
  email:    string;
};

//Tokens emitidos por RecomendateAPI; el refresco automático se integrará
//junto con el endpoint de refresh del backend.
export type AuthSession = {
  accessToken:  string;
  refreshToken: string;
};

type AuthContextType = {
  session:   AuthSession | null;
  user:      AuthUser | null;
  isLoading: boolean;
  login:     (accessToken: string, refreshToken: string, userData: AuthUser) => Promise<void>;
  logout:    () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session,   setSession]   = useState<AuthSession | null>(null);
  const [user,      setUser]      = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    //Restore any persisted session from AsyncStorage
    const restoreSession = async () => {
      try {
        const [storedSession, storedUser] = await Promise.all([
          AsyncStorage.getItem(SESSION_STORAGE_KEY),
          AsyncStorage.getItem(USER_STORAGE_KEY),
        ]);

        if (storedSession) setSession(JSON.parse(storedSession));
        if (storedUser) setUser(JSON.parse(storedUser));
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (
    accessToken:  string,
    refreshToken: string,
    userData:     AuthUser,
  ) => {
    const newSession: AuthSession = { accessToken, refreshToken };

    await Promise.all([
      AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession)),
      AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData)),
    ]);

    setSession(newSession);
    setUser(userData);
  };

  const logout = async () => {
    await Promise.all([
      AsyncStorage.removeItem(SESSION_STORAGE_KEY),
      AsyncStorage.removeItem(USER_STORAGE_KEY),
    ]);

    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
