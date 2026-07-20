import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Popup, ProfilePicture } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { MAX_FOTO_BYTES, MAX_FOTO_MB, obtenerMiPerfil, subirFotoPerfil } from "../../../lib/api/profile";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

type ImagenSeleccionada = {
  uri: string;
  mimeType: string;
};

// Determina el peso en bytes de la imagen elegida. Usa fileSize del asset
// (disponible en iOS/Android) y, si no viniera, cae a medir el blob del archivo.
// Devuelve null si no se puede determinar (en ese caso se deja validar al backend).
async function obtenerTamanoBytes(asset: ImagePicker.ImagePickerAsset): Promise<number | null> {
  if (typeof asset.fileSize === "number") return asset.fileSize;

  try {
    const respuesta = await fetch(asset.uri);
    const blob = await respuesta.blob();
    return blob.size;
  } catch {
    return null;
  }
}

export default function UpdateImageModal() {
  const router = useRouter();
  const { user } = useAuth();

  const fullName = user ? `${user.nombre} ${user.apellido}` : undefined;

  // Foto actual (para la vista previa) y la nueva imagen elegida sin subir aún.
  const [fotoActual, setFotoActual] = useState<string | null>(null);
  const [seleccionada, setSeleccionada] = useState<ImagenSeleccionada | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const perfil = await obtenerMiPerfil();
        if (active) setFotoActual(perfil.fotoPerfilUrl);
      } catch {
        // Si falla, la vista previa cae a las iniciales del nombre.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectImage = async () => {
    setError(null);

    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      setError("Se necesita permiso para acceder a tus fotos.");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (resultado.canceled || resultado.assets.length === 0) return;

    const asset = resultado.assets[0];

    // Rechazar antes de subir si la imagen supera el máximo permitido.
    const tamano = await obtenerTamanoBytes(asset);
    if (tamano !== null && tamano > MAX_FOTO_BYTES) {
      const mb = (tamano / (1024 * 1024)).toFixed(1);
      setError(`La imagen pesa ${mb} MB y supera el máximo de ${MAX_FOTO_MB} MB. Elige una más liviana.`);
      return;
    }

    setSeleccionada({
      uri: asset.uri,
      mimeType: asset.mimeType ?? "image/jpeg",
    });
  };

  const handleSave = async () => {
    if (!seleccionada) {
      router.back();
      return;
    }

    setError(null);
    setSubiendo(true);
    try {
      await subirFotoPerfil(seleccionada.uri, seleccionada.mimeType);
      // El perfil se recarga al recuperar el foco; basta con volver.
      router.back();
    } catch (e) {
      // Distinguir el rechazo del servidor (ApiError, con su mensaje) de un fallo
      // de red/transporte (fetch lanza), para poder diagnosticar la causa real.
      if (e instanceof ApiError) {
        setError(`El servidor rechazó la imagen (${e.status}): ${e.message}`);
      } else if (e instanceof Error) {
        setError(`No se pudo contactar al servidor: ${e.message}`);
      } else {
        setError("No se pudo subir la imagen.");
      }
    } finally {
      setSubiendo(false);
    }
  };

  const previewUri = seleccionada?.uri ?? fotoActual;

  return (
    <View style={styles.overlay}>
      <StatusBar style="light" />
      <Pressable style={styles.backdrop} onPress={() => router.back()} />

      <View style={styles.modalContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Foto de Perfil</Text>
          <Pressable onPress={() => router.back()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.MUTED_FOREGROUND} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.imagePreviewContainer}>
            <ProfilePicture uri={previewUri} name={fullName} size={150} />
          </View>

          <View style={styles.actionsContainer}>
            <Button
              text={seleccionada ? "Cambiar foto" : "Seleccionar foto"}
              variant="secondary"
              onPress={handleSelectImage}
              disabled={subiendo}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            text={subiendo ? "Subiendo..." : "Guardar"}
            variant="primary"
            onPress={handleSave}
            loading={subiendo}
            disabled={subiendo || !seleccionada}
          />
        </View>
      </View>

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
  content: {
    padding: spacingVariables.PADDING_30,
    alignItems: "center",
  },
  imagePreviewContainer: {
    marginBottom: spacingVariables.PADDING_30,
    padding: 10,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
    borderRadius: 100,
    borderStyle: "dashed",
  },
  actionsContainer: {
    width: "100%",
  },
  footer: {
    padding: spacingVariables.PADDING_20,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    backgroundColor: COLORS.BACKGROUND,
  }
});
