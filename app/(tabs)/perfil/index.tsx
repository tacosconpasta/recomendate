import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, ProfilePicture } from "../../../components";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

//Perfil: datos personales, círculo, recomendaciones publicadas y sesión.
export default function Perfil() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const fullName = user ? `${user.nombre} ${user.apellido}` : undefined;

  const handleLogout = async () => {
    await logout();

    //Vaciar el stack antes de volver al login: primero se descartan las
    //pantallas apiladas y luego se reemplaza la raíz, sin apilar un login.
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ProfilePicture name={fullName} size={80} />

            <View style={styles.headerText}>
              <Text style={styles.name}>{fullName ?? "Invitado"}</Text>
              <Text style={styles.email}>{user?.email ?? "Sin sesión"}</Text>
            </View>
          </View>

          <Button
            text="Editar perfil"
            variant="secondary"
            size="small"
            onPress={() => {}}
          />

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Mi círculo</Text>
            <Text style={styles.placeholderText}>
              Aquí aparecerán las personas de tu círculo.
            </Text>
          </View>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>
              Recomendaciones publicadas
            </Text>
            <Text style={styles.placeholderText}>
              El historial de recomendaciones que has compartido.
            </Text>
          </View>

          <Button
            text="Cerrar sesión"
            variant="outline"
            onPress={handleLogout}
          />
        </ScrollView>
      </SafeAreaView>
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
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  headerText: {
    gap: 2,
    flexShrink: 1,
  },

  name: {
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  email: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  placeholderCard: {
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_5,
  },

  placeholderTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
