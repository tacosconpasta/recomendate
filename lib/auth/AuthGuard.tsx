import { Redirect } from "expo-router";
import React, { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { useAuth } from "./AuthContext";

//Interruptor único del guard de autenticación.
//Mientras el proyecto de Supabase y RecomendateAPI no estén disponibles, el
//guard deja pasar todas las rutas y las pantallas de acceso permiten entrar
//a las vistas sin backend (login navega directo y register muestra el éxito).
//Para activar la protección real:
//1. Cambiar AUTH_GUARD_ENABLED a true.
//2. Conectar el refresco de tokens de Supabase dentro de lib/auth/AuthContext.tsx.
//Ningún otro archivo necesita cambios.
export const AUTH_GUARD_ENABLED = false;

//Envuelve una pantalla protegida: sin sesión redirige al login.
//Con el guard desactivado, renderiza siempre el contenido.
export default function AuthGuard({ children }: { children: ReactNode }) {
  const { session, isLoading } = useAuth();

  if (!AUTH_GUARD_ENABLED) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.BACKGROUND,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return <>{children}</>;
}
