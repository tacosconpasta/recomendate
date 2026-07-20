import { Redirect } from "expo-router";
import React, { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { useAuth } from "./AuthContext";

// Envuelve una pantalla protegida. Mientras se restaura la sesión persistida
// muestra un indicador; sin sesión válida redirige al login. supabase-js se
// encarga de refrescar el token, así que basta con observar la sesión.
export default function AuthGuard({ children }: { children: ReactNode }) {
  const { session, isLoading } = useAuth();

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
