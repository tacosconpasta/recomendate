import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Popup } from "../../../components";
import TextField from "../../../components/input/TextField";
import { ApiError } from "../../../lib/api/client";
import { actualizarPerfil, obtenerMiPerfil } from "../../../lib/api/profile";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export default function EditProfileModal() {
  const router = useRouter();
  const { updateUser } = useAuth();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [biografia, setBiografia] = useState("");
  // Se conserva para reenviarla en el PUT: un null borraría la foto en el backend.
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar los valores actuales del perfil para prellenar el formulario.
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const perfil = await obtenerMiPerfil();
        if (!active) return;
        setNombre(perfil.nombre);
        setApellido(perfil.apellido);
        setNombreUsuario(perfil.nombreUsuario);
        setBiografia(perfil.biografia ?? "");
        setFotoPerfilUrl(perfil.fotoPerfilUrl);
      } catch (e) {
        if (active) setError(e instanceof ApiError ? e.message : "No se pudo cargar el perfil.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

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
    nombreUsuario: () => {
      if (!nombreUsuario.trim()) return "El nombre de usuario es obligatorio.";
      if (nombreUsuario.trim().length < 3) return "Mínimo 3 caracteres.";
      if (nombreUsuario.trim().length > 30) return "Máximo 30 caracteres.";
      if (!USERNAME_REGEX.test(nombreUsuario.trim()))
        return "Solo letras, números y guiones bajos.";
      return undefined;
    },
    biografia: () => {
      if (biografia.trim().length > 250) return "Máximo 250 caracteres.";
      return undefined;
    },
  };

  const validateField = (field: string) => {
    setFieldErrors((prev) => ({ ...prev, [field]: validators[field]?.() }));
  };

  const validateAll = (): boolean => {
    const nuevos: Record<string, string | undefined> = {};
    let hasError = false;
    for (const field of Object.keys(validators)) {
      const result = validators[field]();
      nuevos[field] = result;
      if (result) hasError = true;
    }
    setFieldErrors(nuevos);
    return !hasError;
  };

  const handleSave = async () => {
    setError(null);
    if (!validateAll()) return;

    setSaving(true);
    try {
      const actualizado = await actualizarPerfil({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        nombreUsuario: nombreUsuario.trim(),
        biografia: biografia.trim() ? biografia.trim() : null,
        fotoPerfilUrl,
      });

      // Mantener el perfil básico cacheado en sync para el resto de pantallas.
      await updateUser({
        nombre: actualizado.nombre,
        apellido: actualizado.apellido,
        nombreUsuario: actualizado.nombreUsuario,
      });

      router.back();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setFieldErrors((prev) => ({ ...prev, nombreUsuario: "El nombre de usuario ya está en uso." }));
      } else {
        setError(e instanceof ApiError ? e.message : "No se pudo guardar el perfil.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.overlay}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="light" />
      <Pressable style={styles.backdrop} onPress={() => router.back()} />

      <View style={styles.modalContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Editar Perfil</Text>
          <Pressable onPress={() => router.back()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.MUTED_FOREGROUND} />
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <View style={styles.formGroup}>
                <TextField
                  label="Nombre"
                  value={nombre}
                  onChangeText={setNombre}
                  onBlur={() => validateField("nombre")}
                  placeholder="Tu nombre"
                  maxLength={25}
                  error={fieldErrors.nombre}
                />
                <TextField
                  label="Apellido"
                  value={apellido}
                  onChangeText={setApellido}
                  onBlur={() => validateField("apellido")}
                  placeholder="Tu apellido"
                  maxLength={25}
                  error={fieldErrors.apellido}
                />
                <TextField
                  label="Nombre de usuario"
                  value={nombreUsuario}
                  onChangeText={setNombreUsuario}
                  onBlur={() => validateField("nombreUsuario")}
                  placeholder="tunombredeusuario"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={30}
                  error={fieldErrors.nombreUsuario}
                  helperText="Solo letras, números y guiones bajos."
                />
                <TextField
                  label="Biografía"
                  value={biografia}
                  onChangeText={setBiografia}
                  onBlur={() => validateField("biografia")}
                  placeholder="Cuéntanos un poco sobre ti..."
                  multiline
                  numberOfLines={4}
                  maxLength={250}
                  error={fieldErrors.biografia}
                  containerStyle={{ minHeight: 120 }}
                />
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <Button
                text={saving ? "Guardando..." : "Guardar Cambios"}
                variant="primary"
                onPress={handleSave}
                loading={saving}
                disabled={saving}
              />
            </View>
          </>
        )}
      </View>

      <Popup
        visible={error !== null}
        title="Atención"
        message={error ?? undefined}
        variant="error"
        onClose={() => setError(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacingVariables.PADDING_20,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_XL,
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingVertical: spacingVariables.PADDING_20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
  closeButton: {
    padding: 4,
  },
  loadingBox: {
    padding: spacingVariables.PADDING_40,
    alignItems: "center",
  },
  content: {
    padding: spacingVariables.PADDING_20,
  },
  formGroup: {
    gap: spacingVariables.PADDING_20,
  },
  footer: {
    padding: spacingVariables.PADDING_20,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    backgroundColor: COLORS.BACKGROUND,
  }
});
