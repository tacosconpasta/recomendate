import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button, ProfilePicture } from "../../../components";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { spacingVariables } from "../../../styles/variables/spacing";
import { radiusVariables } from "../../../styles/variables/radius";

export default function UpdateImageModal() {
  const router = useRouter();
  const { user } = useAuth();
  
  const fullName = user ? `${user.nombre} ${user.apellido}` : undefined;

  const handleSelectImage = () => {
    alert("Simulación: Abriendo galería de imágenes...");
  };

  const handleSave = () => {
    router.back();
  };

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
            <ProfilePicture name={fullName} size={150} />
          </View>
          
          <View style={styles.actionsContainer}>
            <Button 
              text="Seleccionar foto" 
              variant="secondary" 
              onPress={handleSelectImage} 
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Button text="Guardar" variant="primary" onPress={handleSave} />
        </View>
      </View>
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
