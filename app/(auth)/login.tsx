import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Popup, TextField } from "../../components";
import { API_BASE_URL } from "../../config/api";
import { useAuth } from "../../lib/auth/AuthContext";
import { AUTH_GUARD_ENABLED } from "../../lib/auth/AuthGuard";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { spacingVariables } from "../../styles/variables/spacing";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);

    //Modo desarrollo: con el guard desactivado se entra directo a las vistas
    //sin backend; el flujo real se restaura al activar AUTH_GUARD_ENABLED.
    if (!AUTH_GUARD_ENABLED) {
      router.replace("/(tabs)/inicio");
      return;
    }

    setIsLoading(true);

    try {
      if (API_BASE_URL === "") {
        setError(
          "La URL del servidor no está configurada localmente. Por favor, contactar a soporte.",
        );
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const text = await response.text();
        setError(text || "Correo electrónico o contraseña incorrectos.");
        return;
      }

      const data = await response.json();

      await login(data.accessToken, data.refreshToken, {
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
      });

      router.replace("/(tabs)/inicio");
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <Text style={styles.title}>Recomendate</Text>
              <Text style={styles.subtitle}>
                Inicia sesión para descubrir qué películas te recomiendan tus
                amigos.
              </Text>
            </View>

            <View style={styles.form}>
              <TextField
                label="Correo electrónico"
                placeholder="correo@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />

              <TextField
                label="Contraseña"
                placeholder="Tu contraseña"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <Button
                text={isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
                onPress={handleLogin}
                size="large"
                loading={isLoading}
                disabled={
                  isLoading || (AUTH_GUARD_ENABLED && (!email || !password))
                }
                style={styles.button}
              />

              <View style={styles.registerRow}>
                <Text style={styles.registerText}>¿No tienes cuenta? </Text>
                <Pressable onPress={() => router.push("/(auth)/register")}>
                  <Text style={styles.registerLink}>Regístrate</Text>
                </Pressable>
              </View>
            </View>

            {/* Acceso para desarrolladores a la galería de estilos */}
            <View style={styles.footer}>
              <Button
                text="Estilos (dev)"
                variant="ghost"
                size="small"
                onPress={() => router.push("/styles")}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Popup
        visible={error !== null}
        title="Error"
        message={error ?? undefined}
        variant="error"
        onClose={() => setError(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },

  flex: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_60,
    paddingBottom: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_40,
  },

  header: {
    gap: spacingVariables.PADDING_10,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_28,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  subtitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  form: {
    gap: spacingVariables.PADDING_20,
  },

  button: {
    width: "100%",
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  registerText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  registerLink: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  footer: {
    marginTop: "auto",
    alignItems: "center",
  },
});
