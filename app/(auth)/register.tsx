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
import { AUTH_GUARD_ENABLED } from "../../lib/auth/AuthGuard";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { spacingVariables } from "../../styles/variables/spacing";

export default function Register() {
  const router = useRouter();

  //Form value states
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  //UI states for error handling, loading and success
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  //Vuelve al login poppeando el register del stack; solo si no hay
  //historial (deep link directo) se reemplaza la raíz.
  const goToLogin = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  //Returns the first validation error, or null if the form is valid
  const validateForm = (): string | null => {
    if (!nombre.trim() || !apellido.trim())
      return "Por favor, ingrese su nombre completo.";

    if (!/^\S+@\S+\.\S+$/.test(email))
      return "El formato del correo es inválido, por favor ingréselo de nuevo.";

    if (password.length < 8)
      return "La contraseña debe tener mínimo 8 caracteres.";

    if (password !== confirmPassword) return "Las contraseñas no coinciden.";

    return null;
  };

  const handleRegister = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    //Modo desarrollo: con el guard desactivado se muestra la vista de éxito
    //sin backend; las validaciones del formulario siguen activas.
    if (!AUTH_GUARD_ENABLED) {
      setSuccess(true);
      return;
    }

    setIsLoading(true);

    try {
      if (API_BASE_URL === "") {
        setError(
          "La URL del servidor no está configurada localmente. Por favor, contactar a soporte.",
        );
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, apellido, email, password }),
      });

      if (!response.ok) {
        const text: { detail?: string } = await response.json();
        setError(
          text.detail || "No se pudo crear la cuenta. Intenta de nuevo.",
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  //Post-registration screen with the next action
  if (success) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />

        <SafeAreaView style={styles.flex}>
          <View style={styles.successContent}>
            <Text style={styles.title}>¡Cuenta creada!</Text>
            <Text style={styles.subtitle}>
              Te enviamos un correo de verificación. Confirma tu cuenta y luego
              inicia sesión.
            </Text>
            <Button
              text="Ir a iniciar sesión"
              onPress={goToLogin}
              size="large"
              style={styles.button}
            />
          </View>
        </SafeAreaView>
      </View>
    );
  }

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
              <Text style={styles.title}>Crea tu cuenta</Text>
              <Text style={styles.subtitle}>
                Únete y comparte recomendaciones de películas con tus amigos.
              </Text>
            </View>

            <View style={styles.form}>
              <TextField
                label="Nombre"
                placeholder="Nombre"
                autoCapitalize="words"
                value={nombre}
                onChangeText={setNombre}
              />

              <TextField
                label="Apellido"
                placeholder="Apellido"
                autoCapitalize="words"
                value={apellido}
                onChangeText={setApellido}
              />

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
                placeholder="Mínimo 8 caracteres"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <TextField
                label="Confirmar contraseña"
                placeholder="Repítela aquí también"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <Button
                text={isLoading ? "Creando cuenta..." : "Crear cuenta"}
                onPress={handleRegister}
                size="large"
                loading={isLoading}
                disabled={isLoading}
                style={styles.button}
              />

              <View style={styles.loginRow}>
                <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
                <Pressable onPress={goToLogin}>
                  <Text style={styles.loginLink}>Inicia sesión</Text>
                </Pressable>
              </View>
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
    paddingBottom: spacingVariables.PADDING_40,
    gap: spacingVariables.PADDING_30,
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

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  loginText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  loginLink: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  successContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_20,
  },
});
