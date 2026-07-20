import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../../components";
import TextField from "../../../components/input/TextField";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { spacingVariables } from "../../../styles/variables/spacing";
import { radiusVariables } from "../../../styles/variables/radius";

export default function EditProfileModal() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [nombre, setNombre] = useState(user?.nombre || "");
  const [apellido, setApellido] = useState(user?.apellido || "");
  const [biografia, setBiografia] = useState("");

  const handleSave = () => {
    router.back();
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

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.formGroup}>
            <TextField 
              label="Nombre"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Tu nombre"
            />
            <TextField 
              label="Apellido"
              value={apellido}
              onChangeText={setApellido}
              placeholder="Tu apellido"
            />
            <TextField 
              label="Biografía"
              value={biografia}
              onChangeText={setBiografia}
              placeholder="Cuéntanos un poco sobre ti..."
              multiline
              numberOfLines={4}
              containerStyle={{ minHeight: 120 }}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button text="Guardar Cambios" variant="primary" onPress={handleSave} />
        </View>
      </View>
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
