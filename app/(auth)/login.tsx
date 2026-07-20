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
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Modal, Popup, TextField } from "../../components";
import { API_BASE_URL } from "../../config/api";
import { parsearMensajeError } from "../../lib/api/client";
import { useAuth } from "../../lib/auth/AuthContext";
import { isSupabaseConfigured } from "../../lib/supabase";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { spacingVariables } from "../../styles/variables/spacing";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

  const [isLoginView, setIsLoginView] = useState(true);

  // Campos compartidos (Login y Registro)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Campos exclusivos de Registro (alineados con tabla `usuarios` en gen_db.sql)
  const [nombre, setNombre] = useState(""); // VARCHAR(25) NOT NULL
  const [apellido, setApellido] = useState(""); // VARCHAR(25) NOT NULL
  const [nombreUsuario, setNombreUsuario] = useState(""); // VARCHAR(30) NOT NULL UNIQUE

  // Errores por campo (inline)
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string | undefined>
  >({});

  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Restablecer contraseña
  const [modalOlvide, setModalOlvide] = useState(false);
  const [emailOlvide, setEmailOlvide] = useState("");
  const [enviandoOlvide, setEnviandoOlvide] = useState(false);

  // --- Validadores individuales ---
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validators: Record<string, () => string | undefined> = {
    nombre: () => {
      if (!nombre.trim()) return "El nombre es obligatorio.";
      if (nombre.trim().length > 25) return "Máximo 25 caracteres.";
      return undefined;
    },
    apellido: () => {
      if (!apellido.trim()) return "El apellido es obligatorio.";
      if (apellido.trim().length > 25) return "Máximo 25 caracteres.";
      return undefined;
    },
    // Mismas reglas que el backend (RegisterRequest / tabla usuarios).
    nombreUsuario: () => {
      if (!nombreUsuario.trim()) return "El nombre de usuario es obligatorio.";
      if (nombreUsuario.trim().length < 3) return "Mínimo 3 caracteres.";
      if (nombreUsuario.trim().length > 30) return "Máximo 30 caracteres.";
      if (!/^[a-zA-Z0-9_]+$/.test(nombreUsuario.trim()))
        return "Solo letras, números y guiones bajos.";
      return undefined;
    },
    email: () => {
      if (!email.trim()) return "El correo electrónico es obligatorio.";
      if (!EMAIL_REGEX.test(email.trim())) return "Ingresa un correo válido.";
      if (email.trim().length > 254) return "Máximo 254 caracteres.";
      return undefined;
    },
    password: () => {
      if (!password) return "La contraseña es obligatoria.";
      // El backend exige mínimo 8 (RegisterRequest); validar igual aquí.
      if (!isLoginView && password.length < 8) return "Mínimo 8 caracteres.";
      return undefined;
    },
  };

  const validateField = (field: string) => {
    const validator = validators[field];
    if (!validator) return;
    setFieldErrors((prev) => ({ ...prev, [field]: validator() }));
  };

  const validateAllFields = (): boolean => {
    const fieldsToValidate = isLoginView
      ? ["email", "password"]
      : ["nombre", "apellido", "nombreUsuario", "email", "password"];

    const newErrors: Record<string, string | undefined> = {};
    let hasError = false;

    for (const field of fieldsToValidate) {
      const result = validators[field]?.();
      newErrors[field] = result;
      if (result) hasError = true;
    }

    setFieldErrors(newErrors);
    return !hasError;
  };

  // Limpiar errores de campos de registro al cambiar de vista
  const handleToggleView = () => {
    setFieldErrors({});
    setError(null);
    setIsLoginView(!isLoginView);
  };

  const handleSubmit = async () => {
    setError(null);

    // Validar todos los campos antes de enviar
    if (!validateAllFields()) return;

    setIsLoading(true);

    try {
      if (API_BASE_URL === "" || !isSupabaseConfigured) {
        setError(
          "La configuración del servidor no está completa localmente. Por favor, contactar a soporte.",
        );
        setIsLoading(false);
        return;
      }

      if (isLoginView) {
        // Flujo de Iniciar Sesión
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });

        if (!response.ok) {
          const text = await response.text();
          setError(
            parsearMensajeError(text, response.status) ||
              "Correo electrónico o contraseña incorrectos.",
          );
          return;
        }

        const data = await response.json();
        await login(data.accessToken, data.refreshToken, {
          nombre: data.nombre,
          apellido: data.apellido,
          nombreUsuario: data.nombreUsuario,
          email: data.email,
        });
      } else {
        // Flujo de Registro — payload en camelCase, como espera RegisterRequest
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            nombreUsuario: nombreUsuario.trim(),
            email: email.trim(),
            password,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          setError(
            parsearMensajeError(text, response.status) ||
              "Error al crear la cuenta.",
          );
          return;
        }

        // La cuenta requiere verificar el correo antes de poder iniciar sesión.
        setIsLoginView(true);
        setPassword("");
        setFieldErrors({});
        setAviso(
          "Cuenta creada. Revisa tu correo y verifica la cuenta antes de iniciar sesión.",
        );
        return;
      }

      router.replace("/(tabs)/inicio");
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  // Solicita el correo de restablecimiento de contraseña. El backend responde
  // igual exista o no la cuenta, para no revelar correos registrados.
  const handleOlvideContrasena = async () => {
    const destino = emailOlvide.trim();
    if (!EMAIL_REGEX.test(destino)) {
      setError("Ingresa un correo válido para restablecer la contraseña.");
      return;
    }

    if (API_BASE_URL === "") {
      setError("La configuración del servidor no está completa localmente.");
      return;
    }

    setEnviandoOlvide(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: destino }),
      });

      if (!response.ok) {
        const text = await response.text();
        setError(parsearMensajeError(text, response.status));
        return;
      }

      setModalOlvide(false);
      setAviso(
        "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.",
      );
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setEnviandoOlvide(false);
    }
  };

  // --- Bloque reutilizable: Cabecera Cinemática ---
  const renderImageHeader = () => (
    <View
      style={
        isLoginView
          ? styles.imageContainerFixed
          : styles.imageContainerScrollable
      }
    >
      {/* TODO: Reemplaza source={{ uri: '...' }} con tu require('../../assets/images/tu-imagen.jpg') */}
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop",
        }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.imageOverlay} />
      <Text style={styles.imageText}>RECOMENDATE</Text>
    </View>
  );

  // --- Bloque reutilizable: Formulario ---
  const renderForm = () => (
    <View style={isLoginView ? styles.cardFixed : styles.cardScrollable}>
      <Text style={styles.title}>
        {isLoginView ? "Bienvenido de nuevo" : "Únete a la comunidad"}
      </Text>

      <View style={styles.form}>
        {!isLoginView && (
          <>
            <TextField
              label="Nombre"
              placeholder="Juan"
              autoCapitalize="words"
              value={nombre}
              onChangeText={setNombre}
              onBlur={() => validateField("nombre")}
              maxLength={25}
              error={fieldErrors.nombre}
            />

            <TextField
              label="Apellido"
              placeholder="Pérez"
              autoCapitalize="words"
              value={apellido}
              onChangeText={setApellido}
              onBlur={() => validateField("apellido")}
              maxLength={25}
              error={fieldErrors.apellido}
            />

            <TextField
              label="Nombre de usuario"
              placeholder="juanperez"
              autoCapitalize="none"
              autoCorrect={false}
              value={nombreUsuario}
              onChangeText={setNombreUsuario}
              onBlur={() => validateField("nombreUsuario")}
              maxLength={30}
              error={fieldErrors.nombreUsuario}
              helperText="Solo letras, números y guiones bajos."
            />
          </>
        )}
        <TextField
          label="Correo electrónico"
          placeholder="correo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          onBlur={() => validateField("email")}
          error={fieldErrors.email}
        />
        <TextField
          label="Contraseña"
          placeholder="Tu contraseña"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onBlur={() => validateField("password")}
          error={fieldErrors.password}
          helperText={isLoginView ? undefined : "Mínimo 8 caracteres."}
        />
        {isLoginView && (
          <Pressable
            onPress={() => {
              setEmailOlvide(email.trim());
              setModalOlvide(true);
            }}
            style={styles.forgotButton}
            accessibilityRole="button"
          >
            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
          </Pressable>
        )}
        <Button
          text={
            isLoading
              ? "Cargando..."
              : isLoginView
                ? "Iniciar sesión"
                : "Crear cuenta"
          }
          onPress={handleSubmit}
          size="large"
          loading={isLoading}
          disabled={isLoading}
          style={styles.button}
        />
        <Pressable onPress={handleToggleView} style={styles.toggleViewButton}>
          <Text style={styles.toggleViewText}>
            {isLoginView ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
            <Text
              style={{ color: "#F97316", fontFamily: fontFamilies.FONT_BOLD }}
            >
              {isLoginView ? "Regístrate" : "Inicia sesión"}
            </Text>
          </Text>
        </Pressable>
        {/* Footer para Devs */}
        {/*
        {isLoginView && (
          <View style={styles.footer}>
            <Button
              text="Estilos (dev)"
              variant="ghost"
              size="small"
              onPress={() => router.push("/styles")}
            />
          </View>
        )}
        */}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      {isLoginView ? (
        // LOGIN: Imagen fija arriba + tarjeta con scroll interno
        <>
          {renderImageHeader()}
          <View style={styles.cardWrapper}>
            <KeyboardAvoidingView
              style={styles.flex}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <ScrollView
                contentContainerStyle={styles.cardContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {renderForm()}
              </ScrollView>
            </KeyboardAvoidingView>
          </View>
        </>
      ) : (
        // REGISTRO: Todo scrollea junto (imagen + formulario)
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.registerScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {renderImageHeader()}
            {renderForm()}
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* Restablecer contraseña por correo */}
      <Modal
        visible={modalOlvide}
        title="Restablecer contraseña"
        onClose={() => setModalOlvide(false)}
        confirmText={enviandoOlvide ? "Enviando..." : "Enviar enlace"}
        onConfirm={enviandoOlvide ? () => {} : handleOlvideContrasena}
      >
        <View style={styles.forgotModalContent}>
          <Text style={styles.forgotModalText}>
            Te enviaremos un enlace para restablecer tu contraseña.
          </Text>
          <TextField
            label="Correo electrónico"
            placeholder="correo@ejemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={emailOlvide}
            onChangeText={setEmailOlvide}
          />
        </View>
      </Modal>

      <Popup
        visible={aviso !== null}
        title="Listo"
        message={aviso ?? undefined}
        variant="success"
        onClose={() => setAviso(null)}
      />

      <Popup
        visible={error !== null}
        title="Atención"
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
    backgroundColor: "#000", // Fondo oscuro detrás de la imagen
  },
  flex: {
    flex: 1,
  },

  // --- Imagen: versión fija (Login) ---
  imageContainerFixed: {
    flex: 0.45,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  // --- Imagen: versión scrollable (Registro) ---
  imageContainerScrollable: {
    height: 280,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  imageText: {
    color: "#FFFFFF",
    fontSize: fontSizes.FONT_SIZE_28,
    fontFamily: fontFamilies.FONT_BOLD,
    letterSpacing: 4,
    zIndex: 2,
    marginTop: 20,
  },

  // --- Tarjeta fija (Login) ---
  cardWrapper: {
    flex: 0.55,
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    overflow: "hidden",
  },
  cardFixed: {},

  // --- Tarjeta scrollable (Registro) ---
  cardScrollable: {
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingHorizontal: spacingVariables.PADDING_30,
    paddingTop: spacingVariables.PADDING_40,
    paddingBottom: spacingVariables.PADDING_40,
  },

  // --- Contenido dentro del scroll ---
  cardContent: {
    flexGrow: 1,
    paddingHorizontal: spacingVariables.PADDING_30,
    paddingTop: spacingVariables.PADDING_40,
    paddingBottom: spacingVariables.PADDING_20,
  },
  registerScrollContent: {
    flexGrow: 1,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_30,
    textAlign: "center",
  },
  form: {
    gap: spacingVariables.PADDING_20,
  },
  button: {
    width: "100%",
    marginTop: spacingVariables.PADDING_10,
  },
  toggleViewButton: {
    alignItems: "center",
    marginTop: spacingVariables.PADDING_20,
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -spacingVariables.PADDING_10,
  },
  forgotText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },
  forgotModalContent: {
    gap: spacingVariables.PADDING_15,
  },
  forgotModalText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
  toggleViewText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
  footer: {
    marginTop: spacingVariables.PADDING_30,
    alignItems: "center",
  },
});
