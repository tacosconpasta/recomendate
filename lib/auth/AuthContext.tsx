import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { API_BASE_URL } from "../../config/api";
import { supabase } from "../supabase";

// Perfil básico cacheado localmente para pintar la UI sin esperar a la red.
// La sesión (tokens) la administra supabase-js; aquí solo guardamos datos de
// presentación del usuario autenticado.
const USER_STORAGE_KEY = "@recomendate_user";

export type AuthUser = {
  nombre:        string;
  apellido:      string;
  nombreUsuario: string;
  email:         string;
};

type AuthContextType = {
  session:        Session | null;
  user:           AuthUser | null;
  isLoading:      boolean;
  login:          (accessToken: string, refreshToken: string, userData: AuthUser) => Promise<void>;
  logout:         () => Promise<void>;
  updateUser:     (partial: Partial<AuthUser>) => Promise<void>;
  getAccessToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session,   setSession]   = useState<Session | null>(null);
  const [user,      setUser]      = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Sin proyecto de Supabase configurado no hay sesión posible: la app queda
    // en estado no autenticado y el guard redirige al login.
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Referencia local ya estrechada a no-null para usarla dentro de los cierres
    // asíncronos, donde TypeScript no conserva el estrechamiento del guard.
    const client = supabase;
    let mounted = true;

    const init = async () => {
      // getSession restaura la sesión persistida y la refresca si hace falta.
      const { data } = await client.auth.getSession();
      if (!mounted) return;

      setSession(data.session);
      if (data.session) await hydrateUser();

      setIsLoading(false);
    };

    init();

    // Mantener el estado sincronizado con los cambios de sesión de supabase-js
    // (refresco de token, cierre de sesión, expiración).
    const { data: sub } = client.auth.onAuthStateChange((_event, nuevaSesion) => {
      setSession(nuevaSesion);
      if (!nuevaSesion) {
        setUser(null);
        AsyncStorage.removeItem(USER_STORAGE_KEY);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Rellena el perfil cacheado; si no hay caché local (p. ej. tras reinstalar),
  // lo recupera del backend con el token vigente.
  const hydrateUser = async () => {
    const cached = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (cached) {
      setUser(JSON.parse(cached));
      return;
    }

    const perfil = await fetchPerfil();
    if (perfil) {
      setUser(perfil);
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(perfil));
    }
  };

  // Recupera el perfil básico del usuario autenticado desde el backend.
  const fetchPerfil = async (): Promise<AuthUser | null> => {
    if (!supabase || API_BASE_URL === "") return null;

    const token = await getAccessToken();
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) return null;

      const data = await response.json();
      return {
        nombre:        data.nombre,
        apellido:      data.apellido,
        nombreUsuario: data.nombreUsuario,
        email:         data.email,
      };
    } catch {
      return null;
    }
  };

  // Recibe los tokens emitidos por el backend y se los entrega a supabase-js,
  // que desde este punto persiste la sesión y refresca el token por su cuenta.
  const login = async (
    accessToken:  string,
    refreshToken: string,
    userData:     AuthUser,
  ) => {
    if (!supabase) throw new Error("Supabase no está configurado.");

    const { data } = await supabase.auth.setSession({
      access_token:  accessToken,
      refresh_token: refreshToken,
    });

    setSession(data.session);
    setUser(userData);
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
  };

  const logout = async () => {
    await supabase?.auth.signOut();
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
    setSession(null);
  };

  // Actualiza el perfil básico cacheado (p. ej. tras editar el perfil) para que
  // el resto de las pantallas reflejen los cambios sin recargar la sesión.
  const updateUser = async (partial: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const actualizado = { ...prev, ...partial };
      AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(actualizado));
      return actualizado;
    });
  };

  // Devuelve el access token vigente. getSession refresca automáticamente si el
  // token está por expirar, de modo que las peticiones autenticadas siempre
  // usan un token válido.
  const getAccessToken = async (): Promise<string | null> => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  };

  return (
    <AuthContext.Provider
      value={{ session, user, isLoading, login, logout, updateUser, getAccessToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
